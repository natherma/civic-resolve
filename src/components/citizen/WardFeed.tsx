import { useMemo, useState } from 'react';
import { ArrowUp, Camera, ChevronDown, MapPin, Plus } from 'lucide-react';
import { CATEGORIES } from '../../data/seed';
import type { CategoryId, SavedLocation, Ticket } from '../../types/civic';
import { formatRelativeTime } from '../../utils/format';
import { CategoryIcon } from '../ui/CategoryIcon';
import { StatusBadge } from '../ui/StatusBadge';

interface WardFeedProps {
  location: SavedLocation;
  tickets: Ticket[];
  currentUserId: string;
  onChangeLocation: () => void;
  onNewReport: () => void;
  onOpenTicket: (ticketId: string) => void;
  onToggleUpvote: (ticket: Ticket) => void;
}

export function WardFeed({
  location,
  tickets,
  currentUserId,
  onChangeLocation,
  onNewReport,
  onOpenTicket,
  onToggleUpvote,
}: WardFeedProps) {
  const [selectedCat, setSelectedCat] = useState<'all' | CategoryId>('all');
  const [sortBy, setSortBy] = useState<'upvotes' | 'newest'>('upvotes');

  const wardTickets = useMemo(
    () => tickets.filter((t) => t.location.wardId === location.wardId),
    [tickets, location.wardId],
  );

  const stats = useMemo(
    () => ({
      open: wardTickets.filter((t) => t.status !== 'Resolved').length,
      inProgress: wardTickets.filter((t) => t.status === 'In Progress').length,
      resolved: wardTickets.filter((t) => t.status === 'Resolved').length,
    }),
    [wardTickets],
  );

  const visible = useMemo(() => {
    const filtered =
      selectedCat === 'all'
        ? wardTickets
        : wardTickets.filter((t) => t.categoryId === selectedCat);
    return [...filtered].sort((a, b) =>
      sortBy === 'upvotes'
        ? b.upvoteCount - a.upvoteCount
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [wardTickets, selectedCat, sortBy]);

  return (
    <div className="mx-auto w-full max-w-3xl pb-24">
      {/* Ward Header Card */}
      <div className="border-b border-slate-200 bg-white px-4 pb-4 pt-4">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={onChangeLocation}
            className="group min-w-0 text-left"
            title="Switch Ward or Street"
          >
            <div className="flex items-center gap-1 text-base font-bold text-slate-900 group-hover:text-blue-700">
              <span className="truncate">{location.wardLabel}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            </div>
            <p className="truncate text-xs text-slate-500">
              {location.areaName} · {location.municipalityName}
            </p>
          </button>

          <button
            onClick={onNewReport}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Report
          </button>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
            <div className="tabular-nums text-lg font-bold text-slate-900">{stats.open}</div>
            <div className="text-xs text-slate-500">Open</div>
          </div>
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 px-3 py-2.5 text-center">
            <div className="tabular-nums text-lg font-bold text-amber-800">{stats.inProgress}</div>
            <div className="text-xs text-amber-700">In Progress</div>
          </div>
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2.5 text-center">
            <div className="tabular-nums text-lg font-bold text-emerald-800">{stats.resolved}</div>
            <div className="text-xs text-emerald-700">Resolved</div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-0.5">
          <button
            onClick={() => setSelectedCat('all')}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              selectedCat === 'all'
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            All Issues
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCat(c.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                selectedCat === c.id
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {c.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Feed List */}
      <div className="space-y-3 px-4 pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-500">
            {visible.length} ticket{visible.length === 1 ? '' : 's'} in Ward {location.wardNumber}
          </span>
          <button
            onClick={() => setSortBy((s) => (s === 'upvotes' ? 'newest' : 'upvotes'))}
            className="font-semibold text-blue-700 hover:underline"
          >
            Sort: {sortBy === 'upvotes' ? 'Most Affected' : 'Newest'}
          </button>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">No complaints in this category yet</p>
            <p className="mt-1 text-xs text-slate-500">
              See an issue on your street? Be the first to report it for Ward {location.wardNumber}.
            </p>
            <button
              onClick={onNewReport}
              className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              + Raise Complaint
            </button>
          </div>
        ) : (
          visible.map((ticket) => {
            const upvoted = ticket.upvotedByUserIds.includes(currentUserId);
            return (
              <article
                key={ticket.id}
                onClick={() => onOpenTicket(ticket.id)}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CategoryIcon categoryId={ticket.categoryId} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-mono font-medium">{ticket.ticketCode}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(ticket.createdAt)}</span>
                      </div>
                      <div className="truncate text-xs font-medium text-slate-700">
                        {ticket.location.streetName}, {ticket.location.areaName}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>

                <div className="mt-3">
                  <h3 className="text-[15px] font-semibold leading-snug text-slate-900">
                    {ticket.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {ticket.description}
                  </p>
                </div>

                {ticket.photoUrls.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {ticket.photoUrls.slice(0, 3).map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt={`Evidence ${idx + 1}`}
                        className="h-20 w-28 shrink-0 rounded-xl border border-slate-200 object-cover"
                      />
                    ))}
                  </div>
                )}

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span>{ticket.assignedDeptName}</span>
                    {ticket.photoUrls.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Camera className="h-3.5 w-3.5" />
                        {ticket.photoUrls.length}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      GPS
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleUpvote(ticket);
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                      upvoted
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{ticket.upvoteCount}</span>
                    <span>{upvoted ? 'Affected' : "I'm affected"}</span>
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
