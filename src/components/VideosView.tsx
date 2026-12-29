import {Play, Search} from 'lucide-react';
import {useMemo, useState} from 'react';
import {formatNumber, VIDEO_CATEGORIES} from '../lib/media';
import {VideoItem} from '../types/app';
import {SafeImage} from './SafeImage';

interface VideosViewProps {
  videos: VideoItem[];
  watchedVideoIdsToday: Set<string>;
  onPlayVideo: (video: VideoItem) => void;
}

export function VideosView({
  videos,
  watchedVideoIdsToday,
  onPlayVideo,
}: VideosViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('সবগুলো');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return videos.filter((v) => {
      const matchCat = category === 'সবগুলো' || v.category === category;
      const matchText =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [videos, query, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">ভিডিও লাইব্রেরি</h1>
          <p className="mt-1 text-sm text-[#9ca6c8]">
            ভিডিও সম্পূর্ণ দেখে পয়েন্ট সংগ্রহ করুন · মোট{' '}
            <span className="tabular-nums">{videos.length}</span> টি ভিডিও
          </p>
        </div>

        <label className="relative block w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8d97ba]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ভিডিও খুঁজুন..."
            className="min-h-[44px] w-full rounded-xl border border-[#2d355e] bg-[#11152b] pl-10 pr-4 text-sm text-white placeholder-[#7f89ad] focus:border-[#7c3aed] focus:outline-none"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {VIDEO_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? 'bg-[#7c3aed] text-white'
                  : 'border border-[#282f55] bg-[#13172e] text-[#c2c9e6] hover:bg-[#1b2142]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-10 text-center">
          <p className="text-sm font-medium text-[#d3daf0]">
            কোনো ভিডিও পাওয়া যায়নি।
          </p>
          <p className="mt-1 text-xs text-[#9ca6c8]">
            অন্য বিভাগ বা অনুসন্ধান শব্দ চেষ্টা করুন।
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => {
            const earnedToday = watchedVideoIdsToday.has(video.id);
            return (
              <button
                key={video.id}
                type="button"
                onClick={() => onPlayVideo(video)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#282f55] bg-[#13172e] text-left transition hover:border-[#4b5696] hover:bg-[#181d38]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#0c0f22]">
                  <SafeImage
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={video.category}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-90 transition group-hover:opacity-100">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 rounded-lg bg-black/75 px-2 py-0.5 font-display text-xs font-semibold text-white tabular-nums">
                    {video.duration}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h2 className="line-clamp-2 text-sm font-bold leading-snug text-white">
                      {video.title}
                    </h2>
                    {video.description && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#9ca6c8]">
                        {video.description}
                      </p>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-[#9ca6c8] tabular-nums">
                    {video.category} · {formatNumber(video.views)} ভিউ ·{' '}
                    {earnedToday ? (
                      <span className="font-semibold text-emerald-400">
                        আজ সংগ্রহ সম্পন্ন
                      </span>
                    ) : (
                      <span className="font-semibold text-[#facc15]">
                        +{video.rewardPoints} পয়েন্ট
                      </span>
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
