import { Check, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../lib/utils';
import type { Toast as ToastType } from '../hooks/useToast';

interface ToastContainerProps {
  toasts: ToastType[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-md animate-in slide-in-from-right-5 fade-in duration-200',
            'bg-elevated border-app min-w-[240px] max-w-[360px]'
          )}
        >
          <div
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
              toast.type === 'success' && 'bg-green-500/15 text-green-600 dark:text-green-400',
              toast.type === 'error' && 'bg-red-500/15 text-red-600 dark:text-red-400',
              toast.type === 'info' && 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
            )}
          >
            {toast.type === 'success' && <Check className="h-3.5 w-3.5" />}
            {toast.type === 'error' && <AlertCircle className="h-3.5 w-3.5" />}
            {toast.type === 'info' && <Info className="h-3.5 w-3.5" />}
          </div>
          <p className="flex-1 text-sm font-medium">{toast.message}</p>
          <button
            onClick={() => onRemove(toast.id)}
            className="rounded-md p-1 text-muted hover:bg-app hover:text-app transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
