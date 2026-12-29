import {
  CalendarCheck2,
  CheckCircle2,
  Copy,
  Globe,
  PlayCircle,
  Users,
} from 'lucide-react';
import {getTodayDateKey} from '../lib/media';
import {AppSettings, TaskItem, UserProfile} from '../types/app';

interface TasksViewProps {
  profile: UserProfile;
  settings: AppSettings;
  tasks: TaskItem[];
  completedTaskIdsToday: Set<string>;
  onStartTask: (task: TaskItem) => void;
  onDailyCheckIn: () => Promise<void>;
  checkingIn: boolean;
  onCopyReferral: () => void;
}

export function TasksView({
  profile,
  settings,
  tasks,
  completedTaskIdsToday,
  onStartTask,
  onDailyCheckIn,
  checkingIn,
  onCopyReferral,
}: TasksViewProps) {
  const checkedInToday = profile.lastCheckInDate === getTodayDateKey();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-white">উপার্জনের টাস্ক</h1>
        <p className="mt-1 text-sm text-[#9ca6c8]">
          প্রতিদিন টাস্ক ও চেক-ইন সম্পন্ন করে আপনার পয়েন্ট ব্যালেন্স বাড়ান।
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#2d255c] bg-[#161433] p-5 lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CalendarCheck2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              <div>
                <h2 className="text-base font-bold text-white">দৈনিক উপস্থিতি</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#b2badb]">
                  প্রতিদিন একবার চেক-ইন করে সরাসরি +{settings.dailyCheckInPoints} পয়েন্ট
                  সংগ্রহ করুন।
                </p>
              </div>
            </div>
            <span className="font-display text-lg font-extrabold text-[#facc15] tabular-nums whitespace-nowrap">
              +{settings.dailyCheckInPoints}
            </span>
          </div>

          <button
            type="button"
            disabled={checkedInToday || checkingIn}
            onClick={onDailyCheckIn}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-60"
          >
            {checkedInToday ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                আজকের চেক-ইন সম্পন্ন
              </>
            ) : checkingIn ? (
              'সংগ্রহ করা হচ্ছে...'
            ) : (
              'আজকের বোনাস নিন'
            )}
          </button>
        </div>

        <div className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5 lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-6 w-6 shrink-0 text-[#a78bfa]" />
              <div>
                <h2 className="text-base font-bold text-white">বন্ধু আমন্ত্রণ (রেফারেল)</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9ca6c8]">
                  আপনার রেফারেল কোড শেয়ার করুন। প্রতিটি সফল রেফারেলে বোনাস{' '}
                  {settings.referralBonusPoints} পয়েন্ট।
                </p>
              </div>
            </div>
            <span className="font-display text-lg font-extrabold text-[#facc15] tabular-nums whitespace-nowrap">
              +{settings.referralBonusPoints}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <div className="flex min-h-[44px] flex-1 items-center justify-between rounded-xl border border-[#303864] bg-[#0b0e20] px-3.5">
              <span className="text-xs text-[#9ca6c8]">আপনার কোড</span>
              <span className="font-display text-sm font-bold tracking-wider text-white">
                {profile.referralCode}
              </span>
            </div>
            <button
              type="button"
              onClick={onCopyReferral}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#394275] bg-[#1f264b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2a3363]"
            >
              <Copy className="h-4 w-4" />
              কপি
            </button>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-[#282f55] bg-[#13172e] p-5">
        <h2 className="mb-3 text-base font-bold text-white">বিজ্ঞাপন ও বোনাস টাস্ক</h2>

        {tasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#9ca6c8]">
            এখনো কোনো সক্রিয় টাস্ক নেই। অ্যাডমিন প্যানেল থেকে টাস্ক যোগ করা যাবে।
          </p>
        ) : (
          <div className="divide-y divide-[#23294a]">
            {tasks.map((task) => {
              const done = completedTaskIdsToday.has(task.id);
              const Icon = task.type === 'rewarded' ? PlayCircle : Globe;

              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-3 py-4 first:pt-2 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1d2242] text-[#c4b5fd]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white">{task.title}</h3>
                      <p className="mt-0.5 text-xs text-[#9ca6c8] tabular-nums">
                        {task.subtitle} · {task.durationSeconds} সেকেন্ড ·{' '}
                        <span className="font-semibold text-[#facc15]">
                          +{task.rewardPoints} পয়েন্ট
                        </span>
                      </p>
                    </div>
                  </div>

                  {done ? (
                    <span className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      আজ সম্পন্ন হয়েছে
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartTask(task)}
                      className="min-h-[44px] whitespace-nowrap rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 py-2 text-xs font-bold text-white transition hover:opacity-95"
                    >
                      শুরু করুন
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {settings.adNotice && (
        <div className="rounded-2xl border border-[#225a4e] bg-[#102925] p-4 text-xs leading-relaxed text-[#c6f6eb]">
          {settings.adNotice}
        </div>
      )}
    </div>
  );
}
