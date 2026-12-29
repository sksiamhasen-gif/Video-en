import {Component, ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {hasError: false, message: ''};

  static getDerivedStateFromError(error: Error): State {
    let message = 'একটি অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে পেজটি রিলোড করুন।';
    try {
      const parsed = JSON.parse(error.message) as {error?: string};
      if (parsed?.error?.toLowerCase().includes('quota')) {
        message = 'আজকের ডেটাবেস কোটা শেষ হয়ে গেছে। আগামীকাল আবার চেষ্টা করুন।';
      } else if (parsed?.error?.toLowerCase().includes('permission')) {
        message = 'এই কাজটি করার অনুমতি নেই। সঠিক অ্যাকাউন্ট দিয়ে লগইন করুন।';
      }
    } catch {
      if (error.message) {
        message = error.message;
      }
    }
    return {hasError: true, message};
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090c1a] p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-[#282f55] bg-[#13172e] p-6 text-center">
            <h2 className="text-xl font-bold text-white">সমস্যা দেখা দিয়েছে</h2>
            <p className="mt-2 text-sm text-[#aeb6d4]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#7c3aed] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d28d9]"
            >
              রিলোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
