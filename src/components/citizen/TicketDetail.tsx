import { ArrowLeft, ArrowUp, Check, ExternalLink, MapPin } from 'lucide-react';
import type { Ticket } from '../../types/civic';
import {
  formatCoords,
  formatTimestamp,
  getCategory,
  openMapsUrl,
  TICKET_STATUSES,
} from '../../utils/format';
import { CategoryIcon } from '../ui/CategoryIcon';
import { StatusBadge } from '../ui/StatusBadge';

interface TicketDetailProps {
  ticket: Ticket;
  currentUserId: string;
  onBack: () => void;
  onToggleUpvote: (ticket: Ticket) => void;
}

export function TicketDetail({
  ticket,
  currentUserId,
  onBack,
  onToggleUpvote,
}: TicketDetailProps) {
  const cat = getCategory(ticket.categoryId);
  const upvoted = ticket.upvotedByUserIds.includes(currentUserId);
  const currentStepIdx = TICKET_STATUSES.indexOf(ticket.status);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-24 pt-4">
      <button
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="space-y-4">
        {/* Main Ticket Summary */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <CategoryIcon categoryId={ticket.categoryId} size="lg" />
              <div>
                <div className="font-mono text-xs font-semibold text-slate-500">
                  {ticket.ticketCode}
                </div>
                <div className="text-xs font-medium text-blue-700">
                  {cat.name} · {ticket.subIssue}
                </div>
              </div>
            </div>
            <StatusBadge status={ticket.status} />
          </div>

          <h1 className="mt-4 text-lg font-bold leading-snug text-slate-900">{ticket.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{ticket.description}</p>

          {ticket.photoUrls.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ticket.photoUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Ticket evidence ${idx + 1}`}
                  className="h-32 w-full rounded-2xl border border-slate-200 object-cover"
                />
              ))}
            </div>
          )}

          {/* Impact Upvote Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="text-xs text-slate-500">
              Reported by <strong className="text-slate-700">{ticket.reporterLabel}</strong> ·{' '}
              {formatTimestamp(ticket.createdAt)}
            </div>
            <button
              type="button"
              onClick={() => onToggleUpvote(ticket)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                upvoted
                  ? 'border-blue-600 bg-blue-50 text-blue-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ArrowUp className="h-4 w-4" />
              <span className="tabular-nums">{ticket.upvoteCount}</span>
              <span>{upvoted ? 'Marked Affected' : "I'm affected too"}</span>
            </button>
          </div>
        </div>

        {/* Location Details */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
            Location & Routing
          </h2>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">District</dt>
              <dd className="font-medium text-slate-900">{ticket.location.talukName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Municipality</dt>
              <dd className="font-medium text-slate-900">{ticket.location.municipalityName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Ward / Area</dt>
              <dd className="text-right font-medium text-slate-900">
                {ticket.location.wardLabel} · {ticket.location.areaName}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Street</dt>
              <dd className="font-medium text-slate-900">{ticket.location.streetName}</dd>
            </div>
            {ticket.landmark && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500">Landmark</dt>
                <dd className="font-medium text-slate-900">{ticket.landmark}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Assigned Dept</dt>
              <dd className="font-semibold text-blue-800">{ticket.assignedDeptName}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5">
              <dt className="flex items-center gap-1 text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-blue-700" />
                GPS Pin
              </dt>
              <dd>
                <a
                  href={openMapsUrl(ticket.lat, ticket.lng)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-medium text-blue-700 hover:underline"
                >
                  {formatCoords(ticket.lat, ticket.lng)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </dd>
            </div>
          </dl>
        </div>

        {/* Status Timeline */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
            Status Timeline
          </h2>
          <div className="space-y-4">
            {TICKET_STATUSES.map((status, idx) => {
              const done = idx <= currentStepIdx;
              const eventsForStatus = ticket.timeline.filter((e) => e.status === status);
              const latest = eventsForStatus[eventsForStatus.length - 1];
              return (
                <div key={status} className="flex gap-3.5">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        done
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white text-slate-300'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </div>
                    {idx < TICKET_STATUSES.length - 1 && (
                      <div
                        className={`mt-1 w-0.5 flex-1 ${
                          idx < currentStepIdx ? 'bg-blue-600' : 'bg-slate-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pb-2">
                    <div
                      className={`text-sm font-semibold ${
                        done ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {status}
                    </div>
                    {latest ? (
                      <>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                          {latest.note}
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-slate-400">
                          {formatTimestamp(latest.createdAt)}
                        </p>
                      </>
                    ) : (
                      <p className="mt-0.5 text-xs text-slate-400">Pending municipal action</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
