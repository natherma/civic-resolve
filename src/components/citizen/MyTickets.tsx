import { useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import type { Ticket } from '../../types/civic';
import { formatRelativeTime } from '../../utils/format';
import { CategoryIcon } from '../ui/CategoryIcon';
import { StatusBadge } from '../ui/StatusBadge';

interface MyTicketsProps {
  tickets: Ticket[];
  currentUserId: string;
  onOpenTicket: (id: string) => void;
  onToggleUpvote: (ticket: Ticket) => void;
}

export function MyTickets({
  tickets,
  currentUserId,
  onOpenTicket,
  onToggleUpvote,
}: MyTicketsProps) {
  const [tab, setTab] = useState<'active' | 'supported' | 'resolved'>('active');

  const groups = useMemo(() => {
    const active = tickets.filter(
      (t) => t.reporterId === currentUserId && t.status !== 'Resolved',
    );
    const supported = tickets.filter(
      (t) => t.reporterId !== currentUserId && t.upvotedByUserIds.includes(currentUserId),
    );
    const resolved = tickets.filter(
      (t) => t.reporterId === currentUserId && t.status === 'Resolved',
    );
    return { active, supported, resolved };
  }, [tickets, currentUserId]);

  const list = groups[tab];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-4">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-slate-900">My Tickets & Tracker</h2>
        <p className="text-xs text-slate-500">
          Follow every status update from submission to resolution.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-slate-200 bg-white p-1 text-xs font-semibold">
        {(
          [
            { key: 'active', label: `Active (${groups.active.length})` },
            { key: 'supported', label: `Supported (${groups.supported.length})` },
            { key: 'resolved', label: `Resolved (${groups.resolved.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={`rounded-xl py-2.5 transition ${
              tab === item.key
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
            {tab === 'active'
              ? 'You have no open complaints right now.'
              : tab === 'supported'
                ? 'Upvote open ward tickets to track them here.'
                : 'No resolved complaints yet.'}
          </div>
        ) : (
          list.map((t) => {
            const upvoted = t.upvotedByUserIds.includes(currentUserId);
            return (
              <article
                key={t.id}
                onClick={() => onOpenTicket(t.id)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CategoryIcon categoryId={t.categoryId} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-mono font-semibold">{t.ticketCode}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(t.updatedAt)}</span>
                      </div>
                      <h3 className="truncate text-sm font-semibold text-slate-900">{t.title}</h3>
                    </div>
                  </div>
                  <StatusBadge status={t.status} />
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="text-slate-500">
                    Ward {t.location.wardNumber} · {t.assignedDeptName}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleUpvote(t);
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                      upvoted
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    <ArrowUp className="h-3 w-3" />
                    <span className="tabular-nums">{t.upvoteCount}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
