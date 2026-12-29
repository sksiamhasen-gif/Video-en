import {ArrowLeft, CheckCircle2, Coins, Play} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  extractYouTubeId,
  formatNumber,
  formatSafeHttpUrl,
  isDirectVideoUrl,
} from '../lib/media';
import {VideoItem} from '../types/app';
import {SafeImage} from './SafeImage';

const WATCH_SECONDS_FOR_REWARD = 12;

interface PlayerViewProps {
  video: VideoItem;
  upNext: VideoItem[];
  alreadyEarnedToday: boolean;
  onBack: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onClaimReward: (video: VideoItem) => Promise<void>;
}

export function PlayerView({
  video,
  upNext,
  alreadyEarnedToday,
  onBack,
  onSelectVideo,
  onClaimReward,
}: PlayerViewProps) {
  const [secondsLeft, setSecondsLeft] = useState(WATCH_SECONDS_FOR_REWARD);
  const [claiming, setClaiming] = useState(false);

  const youtubeId = useMemo(() => extractYouTubeId(video.videoUrl), [video.videoUrl]);
  const safeDirectUrl = useMemo(() => {
    const safe = formatSafeHttpUrl(video.videoUrl);
    return safe && isDirectVideoUrl(safe) ? safe : null;
  }, [video.videoUrl]);

  useEffect(() => {
    setSecondsLeft(alreadyEarnedToday ? 0 : WATCH_SECONDS_FOR_REWARD);
  }, [video.id, alreadyEarnedToday]);

  useEffect(() => {
    if (alreadyEarnedToday || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [alreadyEarnedToday, secondsLeft]);

  const progress = alreadyEarnedToday
    ? 100
    : Math.round(((WATCH_SECONDS_FOR_REWARD - secondsLeft) / WATCH_SECONDS_FOR_REWARD) * 100);

  const handleClaim = async () => {
    if (claiming || alreadyEarnedToday || secondsLeft > 0) return;
    setClaiming(true);
    try {
      await onClaimReward(video);
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#282f55] bg-[#13172e] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1b2142]"
      >
        <ArrowLeft className="h-4 w-4" />
        ভিডিও তালিকা
      </button>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-[#282f55] bg-black">
            <div className="aspect-video w-full">
              {youtubeId ? (
                <iframe
                  src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : safeDirectUrl ? (
                <video
                  key={safeDirectUrl}
                  src={safeDirectUrl}
                  poster={formatSafeHttpUrl(video.thumbnailUrl) || undefined}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-[#11152b] p-6 text-center">
                  <Play className="h-12 w-12 text-[#8b5cf6]" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    এই ভিডিও লিংকটি প্লে করা যাচ্ছে না
                  </p>
                  <p className="mt-1 text-xs text-[#9ca6c8]">
                    অ্যাডমিন প্যানেল থেকে সঠিক YouTube অথবা MP4 ভিডিও লিংক যুক্ত করুন।
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5">
            <h1 className="text-xl font-bold leading-snug text-white sm:text-2xl">
              {video.title}
            </h1>
            <p className="mt-2 text-xs text-[#9ca6c8] tabular-nums">
              {video.category} · {video.duration} · {formatNumber(video.views)} ভিউ ·{' '}
              <span className="font-semibold text-[#facc15]">
                +{video.rewardPoints} পয়েন্ট রিওয়ার্ড
              </span>
            </p>
            {video.description && (
              <p className="mt-3 border-t border-[#242b4f] pt-3 text-sm leading-relaxed text-[#cfd6ee]">
                {video.description}
              </p>
            )}

            <div className="mt-5 rounded-xl border border-[#2f2861] bg-[#19163b] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">
                    {alreadyEarnedToday
                      ? 'আজকের ভিডিও রিওয়ার্ড সংগ্রহ করা হয়েছে'
                      : secondsLeft > 0
                        ? `পয়েন্ট আনলক হচ্ছে · ${secondsLeft} সেকেন্ড বাকি`
                        : `অভিনন্দন! +${video.rewardPoints} পয়েন্ট সংগ্রহ করুন`}
                  </p>
                  <p className="mt-0.5 text-xs text-[#aeb6d4]">
                    প্রতিটি ভিডিও থেকে দিনে একবার রিওয়ার্ড পয়েন্ট নেওয়া যায়।
                  </p>
                </div>

                {alreadyEarnedToday ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    সম্পন্ন
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={secondsLeft > 0 || claiming}
                    onClick={handleClaim}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-50"
                  >
                    <Coins className="h-4 w-4 text-[#facc15]" />
                    {claiming
                      ? 'যোগ হচ্ছে...'
                      : secondsLeft > 0
                        ? `${secondsLeft} সেকেন্ড`
                        : `+${video.rewardPoints} পয়েন্ট নিন`}
                  </button>
                )}
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#0e1124]">
                <div
                  className="h-full bg-gradient-to-r from-[#7c3aed] to-[#facc15] transition-all duration-300"
                  style={{width: `${progress}%`}}
                />
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-3 lg:col-span-4">
          <h2 className="text-base font-bold text-white">পরবর্তী ভিডিও</h2>
          {upNext.length === 0 ? (
            <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5 text-xs text-[#9ca6c8]">
              তালিকায় আর কোনো ভিডিও নেই।
            </div>
          ) : (
            <div className="space-y-3">
              {upNext.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectVideo(item)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-[#282f55] bg-[#13172e] p-2.5 text-left transition hover:border-[#4b5696] hover:bg-[#191e3b]"
                >
                  <div className="relative h-[68px] w-[112px] shrink-0 overflow-hidden rounded-xl bg-[#0c0f22]">
                    <SafeImage
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      fallbackLabel={item.category}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-bold leading-snug text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[#9ca6c8] tabular-nums">
                      {item.duration} · +{item.rewardPoints} পয়েন্ট
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
