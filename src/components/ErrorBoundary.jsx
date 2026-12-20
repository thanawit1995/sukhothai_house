import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('OUR home ErrorBoundary caught an error:', error, errorInfo);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
  }

  handleReset = () => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-slate-50 dark:bg-stone-950 text-stone-800 dark:text-stone-100 flex items-center justify-center p-6 font-sans">
          <div className="w-full max-w-sm bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl mx-auto">
              🏡
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-black text-stone-900 dark:text-stone-100">
                หน้าจอเกิดข้อผิดพลาดชั่วคราว
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                ไม่ต้องกังวลครับ ข้อมูลบ้านของคุณยังปลอดภัยอยู่ครบ สามารถกดลองแสดงผลใหม่หรือโหลดหน้านี้ใหม่ได้เลย
              </p>
              {this.state.error?.message && (
                <p className="text-[10px] font-mono text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 rounded-xl px-2.5 py-1.5 break-words mt-2">
                  {this.state.error.message}
                </p>
              )}
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="flex-1 py-2.5 rounded-2xl text-xs font-bold bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
              >
                ลองใหม่
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 py-2.5 rounded-2xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-stone-950 shadow-sm transition-colors cursor-pointer"
              >
                โหลดหน้าใหม่
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
