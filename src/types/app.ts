import {Timestamp} from 'firebase/firestore';

export const BOOTSTRAP_ADMIN_EMAIL = 'ionahed58@gmail.com';

export const VALIDATION_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  REFERRAL_CODE_REGEX: /^[A-Z0-9]+$/,
  BD_PHONE_REGEX: /^01[3-9][0-9]{8}$/,
  DATE_KEY_REGEX: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 200,
  URL_MAX: 600,
  VIDEO_TITLE_MAX: 160,
  VIDEO_DESC_MAX: 600,
  CATEGORY_MAX: 60,
  DURATION_MAX: 20,
  TASK_TITLE_MAX: 140,
  TASK_SUBTITLE_MAX: 220,
  TX_DESC_MAX: 220,
  ADMIN_NOTE_MAX: 300,
  SETTINGS_NAME_MAX: 60,
  SETTINGS_TAGLINE_MAX: 120,
  SETTINGS_AD_NAME_MAX: 100,
  SETTINGS_AD_SLOT_MAX: 200,
  SETTINGS_NOTICE_MAX: 300,
} as const;

export type UserStatus = 'active' | 'blocked';
export type TaskType = 'rewarded' | 'popup' | 'checkin' | 'referral';
export type TransactionType =
  | 'earn'
  | 'checkin'
  | 'video'
  | 'withdraw'
  | 'refund'
  | 'referral'
  | 'admin';
export type TransactionStatus = 'completed' | 'pending' | 'approved' | 'rejected';
export type WithdrawMethod = 'bKash' | 'Nagad';
export type WithdrawStatus = 'pending' | 'approved' | 'rejected';

export type AppPage =
  | 'home'
  | 'videos'
  | 'player'
  | 'tasks'
  | 'wallet'
  | 'withdraw'
  | 'profile'
  | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  points: number;
  videosWatched: number;
  tasksCompleted: number;
  referralCount: number;
  referralCode: string;
  referredBy: string;
  lastCheckInDate: string;
  status: UserStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface VideoItem {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  videoUrl: string;
  thumbnailUrl: string;
  rewardPoints: number;
  views: number;
  featured: boolean;
  active: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TaskItem {
  id: string;
  title: string;
  subtitle: string;
  type: TaskType;
  rewardPoints: number;
  durationSeconds: number;
  adTagUrl: string;
  active: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  userName: string;
  type: TransactionType;
  amount: number;
  description: string;
  status: TransactionStatus;
  createdAt?: Timestamp;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  method: WithdrawMethod;
  accountNumber: string;
  points: number;
  amountBdt: number;
  status: WithdrawStatus;
  adminNote: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AppSettings {
  appName: string;
  tagline: string;
  minWithdrawPoints: number;
  pointsPerBdt: number;
  dailyCheckInPoints: number;
  referralBonusPoints: number;
  adNetworkName: string;
  rewardedAdSlotId: string;
  interstitialAdSlotId: string;
  adNotice: string;
  announcement: string;
  updatedAt?: Timestamp;
}

export interface TaskCompletion {
  id: string;
  userId: string;
  targetType: 'task' | 'video' | 'checkin';
  targetId: string;
  dateKey: string;
  pointsEarned: number;
  createdAt?: Timestamp;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  appName: 'Video BD',
  tagline: 'Watch · Earn · Enjoy',
  minWithdrawPoints: 500,
  pointsPerBdt: 10,
  dailyCheckInPoints: 20,
  referralBonusPoints: 50,
  adNetworkName: 'Google AdMob / AdSense',
  rewardedAdSlotId: '',
  interstitialAdSlotId: '',
  adNotice:
    'বিজ্ঞাপন সম্পূর্ণ দেখার পর আপনার অ্যাকাউন্টে পয়েন্ট যোগ হবে। অ্যাডমিন প্যানেল থেকে আসল Ad Unit ID যুক্ত করা যাবে।',
  announcement: 'প্রতিদিন ভিডিও দেখুন ও চেক-ইন করে বোনাস পয়েন্ট সংগ্রহ করুন।',
};
