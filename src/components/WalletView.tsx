import {ArrowDownLeft, ArrowUpRight, Banknote} from 'lucide-react';
import {formatBdt, formatDateTime, formatNumber} from '../lib/media';
import {
  AppSettings,
  TransactionRecord,
  UserProfile,
  WithdrawalRequest,
} from '../types/app';

interface WalletViewProps {
  profile: UserProfile;
  settings: AppSettings;
  transactions: TransactionRecord[];
  withdrawals: WithdrawalRequest[];
  onGoWithdraw: () => void;
}

function statusLabel(status: string): string {
  if (status === 'approved') return 'অনুমোদিত';
  if (status === 'rejected') return 'বাতিল';
  if (status === 'pending') return 'অপেক্ষমাণ';
  return 'সম্পন্ন';
}

function statusColor(status: string): string {
  if (status === 'approved' || status === 'completed') return 'text-emerald-400';
  if (status === 'rejected') return 'text-rose-400';
  return 'text-amber-300';
}

export function WalletView({
  profile,
  settings,
  transactions,
  withdrawals,
  onGoWithdraw,
}: WalletViewProps) {
  const canWithdraw = profile.points >= settings.minWithdrawPoints;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-[#2d255c] bg-[#161433] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#b5bce0]">আমার ওয়ালেট ব্যালেন্স</p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="font-display text-4xl font-extrabold text-[#facc15] tabular-nums">
              {formatNumber(profile.points)}
            </span>
            <span className="text-sm text-[#b5bce0]">পয়েন্ট</span>
          </div>
          <p className="mt-1 text-xs text-[#9fa8ce] tabular-nums">
            সমতুল্য {formatBdt(profile.points, settings.pointsPerBdt)} ·{' '}
            {settings.pointsPerBdt} পয়েন্ট = ৳1 · সর্বনিম্ন উত্তোলন{' '}
            {formatNumber(settings.minWithdrawPoints)} পয়েন্ট
          </p>
        </div>

        <button
          type="button"
          onClick={onGoWithdraw}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-6 py-3 text-sm font-bold text-white transition hover:opacity-95"
        >
          <Banknote className="h-4 w-4" />
          উত্তোলনের আবেদন
        </button>
      </div>

      {!canWithdraw && (
        <div className="rounded-2xl border border-[#3a3366] bg-[#16142e] px-4 py-3 text-xs text-[#c7c2ea]">
          উত্তোলনের জন্য আরও{' '}
          <span className="font-bold text-[#facc15] tabular-nums">
            {formatNumber(settings.minWithdrawPoints - profile.points)}
          </span>{' '}
          পয়েন্ট প্রয়োজন।
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5 lg:col-span-5">
          <h2 className="mb-3 text-base font-bold text-white">উত্তোলনের আবেদনসমূহ</h2>
          {withdrawals.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#9ca6c8]">
              এখনো কোনো উত্তোলনের আবেদন করা হয়নি।
            </p>
          ) : (
            <div className="divide-y divide-[#23294a]">
              {withdrawals.map((w) => (
                <div key={w.id} className="space-y-1 py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white tabular-nums">
                      {w.method} · ৳{w.amountBdt}
                    </span>
                    <span className={`text-xs font-semibold ${statusColor(w.status)}`}>
                      {statusLabel(w.status)}
                    </span>
                  </div>
                  <p className="text-xs text-[#9ca6c8] tabular-nums">
                    {w.accountNumber} · {formatNumber(w.points)} পয়েন্ট ·{' '}
                    {formatDateTime(w.createdAt)}
                  </p>
                  {w.adminNote && (
                    <p className="text-xs text-[#cfd6ee]">নোট: {w.adminNote}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5 lg:col-span-7">
          <h2 className="mb-3 text-base font-bold text-white">লেনদেনের ইতিহাস</h2>
          {transactions.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#9ca6c8]">
              এখনো কোনো লেনদেন হয়নি। ভিডিও দেখে বা চেক-ইন করে শুরু করুন।
            </p>
          ) : (
            <div className="divide-y divide-[#23294a]">
              {transactions.map((tx) => {
                const isCredit = tx.amount > 0;
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
                          isCredit
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {isCredit ? (
                          <ArrowDownLeft className="h-4 w-4" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {tx.description}
                        </p>
                        <p className="text-xs text-[#9ca6c8]">
                          {formatDateTime(tx.createdAt)} ·{' '}
                          <span className={statusColor(tx.status)}>
                            {statusLabel(tx.status)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 font-display text-sm font-bold tabular-nums ${
                        isCredit ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isCredit ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
