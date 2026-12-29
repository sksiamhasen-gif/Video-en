import {User} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {db, handleFirestoreError, OperationType} from './firebase';
import {
  generateReferralCode,
  getTodayDateKey,
} from './media';
import {MEDIA_ASSETS} from './media';
import {
  AppSettings,
  BOOTSTRAP_ADMIN_EMAIL,
  DEFAULT_APP_SETTINGS,
  TaskCompletion,
  TaskItem,
  TaskType,
  TransactionRecord,
  UserProfile,
  UserStatus,
  VALIDATION_LIMITS,
  VideoItem,
  WithdrawMethod,
  WithdrawStatus,
  WithdrawalRequest,
} from '../types/app';

function clampText(text: string, maxLen: number): string {
  return text.trim().slice(0, maxLen);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function checkIsAdmin(user: User): Promise<boolean> {
  if (user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const displayName = clampText(
      user.displayName || user.email?.split('@')[0] || 'ব্যবহারকারী',
      VALIDATION_LIMITS.DISPLAY_NAME_MAX,
    );
    const email = clampText(user.email || '', VALIDATION_LIMITS.EMAIL_MAX);
    const photoURL = clampText(user.photoURL || '', VALIDATION_LIMITS.URL_MAX);
    const referralCode = generateReferralCode(user.uid);

    const profileData = {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      points: 0,
      videosWatched: 0,
      tasksCompleted: 0,
      referralCount: 0,
      referralCode,
      referredBy: '',
      lastCheckInDate: '',
      status: 'active' as UserStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, profileData);
    const created = await getDoc(ref);
    return created.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserDisplayName(
  uid: string,
  displayName: string,
): Promise<void> {
  const cleanName = clampText(displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX);
  if (!cleanName) {
    throw new Error('নাম খালি রাখা যাবে না।');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAppSettings(): Promise<AppSettings> {
  const path = 'settings/app';
  try {
    const snap = await getDoc(doc(db, 'settings', 'app'));
    if (!snap.exists()) {
      return DEFAULT_APP_SETTINGS;
    }
    return {...DEFAULT_APP_SETTINGS, ...(snap.data() as Partial<AppSettings>)};
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export async function saveAppSettings(settings: Omit<AppSettings, 'updatedAt'>): Promise<void> {
  const path = 'settings/app';
  try {
    await setDoc(doc(db, 'settings', 'app'), {
      appName: clampText(settings.appName || 'Video BD', VALIDATION_LIMITS.SETTINGS_NAME_MAX),
      tagline: clampText(settings.tagline || '', VALIDATION_LIMITS.SETTINGS_TAGLINE_MAX),
      minWithdrawPoints: Math.min(100000, Math.max(10, Math.round(settings.minWithdrawPoints))),
      pointsPerBdt: Math.min(10000, Math.max(1, Math.round(settings.pointsPerBdt))),
      dailyCheckInPoints: Math.min(100, Math.max(1, Math.round(settings.dailyCheckInPoints))),
      referralBonusPoints: Math.min(500, Math.max(1, Math.round(settings.referralBonusPoints))),
      adNetworkName: clampText(settings.adNetworkName || '', VALIDATION_LIMITS.SETTINGS_AD_NAME_MAX),
      rewardedAdSlotId: clampText(settings.rewardedAdSlotId || '', VALIDATION_LIMITS.SETTINGS_AD_SLOT_MAX),
      interstitialAdSlotId: clampText(settings.interstitialAdSlotId || '', VALIDATION_LIMITS.SETTINGS_AD_SLOT_MAX),
      adNotice: clampText(settings.adNotice || '', VALIDATION_LIMITS.SETTINGS_NOTICE_MAX),
      announcement: clampText(settings.announcement || '', VALIDATION_LIMITS.SETTINGS_NOTICE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchVideos(includeInactive = false): Promise<VideoItem[]> {
  const path = 'videos';
  try {
    const q = includeInactive
      ? query(collection(db, 'videos'), limit(60))
      : query(collection(db, 'videos'), where('active', '==', true), limit(60));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<VideoItem, 'id'>)}));
    items.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.views - a.views);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTasks(includeInactive = false): Promise<TaskItem[]> {
  const path = 'tasks';
  try {
    const q = includeInactive
      ? query(collection(db, 'tasks'), limit(40))
      : query(collection(db, 'tasks'), where('active', '==', true), limit(40));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<TaskItem, 'id'>)}));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserTransactions(uid: string): Promise<TransactionRecord[]> {
  const path = 'transactions';
  try {
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TransactionRecord, 'id'>),
    }));
    items.sort(
      (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserWithdrawals(uid: string): Promise<WithdrawalRequest[]> {
  const path = 'withdrawals';
  try {
    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WithdrawalRequest, 'id'>),
    }));
    items.sort(
      (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserCompletions(uid: string): Promise<TaskCompletion[]> {
  const path = 'taskCompletions';
  try {
    const q = query(
      collection(db, 'taskCompletions'),
      where('userId', '==', uid),
      limit(80),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TaskCompletion, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function incrementVideoView(videoId: string): Promise<void> {
  const path = `videos/${videoId}`;
  try {
    await updateDoc(doc(db, 'videos', videoId), {
      views: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // View counter is best-effort
  }
}

export async function performDailyCheckIn(
  profile: UserProfile,
  rewardPoints: number,
): Promise<void> {
  const today = getTodayDateKey();
  if (profile.lastCheckInDate === today) {
    throw new Error('আজকের দৈনিক চেক-ইন ইতিমধ্যেই নেওয়া হয়েছে।');
  }
  const safePoints = Math.min(100, Math.max(1, Math.round(rewardPoints)));
  const completionId = `${profile.uid}_checkin_${today}`;
  const txId = makeDocId('tx');
  const path = `users/${profile.uid}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      points: increment(safePoints),
      tasksCompleted: increment(1),
      lastCheckInDate: today,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'taskCompletions', completionId), {
      userId: profile.uid,
      targetType: 'checkin',
      targetId: 'daily_checkin',
      dateKey: today,
      pointsEarned: safePoints,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'transactions', txId), {
      userId: profile.uid,
      userName: clampText(profile.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      type: 'checkin',
      amount: safePoints,
      description: clampText(`দৈনিক উপস্থিতি বোনাস (${today})`, VALIDATION_LIMITS.TX_DESC_MAX),
      status: 'completed',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function claimTaskReward(
  profile: UserProfile,
  task: TaskItem,
): Promise<void> {
  const today = getTodayDateKey();
  const safePoints = Math.min(100, Math.max(1, Math.round(task.rewardPoints)));
  const completionId = `${profile.uid}_task_${task.id}_${today}`;
  const txId = makeDocId('tx');
  const path = `users/${profile.uid}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      points: increment(safePoints),
      tasksCompleted: increment(1),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'taskCompletions', completionId), {
      userId: profile.uid,
      targetType: 'task',
      targetId: task.id,
      dateKey: today,
      pointsEarned: safePoints,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'transactions', txId), {
      userId: profile.uid,
      userName: clampText(profile.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      type: 'earn',
      amount: safePoints,
      description: clampText(`টাস্ক সম্পন্ন: ${task.title}`, VALIDATION_LIMITS.TX_DESC_MAX),
      status: 'completed',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function claimVideoReward(
  profile: UserProfile,
  video: VideoItem,
): Promise<void> {
  const today = getTodayDateKey();
  const safePoints = Math.min(100, Math.max(0, Math.round(video.rewardPoints)));
  const completionId = `${profile.uid}_video_${video.id}_${today}`;
  const txId = makeDocId('tx');
  const path = `users/${profile.uid}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      points: increment(safePoints),
      videosWatched: increment(1),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'taskCompletions', completionId), {
      userId: profile.uid,
      targetType: 'video',
      targetId: video.id,
      dateKey: today,
      pointsEarned: safePoints,
      createdAt: serverTimestamp(),
    });
    if (safePoints > 0) {
      batch.set(doc(db, 'transactions', txId), {
        userId: profile.uid,
        userName: clampText(profile.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
        type: 'video',
        amount: safePoints,
        description: clampText(`ভিডিও দেখা: ${video.title}`, VALIDATION_LIMITS.TX_DESC_MAX),
        status: 'completed',
        createdAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitWithdrawalRequest(
  profile: UserProfile,
  method: WithdrawMethod,
  accountNumber: string,
  points: number,
  settings: AppSettings,
): Promise<void> {
  const cleanPhone = accountNumber.trim();
  const cleanPoints = Math.floor(points);

  if (!VALIDATION_LIMITS.BD_PHONE_REGEX.test(cleanPhone)) {
    throw new Error('সঠিক ১১ সংখ্যার bKash/Nagad নম্বর দিন (যেমন 017XXXXXXXX)।');
  }
  if (cleanPoints < settings.minWithdrawPoints) {
    throw new Error(`সর্বনিম্ন ${settings.minWithdrawPoints} পয়েন্ট উত্তোলন করা যাবে।`);
  }
  if (cleanPoints > profile.points) {
    throw new Error('আপনার অ্যাকাউন্টে পর্যাপ্ত পয়েন্ট নেই।');
  }

  const rate = settings.pointsPerBdt > 0 ? settings.pointsPerBdt : 10;
  const amountBdt = Number((cleanPoints / rate).toFixed(2));
  const withdrawalId = makeDocId('wd');
  const txId = makeDocId('tx');
  const path = `withdrawals/${withdrawalId}`;

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      points: increment(-cleanPoints),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'withdrawals', withdrawalId), {
      userId: profile.uid,
      userName: clampText(profile.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      userEmail: clampText(profile.email, VALIDATION_LIMITS.EMAIL_MAX),
      method,
      accountNumber: cleanPhone,
      points: cleanPoints,
      amountBdt,
      status: 'pending' as WithdrawStatus,
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'transactions', txId), {
      userId: profile.uid,
      userName: clampText(profile.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      type: 'withdraw',
      amount: -cleanPoints,
      description: clampText(
        `${method} উত্তোলন (${cleanPhone}) · ৳${amountBdt}`,
        VALIDATION_LIMITS.TX_DESC_MAX,
      ),
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ==================== ADMIN OPERATIONS ==================== */

export async function adminFetchAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    const items = snap.docs.map((d) => d.data() as UserProfile);
    items.sort((a, b) => b.points - a.points);
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminFetchAllWithdrawals(): Promise<WithdrawalRequest[]> {
  const path = 'withdrawals';
  try {
    const snap = await getDocs(query(collection(db, 'withdrawals'), limit(100)));
    const items = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WithdrawalRequest, 'id'>),
    }));
    items.sort(
      (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0),
    );
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminResolveWithdrawal(
  withdrawal: WithdrawalRequest,
  newStatus: 'approved' | 'rejected',
  adminNote: string,
): Promise<void> {
  const path = `withdrawals/${withdrawal.id}`;
  const cleanNote = clampText(adminNote, VALIDATION_LIMITS.ADMIN_NOTE_MAX);
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'withdrawals', withdrawal.id), {
      status: newStatus,
      adminNote: cleanNote,
      updatedAt: serverTimestamp(),
    });

    if (withdrawal.status === 'pending' && newStatus === 'rejected') {
      batch.update(doc(db, 'users', withdrawal.userId), {
        points: increment(withdrawal.points),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'transactions', makeDocId('tx')), {
        userId: withdrawal.userId,
        userName: clampText(withdrawal.userName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
        type: 'refund',
        amount: withdrawal.points,
        description: clampText(
          `উত্তোলন বাতিল ও পয়েন্ট ফেরত (${withdrawal.method})`,
          VALIDATION_LIMITS.TX_DESC_MAX,
        ),
        status: 'approved',
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminToggleUserStatus(
  user: UserProfile,
): Promise<UserStatus> {
  const nextStatus: UserStatus = user.status === 'active' ? 'blocked' : 'active';
  const path = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    return nextStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminAdjustUserPoints(
  user: UserProfile,
  delta: number,
  reason: string,
): Promise<void> {
  const safeDelta = Math.round(delta);
  if (safeDelta === 0) return;
  const nextPoints = Math.max(0, user.points + safeDelta);
  const path = `users/${user.uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', user.uid), {
      points: nextPoints,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'transactions', makeDocId('tx')), {
      userId: user.uid,
      userName: clampText(user.displayName, VALIDATION_LIMITS.DISPLAY_NAME_MAX),
      type: 'admin',
      amount: safeDelta,
      description: clampText(reason || 'অ্যাডমিন পয়েন্ট সমন্বয়', VALIDATION_LIMITS.TX_DESC_MAX),
      status: 'completed',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface VideoInput {
  id?: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  videoUrl: string;
  thumbnailUrl: string;
  rewardPoints: number;
  featured: boolean;
  active: boolean;
}

export async function adminSaveVideo(input: VideoInput): Promise<void> {
  const id = input.id || makeDocId('vid');
  const path = `videos/${id}`;
  try {
    if (input.id) {
      await updateDoc(doc(db, 'videos', id), {
        title: clampText(input.title, VALIDATION_LIMITS.VIDEO_TITLE_MAX),
        description: clampText(input.description, VALIDATION_LIMITS.VIDEO_DESC_MAX),
        category: clampText(input.category, VALIDATION_LIMITS.CATEGORY_MAX),
        duration: clampText(input.duration, VALIDATION_LIMITS.DURATION_MAX),
        videoUrl: clampText(input.videoUrl, VALIDATION_LIMITS.URL_MAX),
        thumbnailUrl: clampText(input.thumbnailUrl, VALIDATION_LIMITS.URL_MAX),
        rewardPoints: Math.min(500, Math.max(0, Math.round(input.rewardPoints))),
        featured: Boolean(input.featured),
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'videos', id), {
        title: clampText(input.title, VALIDATION_LIMITS.VIDEO_TITLE_MAX),
        description: clampText(input.description, VALIDATION_LIMITS.VIDEO_DESC_MAX),
        category: clampText(input.category, VALIDATION_LIMITS.CATEGORY_MAX),
        duration: clampText(input.duration, VALIDATION_LIMITS.DURATION_MAX),
        videoUrl: clampText(input.videoUrl, VALIDATION_LIMITS.URL_MAX),
        thumbnailUrl: clampText(input.thumbnailUrl, VALIDATION_LIMITS.URL_MAX),
        rewardPoints: Math.min(500, Math.max(0, Math.round(input.rewardPoints))),
        views: 0,
        featured: Boolean(input.featured),
        active: Boolean(input.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteVideo(id: string): Promise<void> {
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface TaskInput {
  id?: string;
  title: string;
  subtitle: string;
  type: TaskType;
  rewardPoints: number;
  durationSeconds: number;
  adTagUrl: string;
  active: boolean;
}

export async function adminSaveTask(input: TaskInput): Promise<void> {
  const id = input.id || makeDocId('task');
  const path = `tasks/${id}`;
  try {
    if (input.id) {
      await updateDoc(doc(db, 'tasks', id), {
        title: clampText(input.title, VALIDATION_LIMITS.TASK_TITLE_MAX),
        subtitle: clampText(input.subtitle, VALIDATION_LIMITS.TASK_SUBTITLE_MAX),
        type: input.type,
        rewardPoints: Math.min(100, Math.max(1, Math.round(input.rewardPoints))),
        durationSeconds: Math.min(120, Math.max(0, Math.round(input.durationSeconds))),
        adTagUrl: clampText(input.adTagUrl, VALIDATION_LIMITS.URL_MAX),
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'tasks', id), {
        title: clampText(input.title, VALIDATION_LIMITS.TASK_TITLE_MAX),
        subtitle: clampText(input.subtitle, VALIDATION_LIMITS.TASK_SUBTITLE_MAX),
        type: input.type,
        rewardPoints: Math.min(100, Math.max(1, Math.round(input.rewardPoints))),
        durationSeconds: Math.min(120, Math.max(0, Math.round(input.durationSeconds))),
        adTagUrl: clampText(input.adTagUrl, VALIDATION_LIMITS.URL_MAX),
        active: Boolean(input.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteTask(id: string): Promise<void> {
  const path = `tasks/${id}`;
  try {
    await deleteDoc(doc(db, 'tasks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminSeedStarterCatalog(): Promise<void> {
  const batch = writeBatch(db);
  const path = 'videos';

  const starterVideos: Array<{id: string} & VideoInput> = [
    {
      id: 'vid_bangla_drama_1',
      title: 'বাংলা নাটক — নদীর ওপারে সন্ধ্যা',
      description: 'গ্রামের নদী তীরের জীবন, পরিবার ও সম্পর্কের এক হৃদয়ছোঁয়া বাংলা নাটক।',
      category: 'নাটক',
      duration: '12:45',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: MEDIA_ASSETS.thumbDrama,
      rewardPoints: 15,
      featured: true,
      active: true,
    },
    {
      id: 'vid_funny_cartoon_1',
      title: 'মজার কার্টুন — বনের ছোট্ট অভিযান',
      description: 'শিশু ও বড়দের জন্য আনন্দদায়ক রঙিন অ্যানিমেশন গল্প।',
      category: 'কার্টুন',
      duration: '08:20',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: MEDIA_ASSETS.thumbCartoon,
      rewardPoints: 12,
      featured: true,
      active: true,
    },
    {
      id: 'vid_education_tech_1',
      title: 'শিক্ষামূলক ভিডিও — স্মার্ট স্টাডি ও প্রোডাক্টিভিটি',
      description: 'কম সময়ে কীভাবে কার্যকরভাবে পড়াশোনা ও ডিজিটাল স্কিল শেখা যায় তার সহজ গাইড।',
      category: 'শিক্ষা',
      duration: '06:10',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      thumbnailUrl: MEDIA_ASSETS.thumbEducation,
      rewardPoints: 10,
      featured: false,
      active: true,
    },
    {
      id: 'vid_travel_sylhet_1',
      title: 'ভ্রমণ গল্প — সিলেটের সবুজ চা-বাগানে ভোর',
      description: 'কুয়াশাচ্ছন্ন সকাল ও পাহাড়ি চা-বাগানের মনোরম দৃশ্য নিয়ে ভ্রমণ ডকুমেন্টারি।',
      category: 'ভ্রমণ',
      duration: '09:35',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      thumbnailUrl: MEDIA_ASSETS.thumbTravel,
      rewardPoints: 15,
      featured: true,
      active: true,
    },
    {
      id: 'vid_music_acoustic_1',
      title: 'অ্যাকোস্টিক সেশন — সন্ধ্যার সুর ও গিটার',
      description: 'মন শান্ত করার মতো স্টুডিও অ্যাকোস্টিক গিটার পরিবেশনা।',
      category: 'সংগীত',
      duration: '05:40',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      thumbnailUrl: MEDIA_ASSETS.thumbMusic,
      rewardPoints: 10,
      featured: false,
      active: true,
    },
  ];

  const starterTasks: Array<{id: string} & TaskInput> = [
    {
      id: 'task_rewarded_video_1',
      title: 'ভিডিও বিজ্ঞাপন দেখুন',
      subtitle: 'Rewarded Video Ad · ১৫ সেকেন্ড দেখুন',
      type: 'rewarded',
      rewardPoints: 25,
      durationSeconds: 15,
      adTagUrl: '',
      active: true,
    },
    {
      id: 'task_sponsor_visit_1',
      title: 'স্পনসর পেজ ভিজিট',
      subtitle: 'Popup / Interstitial Ad · ১০ সেকেন্ড থাকুন',
      type: 'popup',
      rewardPoints: 15,
      durationSeconds: 10,
      adTagUrl: '',
      active: true,
    },
    {
      id: 'task_daily_bonus_1',
      title: 'বোনাস শর্ট অ্যাড',
      subtitle: 'Rewarded Spot · ৫ সেকেন্ডে দ্রুত পয়েন্ট',
      type: 'rewarded',
      rewardPoints: 10,
      durationSeconds: 5,
      adTagUrl: '',
      active: true,
    },
  ];

  try {
    batch.set(doc(db, 'settings', 'app'), {
      ...DEFAULT_APP_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    for (const v of starterVideos) {
      batch.set(doc(db, 'videos', v.id), {
        title: v.title,
        description: v.description,
        category: v.category,
        duration: v.duration,
        videoUrl: v.videoUrl,
        thumbnailUrl: v.thumbnailUrl,
        rewardPoints: v.rewardPoints,
        views: 0,
        featured: v.featured,
        active: v.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const t of starterTasks) {
      batch.set(doc(db, 'tasks', t.id), {
        title: t.title,
        subtitle: t.subtitle,
        type: t.type,
        rewardPoints: t.rewardPoints,
        durationSeconds: t.durationSeconds,
        adTagUrl: t.adTagUrl,
        active: t.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
