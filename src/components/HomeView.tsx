import {
  ArrowRight,
  CalendarCheck2,
  Play,
  Trophy,
  UserRound,
  Wallet,
} from 'lucide-react';
import {
  formatBdt,
  formatNumber,
  getTodayDateKey,
  MEDIA_ASSETS,
} from '../lib/media';
import {AppPage, AppSettings, UserProfile, VideoItem} from '../types/app';
import {SafeImage} from './SafeImage';

interface HomeViewProps {
  profile: UserProfile;
  settings: AppSettings;
  videos: VideoItem[];
  onNavigate: (page: AppPage) => void;
  onPlayVideo: (video: VideoItem) => void;
  onDailyCheckIn: () => Promise<void>;
  checkingIn: boolean;
}

export function HomeView({
  profile,
  settings,
  videos,
  onNavigate,
  onPlayVideo,
  onDailyCheckIn,
  checkingIn,
}: HomeViewProps) {
  const checkedInToday = profile.lastCheckInDate === getTodayDateKey();
  const featuredVideos = videos.filter((v) => v.featured).slice(0, 3);
  const displayVideos = featuredVideos.length > 0 ? featuredVideos : videos.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid items-stretch gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-3xl border border-[#282f55] bg-[#13172e] lg:col-span-8">
          <SafeImage
            src={MEDIA_ASSETS.heroCinema}
            alt="Video BD সিনেমা প্রিভিউ"
            className="h-full min-h-[220px] w-full object-cover"
            fallbackLabel="Video BD"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090c1a]/95 via-[#090c1a]/60 to-[#090c1a]/25 lg:bg-gradient-to-r lg:from-[#090c1a]/95 lg:via-[#090c1a]/65 lg:to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-8">
            <h1 className="max-w-lg text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              ভিডিও দেখুন, পয়েন্ট সংগ্রহ করুন
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#d3daf0]">
              {settings.announcement ||
                'জনপ্রিয় বাংলা নাটক, কার্টুন ও শিক্ষামূলক ভিডিও দেখে প্রতিদিন পয়েন্ট জমা করুন।'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('videos')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#ff214e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#e11d48]"
              >
                <Play className="h-4 w-4 fill-current" />
                ভিডিও দেখুন
              </button>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/20 bg-[#171b36]/80 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-[#23294d]"
              >
                <Trophy className="h-4 w-4 text-[#facc15]" />
                টাস্ক দেখুন
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#2d255c] bg-[#161433] p-5 sm:p-6 lg:col-span-4">
          <div>
            <p className="text-xs font-medium text-[#b5bce0]">আপনার মোট পয়েন্ট</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-display text-4xl font-extrabold text-[#facc15] tabular-nums">
                {formatNumber(profile.points)}
              </span>
              <span className="text-sm font-medium text-[#b5bce0]">পয়েন্ট</span>
            </div>
            <p className="mt-1 text-xs text-[#9fa8ce] tabular-nums">
              আনুমানিক মান {formatBdt(profile.points, settings.pointsPerBdt)} · সর্বনিম্ন উত্তোলন{' '}
              {formatNumber(settings.minWithdrawPoints)} পয়েন্ট
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={onDailyCheckIn}
              disabled={checkedInToday || checkingIn}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#443c82] bg-[#241f54] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2f2869] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <CalendarCheck2 className="h-4 w-4 text-emerald-400" />
              {checkedInToday
                ? 'আজকের চেক-ইন সম্পন্ন'
                : checkingIn
                  ? 'সংগ্রহ করা হচ্ছে...'
                  : `দৈনিক চেক-ইন (+${settings.dailyCheckInPoints})`}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-95"
            >
              <Wallet className="h-4 w-4" />
              ওয়ালেট দেখুন
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('videos')}
          className="flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#282f55] bg-[#13172e] p-3 text-center transition hover:border-[#4c5694] hover:bg-[#191f3d]"
        >
          <Play className="h-5 w-5 text-[#ff214e]" />
          <span className="text-xs font-semibold text-white sm:text-sm">ভিডিও লাইব্রেরি</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#282f55] bg-[#13172e] p-3 text-center transition hover:border-[#4c5694] hover:bg-[#191f3d]"
        >
          <Trophy className="h-5 w-5 text-[#facc15]" />
          <span className="text-xs font-semibold text-white sm:text-sm">টাস্ক ও রিওয়ার্ড</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#282f55] bg-[#13172e] p-3 text-center transition hover:border-[#4c5694] hover:bg-[#191f3d]"
        >
          <UserRound className="h-5 w-5 text-[#a78bfa]" />
          <span className="text-xs font-semibold text-white sm:text-sm">আমার প্রোফাইল</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#252c4f] bg-[#11152b] p-4 sm:grid-cols-4 sm:gap-6">
        <div>
          <p className="text-xs text-[#9ca6c8]">মোট পয়েন্ট</p>
          <p className="mt-1 font-display text-xl font-bold text-[#facc15] tabular-nums">
            {formatNumber(profile.points)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9ca6c8]">টাকার মান</p>
          <p className="mt-1 font-display text-xl font-bold text-white tabular-nums">
            {formatBdt(profile.points, settings.pointsPerBdt)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9ca6c8]">দেখা ভিডিও</p>
          <p className="mt-1 font-display text-xl font-bold text-white tabular-nums">
            {formatNumber(profile.videosWatched)}
          </p>
        </div>
        <div>
          <p className="text-xs text-[#9ca6c8]">সম্পন্ন টাস্ক</p>
          <p className="mt-1 font-display text-xl font-bold text-white tabular-nums">
            {formatNumber(profile.tasksCompleted)}
          </p>
        </div>
      </div>

      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">জনপ্রিয় ভিডিও</h2>
          <button
            type="button"
            onClick={() => onNavigate('videos')}
            className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#c4b5fd] transition hover:text-white"
          >
            সব ভিডিও
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayVideos.length === 0 ? (
          <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-8 text-center">
            <p className="text-sm font-medium text-[#d3daf0]">
              এখনো কোনো ভিডিও যুক্ত করা হয়নি।
            </p>
            <p className="mt-1 text-xs text-[#9ca6c8]">
              অ্যাডমিন প্যানেল থেকে ভিডিও লাইব্রেরি যুক্ত করলে এখানে দেখা যাবে।
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayVideos.map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => onPlayVideo(video)}
                className="group overflow-hidden rounded-2xl border border-[#282f55] bg-[#13172e] text-left transition hover:border-[#4b5696] hover:bg-[#181d38]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0c0f22]">
                  <SafeImage
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={video.category}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-0.5 font-display text-xs font-semibold text-white tabular-nums">
                    {video.duration}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 text-sm font-bold leading-snug text-white">
                    {video.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#9ca6c8] tabular-nums">
                    {video.category} · {formatNumber(video.views)} ভিউ ·{' '}
                    <span className="font-semibold text-[#facc15]">
                      +{video.rewardPoints} পয়েন্ট
                    </span>
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
