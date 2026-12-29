import {ArrowLeft, CheckCircle2} from 'lucide-react';
import {FormEvent, useState} from 'react';
import {formatBdt, formatNumber} from '../lib/media';
import {
  AppSettings,
  UserProfile,
  VALIDATION_LIMITS,
  WithdrawMethod,
} from '../types/app';

interface WithdrawViewProps {
  profile: UserProfile;
  settings: AppSettings;
  onBack: () => void;
  onSubmit: (
    method: WithdrawMethod,
    accountNumber: string,
    points: number,
  ) => Promise<void>;
}

export function WithdrawView({
  profile,
  settings,
  onBack,
  onSubmit,
}: WithdrawViewProps) {
  const [method, setMethod] = useState<WithdrawMethod>('bKash');
  const [pointsText, setPointsText] = useState(
    String(Math.max(settings.minWithdrawPoints, 0)),
  );
  const [accountNumber, setAccountNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [done, setDone] = useState(false);

  const numericPoints = Math.floor(Number(pointsText) || 0);
  const rate = settings.pointsPerBdt > 0 ? settings.pointsPerBdt : 10;
  const amountBdt = (numericPoints / rate).toFixed(2);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!VALIDATION_LIMITS.BD_PHONE_REGEX.test(accountNumber.trim())) {
      setErrorText('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)।');
      return;
    }
    if (numericPoints < settings.minWithdrawPoints) {
      setErrorText(
        `সর্বনিম্ন ${formatNumber(settings.minWithdrawPoints)} পয়েন্ট উত্তোলন করা যাবে।`,
      );
      return;
    }
    if (numericPoints > profile.points) {
      setErrorText('আপনার অ্যাকাউন্টে পর্যাপ্ত পয়েন্ট নেই।');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(method, accountNumber.trim(), numericPoints);
      setDone(true);
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'আবেদন জমা দেওয়া যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[#282f55] bg-[#13172e] p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h1 className="mt-4 text-2xl font-bold text-white">আবেদন সফলভাবে জমা হয়েছে</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#a8b1d1]">
          আপনার {method} ({accountNumber}) নম্বরে ৳{amountBdt} উত্তোলনের আবেদনটি এখন
          অ্যাডমিন যাচাইয়ের জন্য অপেক্ষমাণ আছে।
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-6 py-2.5 text-sm font-bold text-white transition hover:opacity-95"
        >
          ওয়ালেটে ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-xl border border-[#282f55] bg-[#13172e] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1b2142]"
      >
        <ArrowLeft className="h-4 w-4" />
        ওয়ালেট
      </button>

      <div className="rounded-3xl border border-[#282f55] bg-[#13172e] p-6">
        <h1 className="text-2xl font-extrabold text-white">রিওয়ার্ড উত্তোলন</h1>
        <p className="mt-1 text-sm text-[#9ca6c8] tabular-nums">
          বর্তমান ব্যালেন্স:{' '}
          <span className="font-bold text-[#facc15]">
            {formatNumber(profile.points)} পয়েন্ট
          </span>{' '}
          ({formatBdt(profile.points, settings.pointsPerBdt)})
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <span className="mb-2 block text-xs font-semibold text-[#c5cce6]">
              পেমেন্ট মাধ্যম
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(['bKash', 'Nagad'] as WithdrawMethod[]).map((item) => {
                const active = method === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMethod(item)}
                    className={`min-h-[46px] rounded-xl border text-sm font-bold transition ${
                      active
                        ? 'border-[#8b5cf6] bg-[#2a1f5c] text-white'
                        : 'border-[#2c345e] bg-[#0e1124] text-[#b8c0df] hover:bg-[#191e3b]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#c5cce6]">
              পয়েন্টের পরিমাণ (সর্বনিম্ন {formatNumber(settings.minWithdrawPoints)})
            </span>
            <input
              type="number"
              min={settings.minWithdrawPoints}
              step={1}
              value={pointsText}
              onChange={(e) => setPointsText(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-4 text-base text-white tabular-nums focus:border-[#7c3aed] focus:outline-none"
              required
            />
            <span className="mt-1.5 block text-xs text-[#9ca6c8] tabular-nums">
              প্রাপ্ত টাকার পরিমাণ: <strong className="text-emerald-400">৳{amountBdt}</strong>
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#c5cce6]">
              {method} পার্সোনাল নম্বর
            </span>
            <input
              type="tel"
              inputMode="tel"
              maxLength={11}
              placeholder="017XXXXXXXX"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 11))}
              className="min-h-[48px] w-full rounded-xl border border-[#323a69] bg-[#0b0e20] px-4 text-base tracking-wide text-white tabular-nums placeholder-[#6e789c] focus:border-[#7c3aed] focus:outline-none"
              required
            />
          </label>

          {errorText && (
            <p className="rounded-xl border border-rose-500/35 bg-[#2d131c] px-4 py-2.5 text-xs text-rose-200">
              {errorText}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'জমা দেওয়া হচ্ছে...' : 'আবেদন জমা দিন'}
          </button>
        </form>
      </div>
    </div>
  );
}
