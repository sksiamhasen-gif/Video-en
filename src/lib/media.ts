export const MEDIA_ASSETS = {
  heroCinema: '/src/assets/images/hero_videobd_cinema_1798522785800.jpg',
  thumbDrama: '/src/assets/images/thumb_bangla_drama_1798522787303.jpg',
  thumbCartoon: '/src/assets/images/thumb_funny_cartoon_1798522787336.jpg',
  thumbEducation: '/src/assets/images/thumb_educational_tech_1798522787276.jpg',
  thumbTravel: '/src/assets/images/thumb_travel_sylhet_1798522787361.jpg',
  thumbMusic: '/src/assets/images/thumb_music_acoustic_1798522787182.jpg',
} as const;

export const VIDEO_CATEGORIES = [
  'সবগুলো',
  'নাটক',
  'কার্টুন',
  'শিক্ষা',
  'ভ্রমণ',
  'সংগীত',
] as const;

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        const v = url.searchParams.get('v') || '';
        return /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
      }
      const match = url.pathname.match(/^\/(embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}

export function isDirectVideoUrl(rawUrl: string): boolean {
  const lower = rawUrl.trim().toLowerCase().split('?')[0];
  return (
    lower.endsWith('.mp4') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.ogg') ||
    lower.endsWith('.mov') ||
    lower.endsWith('.m3u8')
  );
}

export function formatSafeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatBdt(points: number, pointsPerBdt: number): string {
  const rate = pointsPerBdt > 0 ? pointsPerBdt : 10;
  const amount = points / rate;
  return `৳${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function generateReferralCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const base = clean.slice(0, 6).padEnd(6, 'V');
  return `BD${base}`;
}

export function formatDateTime(ts?: {toDate?: () => Date}): string {
  if (!ts || typeof ts.toDate !== 'function') return 'এখনই';
  const d = ts.toDate();
  return d.toLocaleString('bn-BD', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
