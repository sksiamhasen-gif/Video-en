import {Coins, Tv, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {AppSettings, TaskItem} from '../types/app';

interface AdRewardModalProps {
  task: TaskItem | null;
  settings: AppSettings;
  onClose: () => void;
  onComplete: (task: TaskItem) => Promise<void>;
}

export function AdRewardModal({
  task,
  settings,
  onClose,
  onComplete,
}: AdRewardModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (!task) return;
    setSecondsLeft(Math.max(3, task.durationSeconds || 10));
  }, [task]);

  useEffect(() => {
    if (!task || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [task, secondsLeft]);

  if (!task) return null;

  const slotId =
    task.type === 'rewarded'
      ? settings.rewardedAdSlotId
      : settings.interstitialAdSlotId;

  const handleClaim = async () => {
    if (claiming || secondsLeft > 0) return;
    setClaiming(true);
    try {
      await onComplete(task);
      onClose();
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ad-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#3a4273] bg-[#13172e] p-5 text-center shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 id="ad-modal-title" className="text-base font-bold text-white">
            {task.type === 'rewarded'
              ? 'Rewarded Video Ad'
              : 'Popup / Interstitial Ad'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[#2c345d] bg-[#1a203e] text-[#cfd6ee] transition hover:bg-[#252c54]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-4 flex h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-[#4d5691] bg-[#0b0e20] px-4">
          <Tv className="h-8 w-8 text-[#a78bfa]" />
          <p className="mt-2.5 text-sm font-bold text-white">{task.title}</p>
          <p className="mt-1 text-xs text-[#9ca6c8]">
            {slotId
              ? `${settings.adNetworkName} · Unit: ${slotId}`
              : `${settings.adNetworkName} বিজ্ঞাপন স্লট`}
          </p>
        </div>

        <div className="font-display text-4xl font-extrabold text-[#facc15] tabular-nums">
          {secondsLeft}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#9ca6c8]">
          {secondsLeft > 0
            ? `পয়েন্ট সংগ্রহ করতে আর ${secondsLeft} সেকেন্ড অপেক্ষা করুন।`
            : `সময় সম্পন্ন হয়েছে! +${task.rewardPoints} পয়েন্ট সংগ্রহ করুন।`}
        </p>

        <div className="mt-5 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] flex-1 rounded-xl border border-[#303864] bg-[#1b2142] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#252d57]"
          >
            বন্ধ করুন
          </button>
          <button
            type="button"
            disabled={secondsLeft > 0 || claiming}
            onClick={handleClaim}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-50"
          >
            <Coins className="h-4 w-4 text-[#facc15]" />
            {claiming ? 'যোগ হচ্ছে...' : `+${task.rewardPoints} পয়েন্ট নিন`}
          </button>
        </div>
      </div>
    </div>
  );
}
