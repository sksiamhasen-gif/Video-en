import {Copy, LogOut, Save, Shield, UserRound} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {formatNumber} from '../lib/media';
import {AppSettings, UserProfile} from '../types/app';
import {SafeImage} from './SafeImage';

interface ProfileViewProps {
  profile: UserProfile;
  settings: AppSettings;
  isAdmin: boolean;
  onUpdateName: (newName: string) => Promise<void>;
  onCopyReferral: () => void;
  onOpenAdmin: () => void;
  onSignOut: () => Promise<void>;
}

export function ProfileView({
  profile,
  settings,
  isAdmin,
  onUpdateName,
  onCopyReferral,
  onOpenAdmin,
  onSignOut,
}: ProfileViewProps) {
  const [name, setName] = useState(profile.displayName);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onUpdateName(name.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-[#282f55] bg-[#13172e] p-6">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#4d428f] bg-[#1f2447]">
            {profile.photoURL ? (
              <SafeImage
                src={profile.photoURL}
                alt={profile.displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-[#c4b5fd]">
                <UserRound className="h-9 w-9" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-extrabold text-white">
              {profile.displayName}
            </h1>
            <p className="mt-0.5 truncate text-sm text-[#9ca6c8]">{profile.email}</p>
            <p className="mt-1 text-xs text-[#aeb6d4]">
              রেফারেল কোড:{' '}
              <span className="font-display font-bold text-white">
                {profile.referralCode}
              </span>{' '}
              · স্ট্যাটাস:{' '}
              <span className={profile.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}>
                {profile.status === 'active' ? 'সক্রিয়' : 'সীমিত'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onCopyReferral}
            className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#343c6b] bg-[#1d2344] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#262e59]"
          >
            <Copy className="h-3.5 w-3.5" />
            কোড কপি
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#23294a] pt-5 text-center">
          <div>
            <p className="font-display text-2xl font-extrabold text-[#facc15] tabular-nums">
              {formatNumber(profile.points)}
            </p>
            <p className="mt-0.5 text-xs text-[#9ca6c8]">পয়েন্ট</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold text-white tabular-nums">
              {formatNumber(profile.videosWatched)}
            </p>
            <p className="mt-0.5 text-xs text-[#9ca6c8]">ভিডিও</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold text-white tabular-nums">
              {formatNumber(profile.tasksCompleted)}
            </p>
            <p className="mt-0.5 text-xs text-[#9ca6c8]">টাস্ক</p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5"
      >
        <h2 className="text-base font-bold text-white">প্রোফাইল তথ্য আপডেট</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={name}
            maxLength={120}
            onChange={(e) => setName(e.target.value)}
            placeholder="আপনার নাম"
            className="min-h-[44px] flex-1 rounded-xl border border-[#323a69] bg-[#0b0e20] px-4 text-sm text-white focus:border-[#7c3aed] focus:outline-none"
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 py-2 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
          </button>
        </div>
      </form>

      <div className="divide-y divide-[#23294a] rounded-2xl border border-[#282f55] bg-[#13172e] px-5">
        <div className="flex items-center justify-between py-4 text-sm">
          <span className="text-[#cfd6ee]">{settings.appName} সম্পর্কে</span>
          <span className="text-xs text-[#9ca6c8]">{settings.tagline}</span>
        </div>
        <div className="flex items-center justify-between py-4 text-sm">
          <span className="text-[#cfd6ee]">পয়েন্ট রূপান্তর হার</span>
          <span className="text-xs text-[#9ca6c8] tabular-nums">
            {settings.pointsPerBdt} পয়েন্ট = ৳1
          </span>
        </div>
        {isAdmin && (
          <div className="py-3">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-2 text-sm font-bold text-[#c4b5fd] transition hover:bg-[#1c2242]"
            >
              <span className="inline-flex items-center gap-2">
                <Shield className="h-4 w-4" />
                অ্যাডমিন ড্যাশবোর্ড খুলুন
              </span>
              <span>›</span>
            </button>
          </div>
        )}
        <div className="py-4">
          <button
            type="button"
            onClick={onSignOut}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#3a4270] bg-[#1b2142] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#262e59]"
          >
            <LogOut className="h-4 w-4" />
            লগআউট করুন
          </button>
        </div>
      </div>
    </div>
  );
}
