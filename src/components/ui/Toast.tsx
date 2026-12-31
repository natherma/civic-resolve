import { CheckCircle2, X } from 'lucide-react';

export function Toast({ message, onClose }: { message: string | null; onClose: () => void }) {
  if (!message) return null;
  return (
    <div className="fixed right-4 top-20 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border border-slate-700/60 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl sm:text-sm">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-400" />
      <span className="truncate">{message}</span>
      <button onClick={onClose} className="ml-1 shrink-0 text-slate-400 hover:text-white" aria-label="Close">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
