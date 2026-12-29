import {CheckCircle2, Info, XCircle} from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'info' | 'success' | 'error';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({toast}: ToastProps) {
  if (!toast) return null;

  const toneClass =
    toast.tone === 'success'
      ? 'border-emerald-500/40 bg-[#102925] text-emerald-100'
      : toast.tone === 'error'
        ? 'border-rose-500/40 bg-[#2d131c] text-rose-100'
        : 'border-[#384170] bg-[#181d38] text-white';

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? XCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 left-1/2 z-50 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl transition-opacity lg:bottom-6 ${toneClass}`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{toast.text}</span>
    </div>
  );
}
