import type { TicketStatus } from '../../types/civic';

const STYLES: Record<TicketStatus, string> = {
  Submitted: 'bg-slate-100 text-slate-700 border-slate-200',
  Acknowledged: 'bg-blue-50 text-blue-700 border-blue-200',
  'In Progress': 'bg-amber-50 text-amber-800 border-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const DOTS: Record<TicketStatus, string> = {
  Submitted: 'bg-slate-500',
  Acknowledged: 'bg-blue-500',
  'In Progress': 'bg-amber-500',
  Resolved: 'bg-emerald-500',
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
      {status}
    </span>
  );
}
