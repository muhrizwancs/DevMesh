import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { cn } from '@/src/lib/utils';

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed right-5 bottom-5 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning'
              ? AlertTriangle
              : toast.variant === 'error'
                ? XCircle
                : Info;

        const accentClass =
          toast.variant === 'success'
            ? 'text-[#22C55E]'
            : toast.variant === 'warning'
              ? 'text-[#F59E0B]'
              : toast.variant === 'error'
                ? 'text-[#EF4444]'
                : 'text-[#8B5CF6]';

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-[#263449] bg-[#1D2940] px-4 py-3 text-[#F8FAFC] shadow-xl shadow-black/30 transition-transform"
          >
            <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', accentClass)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-tight">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs text-[#94A3B8] leading-snug">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors shrink-0 p-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
