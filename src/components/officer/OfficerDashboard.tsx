import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Database,
  ExternalLink,
  ListChecks,
  MapPin,
  Search,
} from 'lucide-react';
import { CATEGORIES, DEPARTMENTS } from '../../data/seed';
import type { TalukNode, Ticket, TicketStatus } from '../../types/civic';
import {
  formatCoords,
  formatRelativeTime,
  formatTimestamp,
  openMapsUrl,
  TICKET_STATUSES,
} from '../../utils/format';
import { CategoryIcon } from '../ui/CategoryIcon';
import { StatusBadge } from '../ui/StatusBadge';
import { MasterDataTab } from './MasterDataTab';

interface OfficerDashboardProps {
  tickets: Ticket[];
  locations: TalukNode[];
  onUpdateTicket: (
    ticketId: string,
    patch: { status: TicketStatus; assignedDeptId: string; publicNote: string },
  ) => Promise<void>;
  onLocationsChange: (next: TalukNode[]) => void;
}

export function OfficerDashboard({
  tickets,
  locations,
  onUpdateTicket,
  onLocationsChange,
}: OfficerDashboardProps) {
  const [section, setSection] = useState<'queue' | 'master'>('queue');
  const [wardFilter, setWardFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(tickets[0]?.id ?? '');

  // Action panel form state synced on selection change
  const selectedTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null,
    [tickets, selectedId],
  );
  const [draftDept, setDraftDept] = useState<string>('');
  const [draftStatus, setDraftStatus] = useState<TicketStatus>('Submitted');
  const [publicNote, setPublicNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (selectedTicket) {
      setDraftDept(selectedTicket.assignedDeptId);
      setDraftStatus(selectedTicket.status);
      setPublicNote('');
    }
  }, [selectedTicket?.id]);

  const allWards = useMemo(() => {
    const out: { id: string; label: string }[] = [];
    locations.forEach((t) =>
      t.municipalities.forEach((m) =>
        m.wards.forEach((w) => out.push({ id: w.id, label: `${w.label} (${m.name})` })),
      ),
    );
    return out;
  }, [locations]);

  const kpis = useMemo(
    () => ({
      open: tickets.filter((t) => t.status !== 'Resolved').length,
      inProgress: tickets.filter((t) => t.status === 'In Progress').length,
      highImpact: tickets.filter((t) => t.upvoteCount >= 15 && t.status !== 'Resolved').length,
      resolved: tickets.filter((t) => t.status === 'Resolved').length,
    }),
    [tickets],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets
      .filter((t) => wardFilter === 'all' || t.location.wardId === wardFilter)
      .filter((t) => catFilter === 'all' || t.categoryId === catFilter)
      .filter((t) => statusFilter === 'all' || t.status === statusFilter)
      .filter(
        (t) =>
          !q ||
          t.ticketCode.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          t.location.streetName.toLowerCase().includes(q) ||
          t.location.areaName.toLowerCase().includes(q),
      )
      .sort((a, b) => b.upvoteCount - a.upvoteCount);
  }, [tickets, wardFilter, catFilter, statusFilter, search]);

  function selectTicket(t: Ticket) {
    setSelectedId(t.id);
  }

  const effectiveDept = draftDept || selectedTicket?.assignedDeptId || 'general';
  const effectiveStatus = draftStatus;

  async function handleSaveAction(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTicket) return;
    setSaving(true);
    try {
      await onUpdateTicket(selectedTicket.id, {
        status: effectiveStatus,
        assignedDeptId: effectiveDept,
        publicNote,
      });
      setPublicNote('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-12 pt-5">
      {/* Header & Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Municipal Officer Dashboard</h1>
          <p className="text-xs text-slate-500">
            Triage ward tickets, assign departments, and publish status notes directly to citizens.
          </p>
        </div>

        <div className="flex gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs font-semibold">
          <button
            onClick={() => setSection('queue')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
              section === 'queue' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            Triage Queue
          </button>
          <button
            onClick={() => setSection('master')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 transition ${
              section === 'master' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Database className="h-4 w-4" />
            Master Data
          </button>
        </div>
      </div>

      {section === 'master' ? (
        <MasterDataTab locations={locations} onLocationsChange={onLocationsChange} />
      ) : (
        <>
          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <KpiCard label="Open Tickets" value={kpis.open} tone="text-slate-900" />
            <KpiCard label="In Progress" value={kpis.inProgress} tone="text-amber-700" />
            <KpiCard label="High Impact (15+)" value={kpis.highImpact} tone="text-rose-700" />
            <KpiCard label="Resolved" value={kpis.resolved} tone="text-emerald-700" />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Ticket ID, street, or issue…"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
            <select
              value={wardFilter}
              onChange={(e) => setWardFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
            >
              <option value="all">All Wards</option>
              {allWards.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}
                </option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.shortName}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses</option>
              {TICKET_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Master-Detail Triage Area */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
            {/* Queue List */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <h2 className="text-sm font-bold text-slate-900">Priority Ticket Queue</h2>
                <span className="text-xs text-slate-500">
                  {filtered.length} ticket{filtered.length === 1 ? '' : 's'} · sorted by citizens affected
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <div className="px-6 py-10 text-center text-xs text-slate-500">
                    No tickets match the selected filters.
                  </div>
                ) : (
                  filtered.map((t) => {
                    const active = selectedTicket?.id === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTicket(t)}
                        className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition ${
                          active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <CategoryIcon categoryId={t.categoryId} size="sm" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-mono font-semibold text-slate-700">
                                {t.ticketCode}
                              </span>
                              <span>·</span>
                              <span>
                                Ward {t.location.wardNumber}, {t.location.streetName}
                              </span>
                              <span>·</span>
                              <span>{formatRelativeTime(t.createdAt)}</span>
                            </div>
                            <div className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                              {t.title}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500">{t.assignedDeptName}</div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <StatusBadge status={t.status} />
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
                            <ArrowUp className="h-3 w-3 text-blue-700" />
                            {t.upvoteCount}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Action Panel */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 lg:sticky lg:top-20">
              {!selectedTicket ? (
                <p className="text-xs text-slate-500">Select a ticket to inspect and update.</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {selectedTicket.ticketCode}
                    </span>
                    <StatusBadge status={selectedTicket.status} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">{selectedTicket.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {selectedTicket.description}
                    </p>
                  </div>

                  {selectedTicket.photoUrls.length > 0 && (
                    <div className="flex gap-2 overflow-x-auto">
                      {selectedTicket.photoUrls.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`Evidence ${idx + 1}`}
                          className="h-24 w-32 shrink-0 rounded-xl border border-slate-200 object-cover"
                        />
                      ))}
                    </div>
                  )}

                  <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                    <div>
                      <span className="text-slate-500">Location: </span>
                      <span className="font-medium text-slate-900">
                        {selectedTicket.location.streetName}, {selectedTicket.location.areaName},{' '}
                        {selectedTicket.location.wardLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-blue-700" />
                        GPS
                      </span>
                      <a
                        href={openMapsUrl(selectedTicket.lat, selectedTicket.lng)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-medium text-blue-700 hover:underline"
                      >
                        {formatCoords(selectedTicket.lat, selectedTicket.lng)}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <div>
                      <span className="text-slate-500">Affected Citizens: </span>
                      <strong className="text-slate-900">{selectedTicket.upvoteCount}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Last Updated: </span>
                      <span className="text-slate-700">
                        {formatTimestamp(selectedTicket.updatedAt)}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleSaveAction} className="space-y-3 border-t border-slate-100 pt-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Assign Department
                      </label>
                      <select
                        value={effectiveDept}
                        onChange={(e) => setDraftDept(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Update Ticket Status
                      </label>
                      <select
                        value={effectiveStatus}
                        onChange={(e) => setDraftStatus(e.target.value as TicketStatus)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600"
                      >
                        {TICKET_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Public Update Note (shown to citizens)
                      </label>
                      <textarea
                        rows={2}
                        value={publicNote}
                        onChange={(e) => setPublicNote(e.target.value)}
                        placeholder="e.g. Road crew scheduled tomorrow at 8 AM…"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-600"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full rounded-xl bg-blue-700 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:opacity-60"
                    >
                      {saving ? 'Updating…' : 'Save & Publish Update'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function KpiCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`mt-1 tabular-nums text-2xl font-bold ${tone}`}>{value}</div>
    </div>
  );
}
