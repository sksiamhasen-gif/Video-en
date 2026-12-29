import {ArrowRight, Coins, Play, ShieldCheck, Wallet} from 'lucide-react';
import {MEDIA_ASSETS} from '../lib/media';
import {SafeImage} from './SafeImage';

interface AuthViewProps {
  onSignIn: () => Promise<void>;
  signingIn: boolean;
  errorText: string;
}

export function AuthView({onSignIn, signingIn, errorText}: AuthViewProps) {
  return (
    <div className="min-h-screen bg-[#090c1a] text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid items-stretch gap-6 overflow-hidden rounded-3xl border border-[#252c4f] bg-[#11152b] lg:grid-cols-12">
          <div className="relative min-h-[260px] overflow-hidden lg:col-span-7 lg:min-h-[540px]">
            <SafeImage
              src={MEDIA_ASSETS.heroCinema}
              alt="Video BD সিনেমা হল"
              className="h-full w-full object-cover"
              fallbackLabel="Video BD"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090c1a] via-[#090c1a]/55 to-transparent lg:bg-gradient-to-r lg:from-[#090c1a]/30 lg:via-[#090c1a]/45 lg:to-[#11152b]" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
              <div className="mb-4 inline-flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#ff214e] text-white">
                  <Play className="h-5 w-5 fill-current" />
                </span>
                <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                  Video BD
                </span>
              </div>
              <h1 className="max-w-lg text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                বাংলা ভিডিও দেখুন, প্রতিদিন পয়েন্ট সংগ্রহ করুন
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#cfd6ee] sm:text-base">
                নাটক, কার্টুন, শিক্ষা ও ভ্রমণ ভিডিও দেখে পয়েন্ট জমা করুন এবং
                সরাসরি bKash বা Nagad-এ উত্তোলনের আবেদন করুন।
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                অ্যাকাউন্টে প্রবেশ করুন
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#a8b1d1]">
                আপনার পয়েন্ট, ভিডিও ইতিহাস ও ওয়ালেট সুরক্ষিতভাবে সংরক্ষণ করতে
                Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
              </p>

              <div className="mt-7 space-y-4 border-y border-[#23294a] py-6">
                <div className="flex items-start gap-3">
                  <Coins className="mt-0.5 h-5 w-5 shrink-0 text-[#facc15]" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      ভিডিও ও দৈনিক টাস্ক রিওয়ার্ড
                    </p>
                    <p className="mt-0.5 text-xs text-[#9ca6c8]">
                      প্রতিটি ভিডিও ও চেক-ইন শেষে পয়েন্ট সাথে সাথে ওয়ালেটে যুক্ত হয়।
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-[#a78bfa]" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      bKash ও Nagad উত্তোলন
                    </p>
                    <p className="mt-0.5 text-xs text-[#9ca6c8]">
                      আবেদন জমা থেকে অনুমোদন পর্যন্ত সম্পূর্ণ লেনদেন ইতিহাস ট্র্যাক করুন।
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      নিরাপদ ক্লাউড ডেটাবেস
                    </p>
                    <p className="mt-0.5 text-xs text-[#9ca6c8]">
                      Firebase Auth ও সিকিউরিটি রুলস দ্বারা প্রতিটি অ্যাকাউন্ট সুরক্ষিত।
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7">
              {errorText && (
                <p className="mb-3 rounded-xl border border-rose-500/35 bg-[#2d131c] px-3.5 py-2.5 text-xs text-rose-200">
                  {errorText}
                </p>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={onSignIn}
                className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#9333ea] px-5 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-60"
              >
                <span>
                  {signingIn ? 'প্রবেশ করা হচ্ছে...' : 'Google দিয়ে প্রবেশ করুন'}
                </span>
                {!signingIn && <ArrowRight className="h-4 w-4" />}
              </button>

              <p className="mt-3 text-center text-xs text-[#8f99bd]">
                নতুন ব্যবহারকারী হলে প্রথম লগইনেই আপনার অ্যাকাউন্ট তৈরি হয়ে যাবে।
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
