import {
  Check,
  Database,
  Film,
  LayoutDashboard,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {FormEvent, useEffect, useMemo, useState} from 'react';
import {
  TaskInput,
  VideoInput,
} from '../lib/data';
import {
  formatDateTime,
  formatNumber,
  MEDIA_ASSETS,
  VIDEO_CATEGORIES,
} from '../lib/media';
import {
  AppSettings,
  TaskItem,
  TaskType,
  UserProfile,
  VideoItem,
  WithdrawalRequest,
} from '../types/app';
import {SafeImage} from './SafeImage';

type AdminTab =
  | 'overview'
  | 'withdrawals'
  | 'videos'
  | 'tasks'
  | 'users'
  | 'settings';

interface AdminViewProps {
  settings: AppSettings;
  videos: VideoItem[];
  tasks: TaskItem[];
  users: UserProfile[];
  withdrawals: WithdrawalRequest[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onSeedStarter: () => Promise<void>;
  onSaveVideo: (input: VideoInput) => Promise<void>;
  onDeleteVideo: (id: string) => Promise<void>;
  onSaveTask: (input: TaskInput) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onResolveWithdrawal: (
    w: WithdrawalRequest,
    status: 'approved' | 'rejected',
    note: string,
  ) => Promise<void>;
  onToggleUserStatus: (u: UserProfile) => Promise<void>;
  onAdjustUserPoints: (u: UserProfile, delta: number, reason: string) => Promise<void>;
  onSaveSettings: (settings: Omit<AppSettings, 'updatedAt'>) => Promise<void>;
}

const PRESET_THUMBS = [
  {label: 'নাটক', url: MEDIA_ASSETS.thumbDrama},
  {label: 'কার্টুন', url: MEDIA_ASSETS.thumbCartoon},
  {label: 'শিক্ষা', url: MEDIA_ASSETS.thumbEducation},
  {label: 'ভ্রমণ', url: MEDIA_ASSETS.thumbTravel},
  {label: 'সংগীত', url: MEDIA_ASSETS.thumbMusic},
];

const EMPTY_VIDEO: VideoInput = {
  title: '',
  description: '',
  category: 'নাটক',
  duration: '08:00',
  videoUrl: '',
  thumbnailUrl: MEDIA_ASSETS.thumbDrama,
  rewardPoints: 15,
  featured: false,
  active: true,
};

const EMPTY_TASK: TaskInput = {
  title: '',
  subtitle: '',
  type: 'rewarded',
  rewardPoints: 15,
  durationSeconds: 15,
  adTagUrl: '',
  active: true,
};

export function AdminView({
  settings,
  videos,
  tasks,
  users,
  withdrawals,
  loading,
  onRefresh,
  onSeedStarter,
  onSaveVideo,
  onDeleteVideo,
  onSaveTask,
  onDeleteTask,
  onResolveWithdrawal,
  onToggleUserStatus,
  onAdjustUserPoints,
  onSaveSettings,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [busy, setBusy] = useState(false);

  // Withdrawals
  const [wdFilter, setWdFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [wdNotes, setWdNotes] = useState<Record<string, string>>({});

  // Video form
  const [videoForm, setVideoForm] = useState<VideoInput>(EMPTY_VIDEO);

  // Task form
  const [taskForm, setTaskForm] = useState<TaskInput>(EMPTY_TASK);

  // User search
  const [userQuery, setUserQuery] = useState('');

  // Settings form
  const [settingsForm, setSettingsForm] = useState<Omit<AppSettings, 'updatedAt'>>({
    appName: settings.appName,
    tagline: settings.tagline,
    minWithdrawPoints: settings.minWithdrawPoints,
    pointsPerBdt: settings.pointsPerBdt,
    dailyCheckInPoints: settings.dailyCheckInPoints,
    referralBonusPoints: settings.referralBonusPoints,
    adNetworkName: settings.adNetworkName,
    rewardedAdSlotId: settings.rewardedAdSlotId,
    interstitialAdSlotId: settings.interstitialAdSlotId,
    adNotice: settings.adNotice,
    announcement: settings.announcement,
  });

  useEffect(() => {
    setSettingsForm({
      appName: settings.appName,
      tagline: settings.tagline,
      minWithdrawPoints: settings.minWithdrawPoints,
      pointsPerBdt: settings.pointsPerBdt,
      dailyCheckInPoints: settings.dailyCheckInPoints,
      referralBonusPoints: settings.referralBonusPoints,
      adNetworkName: settings.adNetworkName,
      rewardedAdSlotId: settings.rewardedAdSlotId,
      interstitialAdSlotId: settings.interstitialAdSlotId,
      adNotice: settings.adNotice,
      announcement: settings.announcement,
    });
  }, [settings]);

  const pendingWithdrawals = useMemo(
    () => withdrawals.filter((w) => w.status === 'pending'),
    [withdrawals],
  );
  const totalApprovedBdt = useMemo(
    () =>
      withdrawals
        .filter((w) => w.status === 'approved')
        .reduce((sum, w) => sum + Number(w.amountBdt || 0), 0),
    [withdrawals],
  );
  const filteredWithdrawals = useMemo(
    () =>
      wdFilter === 'all'
        ? withdrawals
        : withdrawals.filter((w) => w.status === wdFilter),
    [withdrawals, wdFilter],
  );
  const filteredUsers = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.referralCode.toLowerCase().includes(q),
    );
  }, [users, userQuery]);

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const handleVideoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await onSaveVideo(videoForm);
      setVideoForm(EMPTY_VIDEO);
    });
  };

  const handleTaskSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await onSaveTask(taskForm);
      setTaskForm(EMPTY_TASK);
    });
  };

  const handleSettingsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runAction(async () => {
      await onSaveSettings(settingsForm);
    });
  };

  const navItems: Array<{id: AdminTab; label: string; icon: typeof LayoutDashboard}> = [
    {id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard},
    {id: 'withdrawals', label: `উত্তোলন (${pendingWithdrawals.length})`, icon: Wallet},
    {id: 'videos', label: 'ভিডিও', icon: Film},
    {id: 'tasks', label: 'টাস্ক', icon: ListChecks},
    {id: 'users', label: 'ব্যবহারকারী', icon: Users},
    {id: 'settings', label: 'সেটিংস ও বিজ্ঞাপন', icon: Settings},
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">অ্যাডমিন ড্যাশবোর্ড</h1>
          <p className="mt-0.5 text-xs text-[#9ca6c8]">
            Video BD লাইভ পরিসংখ্যান, কন্টেন্ট ও পেমেন্ট ব্যবস্থাপনা
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(videos.length === 0 || tasks.length === 0) && (
            <button
              type="button"
              disabled={busy}
              onClick={() => runAction(onSeedStarter)}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2 text-xs font-bold text-white transition hover:opacity-95 disabled:opacity-60"
            >
              <Database className="h-4 w-4" />
              নমুনা ডেটা যুক্ত করুন
            </button>
          )}
          <button
            type="button"
            disabled={loading || busy}
            onClick={() => runAction(onRefresh)}
            className="min-h-[42px] whitespace-nowrap rounded-xl border border-[#303864] bg-[#171c3a] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#222852] disabled:opacity-60"
          >
            {loading ? 'লোড হচ্ছে...' : 'রিফ্রেশ'}
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <nav className="flex flex-wrap gap-2 lg:col-span-3 lg:flex-col lg:gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-[#7c3aed] text-white'
                    : 'border border-[#262d52] bg-[#13172e] text-[#c2c9e6] hover:bg-[#1a203e]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 lg:col-span-9">
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-4">
                  <p className="text-xs text-[#9ca6c8]">মোট ব্যবহারকারী</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-white tabular-nums">
                    {formatNumber(users.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-4">
                  <p className="text-xs text-[#9ca6c8]">মোট ভিডিও</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-white tabular-nums">
                    {formatNumber(videos.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-4">
                  <p className="text-xs text-[#9ca6c8]">পেন্ডিং উত্তোলন</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-amber-300 tabular-nums">
                    {formatNumber(pendingWithdrawals.length)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-4">
                  <p className="text-xs text-[#9ca6c8]">অনুমোদিত পেমেন্ট</p>
                  <p className="mt-1.5 font-display text-2xl font-extrabold text-emerald-400 tabular-nums">
                    ৳{totalApprovedBdt.toFixed(0)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5">
                <h2 className="mb-3 text-base font-bold text-white">সাম্প্রতিক উত্তোলনের আবেদন</h2>
                {pendingWithdrawals.length === 0 ? (
                  <p className="py-4 text-sm text-[#9ca6c8]">
                    বর্তমানে কোনো অপেক্ষমাণ উত্তোলনের আবেদন নেই।
                  </p>
                ) : (
                  <div className="divide-y divide-[#23294a]">
                    {pendingWithdrawals.slice(0, 5).map((w) => (
                      <div
                        key={w.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {w.userName} · {w.method} ({w.accountNumber})
                          </p>
                          <p className="text-xs text-[#9ca6c8] tabular-nums">
                            {formatNumber(w.points)} পয়েন্ট · ৳{w.amountBdt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTab('withdrawals')}
                          className="min-h-[38px] whitespace-nowrap rounded-lg border border-[#3a4375] bg-[#1e2447] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#28315f]"
                        >
                          পর্যালোচনা
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'withdrawals' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['pending', 'পেন্ডিং'],
                    ['approved', 'অনুমোদিত'],
                    ['rejected', 'বাতিল'],
                    ['all', 'সবগুলো'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWdFilter(key)}
                    className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold transition ${
                      wdFilter === key
                        ? 'bg-[#7c3aed] text-white'
                        : 'border border-[#282f55] bg-[#13172e] text-[#c2c9e6]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredWithdrawals.length === 0 ? (
                  <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-8 text-center text-sm text-[#9ca6c8]">
                    এই তালিকায় কোনো আবেদন নেই।
                  </div>
                ) : (
                  filteredWithdrawals.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#282f55] bg-[#13172e] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">
                            {w.userName}{' '}
                            <span className="font-normal text-[#9ca6c8]">
                              ({w.userEmail})
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-[#cfd6ee] tabular-nums">
                            {w.method}: <strong>{w.accountNumber}</strong> ·{' '}
                            {formatNumber(w.points)} পয়েন্ট ·{' '}
                            <strong className="text-[#facc15]">৳{w.amountBdt}</strong> ·{' '}
                            {formatDateTime(w.createdAt)}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold ${
                            w.status === 'approved'
                              ? 'text-emerald-400'
                              : w.status === 'rejected'
                                ? 'text-rose-400'
                                : 'text-amber-300'
                          }`}
                        >
                          {w.status === 'approved'
                            ? 'অনুমোদিত'
                            : w.status === 'rejected'
                              ? 'বাতিল'
                              : 'অপেক্ষমাণ'}
                        </span>
                      </div>

                      {w.status === 'pending' && (
                        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            maxLength={200}
                            placeholder="ট্রানজেকশন আইডি বা নোট (ঐচ্ছিক)"
                            value={wdNotes[w.id] || ''}
                            onChange={(e) =>
                              setWdNotes((prev) => ({...prev, [w.id]: e.target.value}))
                            }
                            className="min-h-[42px] flex-1 rounded-xl border border-[#323a69] bg-[#0b0e20] px-3 text-xs text-white focus:border-[#7c3aed] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              runAction(() =>
                                onResolveWithdrawal(w, 'approved', wdNotes[w.id] || ''),
                              )
                            }
                            className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
                          >
                            <Check className="h-4 w-4" />
                            অনুমোদন
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              runAction(() =>
                                onResolveWithdrawal(w, 'rejected', wdNotes[w.id] || ''),
                              )
                            }
                            className="inline-flex min-h-[42px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-60"
                          >
                            <X className="h-4 w-4" />
                            বাতিল ও ফেরত
                          </button>
                        </div>
                      )}
                      {w.status !== 'pending' && w.adminNote && (
                        <p className="mt-2 text-xs text-[#9ca6c8]">নোট: {w.adminNote}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'videos' && (
            <div className="space-y-5">
              <form
                onSubmit={handleVideoSubmit}
                className="space-y-3 rounded-2xl border border-[#282f55] bg-[#13172e] p-5"
              >
                <h2 className="text-base font-bold text-white">
                  {videoForm.id ? 'ভিডিও সম্পাদনা' : 'নতুন ভিডিও যুক্ত করুন'}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    maxLength={160}
                    placeholder="ভিডিওর শিরোনাম"
                    value={videoForm.title}
                    onChange={(e) => setVideoForm({...videoForm, title: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  />
                  <select
                    value={videoForm.category}
                    onChange={(e) => setVideoForm({...videoForm, category: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  >
                    {VIDEO_CATEGORIES.filter((c) => c !== 'সবগুলো').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    maxLength={600}
                    placeholder="YouTube বা সরাসরি MP4 ভিডিও URL"
                    value={videoForm.videoUrl}
                    onChange={(e) => setVideoForm({...videoForm, videoUrl: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none sm:col-span-2"
                  />
                  <input
                    maxLength={20}
                    placeholder="সময়কাল (যেমন 08:30)"
                    value={videoForm.duration}
                    onChange={(e) => setVideoForm({...videoForm, duration: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="রিওয়ার্ড পয়েন্ট"
                    value={videoForm.rewardPoints}
                    onChange={(e) =>
                      setVideoForm({...videoForm, rewardPoints: Number(e.target.value)})
                    }
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                  <input
                    maxLength={600}
                    placeholder="থাম্বনেইল URL"
                    value={videoForm.thumbnailUrl}
                    onChange={(e) =>
                      setVideoForm({...videoForm, thumbnailUrl: e.target.value})
                    }
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none sm:col-span-2"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9ca6c8]">
                  <span>দ্রুত থাম্বনেইল:</span>
                  {PRESET_THUMBS.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setVideoForm({...videoForm, thumbnailUrl: t.url})}
                      className="rounded-lg border border-[#303864] bg-[#1a203e] px-2.5 py-1 text-white hover:bg-[#252d56]"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={2}
                  maxLength={600}
                  placeholder="সংক্ষিপ্ত বিবরণ"
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({...videoForm, description: e.target.value})}
                  className="w-full rounded-xl border border-[#323a69] bg-[#0b0e20] p-3 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                />
                <div className="flex flex-wrap items-center gap-5 text-xs text-[#cfd6ee]">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={videoForm.featured}
                      onChange={(e) => setVideoForm({...videoForm, featured: e.target.checked})}
                    />
                    জনপ্রিয় তালিকায় দেখান
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={videoForm.active}
                      onChange={(e) => setVideoForm({...videoForm, active: e.target.checked})}
                    />
                    সক্রিয় রাখুন
                  </label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {videoForm.id ? 'আপডেট করুন' : 'ভিডিও যোগ করুন'}
                  </button>
                  {videoForm.id && (
                    <button
                      type="button"
                      onClick={() => setVideoForm(EMPTY_VIDEO)}
                      className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#1a203e] px-4 text-sm font-semibold text-white"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-2.5">
                {videos.map((v) => (
                  <div
                    key={v.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#282f55] bg-[#13172e] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-[#0b0e20]">
                        <SafeImage src={v.thumbnailUrl} alt={v.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">{v.title}</p>
                        <p className="text-xs text-[#9ca6c8] tabular-nums">
                          {v.category} · {v.duration} · +{v.rewardPoints} পয়েন্ট ·{' '}
                          {v.active ? 'সক্রিয়' : 'বন্ধ'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setVideoForm({
                            id: v.id,
                            title: v.title,
                            description: v.description,
                            category: v.category,
                            duration: v.duration,
                            videoUrl: v.videoUrl,
                            thumbnailUrl: v.thumbnailUrl,
                            rewardPoints: v.rewardPoints,
                            featured: v.featured,
                            active: v.active,
                          })
                        }
                        aria-label="সম্পাদনা"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-[#323a69] bg-[#1a203e] text-white hover:bg-[#252d56]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => onDeleteVideo(v.id))}
                        aria-label="মুছুন"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-rose-500/30 bg-[#2d131c] text-rose-300 hover:bg-rose-900/50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'tasks' && (
            <div className="space-y-5">
              <form
                onSubmit={handleTaskSubmit}
                className="space-y-3 rounded-2xl border border-[#282f55] bg-[#13172e] p-5"
              >
                <h2 className="text-base font-bold text-white">
                  {taskForm.id ? 'টাস্ক সম্পাদনা' : 'নতুন টাস্ক যুক্ত করুন'}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    required
                    maxLength={140}
                    placeholder="টাস্কের নাম"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  />
                  <select
                    value={taskForm.type}
                    onChange={(e) =>
                      setTaskForm({...taskForm, type: e.target.value as TaskType})
                    }
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  >
                    <option value="rewarded">Rewarded Video Ad</option>
                    <option value="popup">Popup / Interstitial</option>
                  </select>
                  <input
                    maxLength={220}
                    placeholder="সংক্ষিপ্ত বর্ণনা"
                    value={taskForm.subtitle}
                    onChange={(e) => setTaskForm({...taskForm, subtitle: e.target.value})}
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    placeholder="রিওয়ার্ড পয়েন্ট"
                    value={taskForm.rewardPoints}
                    onChange={(e) =>
                      setTaskForm({...taskForm, rewardPoints: Number(e.target.value)})
                    }
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={3}
                    max={120}
                    placeholder="সময় (সেকেন্ড)"
                    value={taskForm.durationSeconds}
                    onChange={(e) =>
                      setTaskForm({...taskForm, durationSeconds: Number(e.target.value)})
                    }
                    className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#cfd6ee]">
                  <input
                    type="checkbox"
                    checked={taskForm.active}
                    onChange={(e) => setTaskForm({...taskForm, active: e.target.checked})}
                  />
                  সক্রিয় রাখুন
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {taskForm.id ? 'আপডেট করুন' : 'টাস্ক যোগ করুন'}
                  </button>
                  {taskForm.id && (
                    <button
                      type="button"
                      onClick={() => setTaskForm(EMPTY_TASK)}
                      className="min-h-[44px] rounded-xl border border-[#323a69] bg-[#1a203e] px-4 text-sm font-semibold text-white"
                    >
                      বাতিল
                    </button>
                  )}
                </div>
              </form>

              <div className="space-y-2.5">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#282f55] bg-[#13172e] p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{t.title}</p>
                      <p className="text-xs text-[#9ca6c8] tabular-nums">
                        {t.subtitle} · {t.durationSeconds} সেকেন্ড · +{t.rewardPoints} পয়েন্ট ·{' '}
                        {t.active ? 'সক্রিয়' : 'বন্ধ'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setTaskForm({
                            id: t.id,
                            title: t.title,
                            subtitle: t.subtitle,
                            type: t.type,
                            rewardPoints: t.rewardPoints,
                            durationSeconds: t.durationSeconds,
                            adTagUrl: t.adTagUrl,
                            active: t.active,
                          })
                        }
                        aria-label="সম্পাদনা"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-[#323a69] bg-[#1a203e] text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => runAction(() => onDeleteTask(t.id))}
                        aria-label="মুছুন"
                        className="grid h-10 w-10 place-items-center rounded-xl border border-rose-500/30 bg-[#2d131c] text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-4">
              <label className="relative block max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d97ba]" />
                <input
                  type="search"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="নাম, ইমেইল বা কোড দিয়ে খুঁজুন"
                  className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#11152b] pl-10 pr-4 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                />
              </label>

              <div className="overflow-x-auto rounded-2xl border border-[#282f55] bg-[#13172e]">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="border-b border-[#252c4f] text-xs text-[#9ca6c8]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">ব্যবহারকারী</th>
                      <th className="px-4 py-3 text-right font-semibold">পয়েন্ট</th>
                      <th className="px-4 py-3 text-right font-semibold">ভিডিও</th>
                      <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
                      <th className="px-4 py-3 text-right font-semibold">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#202646]">
                    {filteredUsers.map((u) => (
                      <tr key={u.uid} className="hover:bg-[#181e3b]">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-white">{u.displayName}</p>
                          <p className="text-xs text-[#9ca6c8]">{u.email}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-display font-bold text-[#facc15] tabular-nums">
                          {formatNumber(u.points)}
                        </td>
                        <td className="px-4 py-3 text-right text-[#cfd6ee] tabular-nums">
                          {formatNumber(u.videosWatched)}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold">
                          <span
                            className={
                              u.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                            }
                          >
                            {u.status === 'active' ? 'সক্রিয়' : 'ব্লক'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(() =>
                                  onAdjustUserPoints(u, 50, 'অ্যাডমিন বোনাস (+50)'),
                                )
                              }
                              className="rounded-lg border border-[#363f70] bg-[#1d2345] px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-[#272f59]"
                            >
                              +50
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => runAction(() => onToggleUserStatus(u))}
                              className="rounded-lg border border-[#363f70] bg-[#1d2345] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#272f59]"
                            >
                              {u.status === 'active' ? 'ব্লক' : 'আনব্লক'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSettingsSubmit}
              className="space-y-4 rounded-2xl border border-[#282f55] bg-[#13172e] p-5"
            >
              <h2 className="text-base font-bold text-white">অ্যাপ ও বিজ্ঞাপন সেটিংস</h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">অ্যাপের নাম</span>
                  <input
                    required
                    maxLength={60}
                    value={settingsForm.appName}
                    onChange={(e) =>
                      setSettingsForm({...settingsForm, appName: e.target.value})
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">ট্যাগলাইন</span>
                  <input
                    maxLength={120}
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm({...settingsForm, tagline: e.target.value})
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">সর্বনিম্ন উত্তোলন পয়েন্ট</span>
                  <input
                    type="number"
                    min={10}
                    value={settingsForm.minWithdrawPoints}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        minWithdrawPoints: Number(e.target.value),
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">কত পয়েন্ট = ৳1</span>
                  <input
                    type="number"
                    min={1}
                    value={settingsForm.pointsPerBdt}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        pointsPerBdt: Number(e.target.value),
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">দৈনিক চেক-ইন বোনাস</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={settingsForm.dailyCheckInPoints}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        dailyCheckInPoints: Number(e.target.value),
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-[#aeb6d4]">রেফারেল বোনাস</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={settingsForm.referralBonusPoints}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        referralBonusPoints: Number(e.target.value),
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
                  />
                </label>
              </div>

              <div className="border-t border-[#242b4f] pt-4">
                <h3 className="mb-3 text-sm font-bold text-white">বিজ্ঞাপন নেটওয়ার্ক কনফিগারেশন</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs text-[#aeb6d4]">Ad Network নাম</span>
                    <input
                      maxLength={100}
                      value={settingsForm.adNetworkName}
                      onChange={(e) =>
                        setSettingsForm({...settingsForm, adNetworkName: e.target.value})
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs text-[#aeb6d4]">Rewarded Ad Unit ID</span>
                    <input
                      maxLength={200}
                      placeholder="ca-app-pub-..."
                      value={settingsForm.rewardedAdSlotId}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          rewardedAdSlotId: e.target.value,
                        })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs text-[#aeb6d4]">Interstitial Ad Unit ID</span>
                    <input
                      maxLength={200}
                      placeholder="ca-app-pub-..."
                      value={settingsForm.interstitialAdSlotId}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          interstitialAdSlotId: e.target.value,
                        })
                      }
                      className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs text-[#aeb6d4]">হোম পেজ ঘোষণা</span>
                <input
                  maxLength={300}
                  value={settingsForm.announcement}
                  onChange={(e) =>
                    setSettingsForm({...settingsForm, announcement: e.target.value})
                  }
                  className="min-h-[44px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-3.5 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-[#aeb6d4]">টাস্ক পেজ বিজ্ঞাপন নোট</span>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={settingsForm.adNotice}
                  onChange={(e) =>
                    setSettingsForm({...settingsForm, adNotice: e.target.value})
                  }
                  className="w-full rounded-xl border border-[#323a69] bg-[#0b0e20] p-3 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={busy}
                className="min-h-[46px] rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-6 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
              >
                {busy ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
