/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {onAuthStateChanged, User} from 'firebase/auth';
import {
  Film,
  Home,
  Play,
  Shield,
  Trophy,
  UserRound,
  Wallet,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {AdRewardModal} from './components/AdRewardModal';
import {AdminView} from './components/AdminView';
import {AuthView} from './components/AuthView';
import {ErrorBoundary} from './components/ErrorBoundary';
import {HomeView} from './components/HomeView';
import {PlayerView} from './components/PlayerView';
import {ProfileView} from './components/ProfileView';
import {TasksView} from './components/TasksView';
import {Toast, ToastMessage} from './components/Toast';
import {VideosView} from './components/VideosView';
import {WalletView} from './components/WalletView';
import {WithdrawView} from './components/WithdrawView';
import {
  adminAdjustUserPoints,
  adminDeleteTask,
  adminDeleteVideo,
  adminFetchAllUsers,
  adminFetchAllWithdrawals,
  adminResolveWithdrawal,
  adminSaveTask,
  adminSaveVideo,
  adminSeedStarterCatalog,
  adminToggleUserStatus,
  checkIsAdmin,
  claimTaskReward,
  claimVideoReward,
  ensureUserProfile,
  fetchAppSettings,
  fetchTasks,
  fetchUserCompletions,
  fetchUserTransactions,
  fetchUserWithdrawals,
  fetchVideos,
  incrementVideoView,
  performDailyCheckIn,
  saveAppSettings,
  submitWithdrawalRequest,
  TaskInput,
  updateUserDisplayName,
  VideoInput,
} from './lib/data';
import {auth, signInWithGoogle, signOutUser} from './lib/firebase';
import {formatNumber, getTodayDateKey} from './lib/media';
import {
  AppPage,
  AppSettings,
  DEFAULT_APP_SETTINGS,
  TaskCompletion,
  TaskItem,
  TransactionRecord,
  UserProfile,
  VideoItem,
  WithdrawMethod,
  WithdrawalRequest,
} from './types/app';

function VideoBdApp() {
  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [completions, setCompletions] = useState<TaskCompletion[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Admin datasets
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allWithdrawals, setAllWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [adminVideos, setAdminVideos] = useState<VideoItem[]>([]);
  const [adminTasks, setAdminTasks] = useState<TaskItem[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const [page, setPage] = useState<AppPage>('home');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({id: Date.now(), text, tone});
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
    },
    [],
  );

  const loadUserWorkspace = useCallback(
    async (user: User) => {
      setLoadingData(true);
      try {
        const [prof, adminFlag, appSet] = await Promise.all([
          ensureUserProfile(user),
          checkIsAdmin(user),
          fetchAppSettings(),
        ]);
        setProfile(prof);
        setIsAdmin(adminFlag);
        setSettings(appSet);

        const [vidList, taskList, txList, wdList, compList] = await Promise.all([
          fetchVideos(false),
          fetchTasks(false),
          fetchUserTransactions(user.uid),
          fetchUserWithdrawals(user.uid),
          fetchUserCompletions(user.uid),
        ]);
        setVideos(vidList);
        setTasks(taskList);
        setTransactions(txList);
        setWithdrawals(wdList);
        setCompletions(compList);
      } catch (err) {
        console.error(err);
        showToast('ডেটা লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
      } finally {
        setLoadingData(false);
      }
    },
    [showToast],
  );

  const loadAdminWorkspace = useCallback(async () => {
    setLoadingAdmin(true);
    try {
      const [uList, wList, vList, tList, appSet] = await Promise.all([
        adminFetchAllUsers(),
        adminFetchAllWithdrawals(),
        fetchVideos(true),
        fetchTasks(true),
        fetchAppSettings(),
      ]);
      setAllUsers(uList);
      setAllWithdrawals(wList);
      setAdminVideos(vList);
      setAdminTasks(tList);
      setSettings(appSet);
      setVideos(vList.filter((v) => v.active));
      setTasks(tList.filter((t) => t.active));
    } catch (err) {
      console.error(err);
      showToast('অ্যাডমিন ডেটা লোড করা যায়নি।', 'error');
    } finally {
      setLoadingAdmin(false);
    }
  }, [showToast]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (user) {
        void loadUserWorkspace(user);
      } else {
        setProfile(null);
        setIsAdmin(false);
        setVideos([]);
        setTasks([]);
        setTransactions([]);
        setWithdrawals([]);
        setCompletions([]);
        setPage('home');
      }
    });
    return unsub;
  }, [loadUserWorkspace]);

  useEffect(() => {
    if (page === 'admin' && isAdmin) {
      void loadAdminWorkspace();
    }
  }, [page, isAdmin, loadAdminWorkspace]);

  const todayKey = getTodayDateKey();
  const completedTaskIdsToday = useMemo(
    () =>
      new Set(
        completions
          .filter((c) => c.targetType === 'task' && c.dateKey === todayKey)
          .map((c) => c.targetId),
      ),
    [completions, todayKey],
  );
  const watchedVideoIdsToday = useMemo(
    () =>
      new Set(
        completions
          .filter((c) => c.targetType === 'video' && c.dateKey === todayKey)
          .map((c) => c.targetId),
      ),
    [completions, todayKey],
  );

  const handleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Google সাইন-ইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('সফলভাবে লগআউট হয়েছে।', 'info');
  };

  const handleNavigate = (next: AppPage) => {
    setPage(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handlePlayVideo = (video: VideoItem) => {
    setActiveVideo(video);
    setPage('player');
    window.scrollTo({top: 0, behavior: 'smooth'});
    void incrementVideoView(video.id);
    setVideos((prev) =>
      prev.map((v) => (v.id === video.id ? {...v, views: v.views + 1} : v)),
    );
  };

  const handleDailyCheckIn = async () => {
    if (!profile || !fbUser) return;
    setCheckingIn(true);
    try {
      await performDailyCheckIn(profile, settings.dailyCheckInPoints);
      showToast(
        `দৈনিক চেক-ইন সফল! +${settings.dailyCheckInPoints} পয়েন্ট যোগ হয়েছে।`,
        'success',
      );
      await loadUserWorkspace(fbUser);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'চেক-ইন করা যায়নি।', 'error');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleCompleteTask = async (task: TaskItem) => {
    if (!profile || !fbUser) return;
    try {
      await claimTaskReward(profile, task);
      showToast(`অভিনন্দন! +${task.rewardPoints} পয়েন্ট যোগ হয়েছে।`, 'success');
      await loadUserWorkspace(fbUser);
    } catch {
      showToast('টাস্ক রিওয়ার্ড যোগ করা যায়নি।', 'error');
    }
  };

  const handleClaimVideoReward = async (video: VideoItem) => {
    if (!profile || !fbUser) return;
    try {
      await claimVideoReward(profile, video);
      showToast(`ভিডিও সম্পন্ন! +${video.rewardPoints} পয়েন্ট যোগ হয়েছে।`, 'success');
      await loadUserWorkspace(fbUser);
    } catch {
      showToast('পয়েন্ট যোগ করা যায়নি।', 'error');
    }
  };

  const handleCopyReferral = () => {
    if (!profile) return;
    const text = profile.referralCode;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    showToast(`রেফারেল কোড কপি হয়েছে: ${text}`, 'success');
  };

  const handleUpdateName = async (newName: string) => {
    if (!profile || !fbUser) return;
    await updateUserDisplayName(profile.uid, newName);
    setProfile({...profile, displayName: newName});
    showToast('নাম সফলভাবে আপডেট হয়েছে।', 'success');
  };

  const handleSubmitWithdrawal = async (
    method: WithdrawMethod,
    accountNumber: string,
    points: number,
  ) => {
    if (!profile || !fbUser) return;
    await submitWithdrawalRequest(profile, method, accountNumber, points, settings);
    showToast('উত্তোলনের আবেদন সফলভাবে জমা হয়েছে।', 'success');
    await loadUserWorkspace(fbUser);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090c1a] text-white">
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-[#ff214e]">
            <Play className="h-5 w-5 fill-current" />
          </div>
          <p className="mt-3 text-sm text-[#aeb6d4]">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!fbUser) {
    return (
      <>
        <AuthView
          onSignIn={handleSignIn}
          signingIn={signingIn}
          errorText={authError}
        />
        <Toast toast={toast} />
      </>
    );
  }

  if (!profile && loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090c1a] text-white">
        <p className="text-sm text-[#aeb6d4]">আপনার অ্যাকাউন্ট প্রস্তুত হচ্ছে...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#090c1a] p-6 text-center text-white">
        <p className="text-sm text-[#d3daf0]">অ্যাকাউন্ট লোড করা যায়নি।</p>
        <button
          type="button"
          onClick={() => void loadUserWorkspace(fbUser)}
          className="min-h-[44px] rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-bold text-white"
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  const navLinks: Array<{id: AppPage; label: string; icon: typeof Home}> = [
    {id: 'home', label: 'হোম', icon: Home},
    {id: 'videos', label: 'ভিডিও', icon: Film},
    {id: 'tasks', label: 'টাস্ক', icon: Trophy},
    {id: 'wallet', label: 'ওয়ালেট', icon: Wallet},
    {id: 'profile', label: 'প্রোফাইল', icon: UserRound},
  ];

  const isNavActive = (id: AppPage) =>
    page === id ||
    (id === 'videos' && page === 'player') ||
    (id === 'wallet' && page === 'withdraw');

  return (
    <div className="min-h-screen bg-[#090c1a] text-white">
      <header className="sticky top-0 z-30 border-b border-[#22284a] bg-[#0c1021]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:h-16">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-left"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#ff214e] text-white">
              <Play className="h-4 w-4 fill-current" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              {settings.appName || 'Video BD'}
            </span>
          </button>

          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-semibold transition ${
                  isNavActive(item.id)
                    ? 'border-[#8b5cf6] text-white'
                    : 'border-transparent text-[#a8b1d1] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-semibold transition ${
                  page === 'admin'
                    ? 'border-[#facc15] text-[#facc15]'
                    : 'border-transparent text-[#c4b5fd] hover:text-white'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                অ্যাডমিন
              </button>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavigate('wallet')}
              className="inline-flex min-h-[38px] items-center whitespace-nowrap rounded-xl border border-[#38316e] bg-[#1a1640] px-3.5 py-1.5 font-display text-xs font-bold text-[#facc15] tabular-nums transition hover:bg-[#241e57]"
            >
              {formatNumber(profile.points)} Pts
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:pb-12 lg:pt-7">
        {page === 'home' && (
          <HomeView
            profile={profile}
            settings={settings}
            videos={videos}
            onNavigate={handleNavigate}
            onPlayVideo={handlePlayVideo}
            onDailyCheckIn={handleDailyCheckIn}
            checkingIn={checkingIn}
          />
        )}

        {page === 'videos' && (
          <VideosView
            videos={videos}
            watchedVideoIdsToday={watchedVideoIdsToday}
            onPlayVideo={handlePlayVideo}
          />
        )}

        {page === 'player' && activeVideo && (
          <PlayerView
            video={activeVideo}
            upNext={videos.filter((v) => v.id !== activeVideo.id).slice(0, 6)}
            alreadyEarnedToday={watchedVideoIdsToday.has(activeVideo.id)}
            onBack={() => handleNavigate('videos')}
            onSelectVideo={handlePlayVideo}
            onClaimReward={handleClaimVideoReward}
          />
        )}

        {page === 'tasks' && (
          <TasksView
            profile={profile}
            settings={settings}
            tasks={tasks}
            completedTaskIdsToday={completedTaskIdsToday}
            onStartTask={(t) => setActiveTask(t)}
            onDailyCheckIn={handleDailyCheckIn}
            checkingIn={checkingIn}
            onCopyReferral={handleCopyReferral}
          />
        )}

        {page === 'wallet' && (
          <WalletView
            profile={profile}
            settings={settings}
            transactions={transactions}
            withdrawals={withdrawals}
            onGoWithdraw={() => handleNavigate('withdraw')}
          />
        )}

        {page === 'withdraw' && (
          <WithdrawView
            profile={profile}
            settings={settings}
            onBack={() => handleNavigate('wallet')}
            onSubmit={handleSubmitWithdrawal}
          />
        )}

        {page === 'profile' && (
          <ProfileView
            profile={profile}
            settings={settings}
            isAdmin={isAdmin}
            onUpdateName={handleUpdateName}
            onCopyReferral={handleCopyReferral}
            onOpenAdmin={() => handleNavigate('admin')}
            onSignOut={handleSignOut}
          />
        )}

        {page === 'admin' && isAdmin && (
          <AdminView
            settings={settings}
            videos={adminVideos}
            tasks={adminTasks}
            users={allUsers}
            withdrawals={allWithdrawals}
            loading={loadingAdmin}
            onRefresh={loadAdminWorkspace}
            onSeedStarter={async () => {
              await adminSeedStarterCatalog();
              showToast('নমুনা ভিডিও, টাস্ক ও সেটিংস যুক্ত হয়েছে।', 'success');
              await loadAdminWorkspace();
            }}
            onSaveVideo={async (input: VideoInput) => {
              await adminSaveVideo(input);
              showToast(
                input.id ? 'ভিডিও আপডেট হয়েছে।' : 'নতুন ভিডিও যুক্ত হয়েছে।',
                'success',
              );
              await loadAdminWorkspace();
            }}
            onDeleteVideo={async (id: string) => {
              await adminDeleteVideo(id);
              showToast('ভিডিও মুছে ফেলা হয়েছে।', 'info');
              await loadAdminWorkspace();
            }}
            onSaveTask={async (input: TaskInput) => {
              await adminSaveTask(input);
              showToast(
                input.id ? 'টাস্ক আপডেট হয়েছে।' : 'নতুন টাস্ক যুক্ত হয়েছে।',
                'success',
              );
              await loadAdminWorkspace();
            }}
            onDeleteTask={async (id: string) => {
              await adminDeleteTask(id);
              showToast('টাস্ক মুছে ফেলা হয়েছে।', 'info');
              await loadAdminWorkspace();
            }}
            onResolveWithdrawal={async (w, status, note) => {
              await adminResolveWithdrawal(w, status, note);
              showToast(
                status === 'approved'
                  ? 'উত্তোলনের আবেদন অনুমোদিত হয়েছে।'
                  : 'আবেদন বাতিল করে পয়েন্ট ফেরত দেওয়া হয়েছে।',
                status === 'approved' ? 'success' : 'info',
              );
              await loadAdminWorkspace();
            }}
            onToggleUserStatus={async (u) => {
              const next = await adminToggleUserStatus(u);
              showToast(
                next === 'active' ? 'ব্যবহারকারী সক্রিয় করা হয়েছে।' : 'ব্যবহারকারী ব্লক করা হয়েছে।',
                'info',
              );
              await loadAdminWorkspace();
            }}
            onAdjustUserPoints={async (u, delta, reason) => {
              await adminAdjustUserPoints(u, delta, reason);
              showToast('পয়েন্ট সমন্বয় সম্পন্ন হয়েছে।', 'success');
              await loadAdminWorkspace();
            }}
            onSaveSettings={async (newSettings) => {
              await saveAppSettings(newSettings);
              showToast('সেটিংস সফলভাবে সংরক্ষিত হয়েছে।', 'success');
              await loadAdminWorkspace();
            }}
          />
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#242b4f] bg-[#0c1021]/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center pb-safe">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
                  active ? 'text-[#c4b5fd]' : 'text-[#9aa4c7]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <AdRewardModal
        task={activeTask}
        settings={settings}
        onClose={() => setActiveTask(null)}
        onComplete={handleCompleteTask}
      />

      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <VideoBdApp />
    </ErrorBoundary>
  );
}
