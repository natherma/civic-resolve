import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  ThumbsUp,
} from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { TAMIL_NADU_LOCATIONS, TN_CORPORATIONS, TN_STATS } from '../data/tamilNaduGeo';
import type { Ticket } from '../types/civic';
import { CategoryIcon } from './ui/CategoryIcon';
import { StatusBadge } from './ui/StatusBadge';

interface LandingPageProps {
  tickets: Ticket[];
  onGetStarted: () => void;
  onExploreDemo: () => void;
}

export function LandingPage({ tickets, onGetStarted, onExploreDemo }: LandingPageProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'districts' | 'corporations'>('corporations');

  const openCount = tickets.filter((t) => t.status !== 'Resolved').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  const filteredDistricts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TAMIL_NADU_LOCATIONS.filter(
      (d) =>
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.municipalities.some((m) => m.name.toLowerCase().includes(q)),
    );
  }, [query]);

  const filteredCorps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TN_CORPORATIONS.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.district.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky Public Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-base font-extrabold text-white shadow-sm">
              C
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900">CivicResolve</div>
              <div className="text-[11px] font-medium text-blue-700">Tamil Nadu Civic Portal</div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-600 md:flex">
            <a href="#coverage" className="transition hover:text-blue-700">
              TN Coverage
            </a>
            <a href="#how-it-works" className="transition hover:text-blue-700">
              How It Works
            </a>
            <a href="#categories" className="transition hover:text-blue-700">
              Issue Types
            </a>
            <a href="#privacy" className="transition hover:text-blue-700">
              Privacy
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={onGetStarted}
              className="hidden rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
            >
              Sign In
            </button>
            <button
              onClick={onGetStarted}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              Report Issue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Real City Photography */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 text-white">
        <img
          src={`${import.meta.env.BASE_URL}images/hero-civic-tn.jpg`}
          alt="Clean modern sunlit avenue in Tamil Nadu"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28 mix-blend-luminosity"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-blue-950/90 via-blue-900/75 to-blue-900/45" />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-20 pt-14 lg:grid-cols-12 lg:pb-24 lg:pt-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/40 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5" />
              All 38 Tamil Nadu Districts · 25 Municipal Corporations
            </div>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Every street in Tamil Nadu deserves a fast, visible fix.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-blue-100">
              Report potholes, garbage, streetlight outages, water leaks, and public nuisance issues
              straight to your local body — see open tickets in your ward, rally with upvotes, and
              track official action live.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onGetStarted}
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-blue-900 shadow-lg transition hover:bg-blue-50 active:scale-[0.98]"
              >
                Report an Issue
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={onExploreDemo}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/35 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                Preview Live Ward Feed
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs font-medium text-blue-100/90">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-300" />
                Protected Citizen Sessions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-blue-300" />
                Anonymous on Public Feed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-blue-300" />
                24–96h Dept SLA Tracking
              </span>
            </div>
          </div>

          {/* Live Ward Transparency Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/20 bg-white p-5 text-slate-900 shadow-2xl shadow-blue-950/35">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    Live Ward Snapshot
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Coimbatore · Chennai · Madurai
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 ring-1 ring-blue-100">
                  {openCount} Open · {resolvedCount} Fixed
                </span>
              </div>

              <div className="space-y-2.5">
                {tickets.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 transition hover:border-blue-300"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CategoryIcon categoryId={t.categoryId} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-900">
                            {t.title}
                          </div>
                          <div className="truncate text-[11px] text-slate-500">
                            {t.location.talukName} · Ward {t.location.wardNumber} ·{' '}
                            {t.location.streetName}
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={t.status} />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-mono font-medium">{t.ticketCode}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                        <ThumbsUp className="h-3 w-3" />
                        {t.upvoteCount} affected
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={onExploreDemo}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-700 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-800"
              >
                Open Interactive Ward Feed
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Public Tamil Nadu Stats Strip */}
      <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-4">
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 md:grid-cols-4">
          <StatItem value={`${TN_STATS.districts}`} label="Revenue Districts" />
          <StatItem value={`${TN_STATS.corporations}`} label="Municipal Corporations" />
          <StatItem value={`${TN_STATS.municipalitiesIncluded}+`} label="Municipalities Mapped" />
          <StatItem value={`${CATEGORIES.length}`} label="Civic Issue Categories" />
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 max-w-xl">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
            How It Works
          </div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            From street issue to tracked resolution in 3 steps
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: '01',
              icon: Camera,
              title: 'Select Ward, Photo & GPS',
              desc: 'Pick your Tamil Nadu District → Corporation/Municipality → Ward → Street, snap up to 3 photos, and attach live GPS coordinates.',
            },
            {
              step: '02',
              icon: ThumbsUp,
              title: 'Prevent Duplicates with Upvotes',
              desc: 'Before filing, we surface similar open tickets in the same ward so residents rally behind one ticket instead of flooding queues.',
            },
            {
              step: '03',
              icon: CheckCircle2,
              title: 'Track Official Updates Live',
              desc: 'Every ticket progresses visibly: Submitted → Acknowledged → In Progress → Resolved, with public notes from the assigned department.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-200"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-400">{item.step}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Tamil Nadu Administrative Directory */}
      <section id="coverage" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Real Public Geography Data
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Explore Tamil Nadu Districts & Municipal Corporations
              </h2>
              <p className="mt-1.5 text-xs text-slate-600">
                Sourced from official Tamil Nadu directories (tn.gov.in, ccmc.gov.in,
                chennaicorporation.gov.in, NIC district portals) including all 25 Corporations and
                38 Districts.
              </p>
            </div>

            <div className="flex gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-semibold">
              <button
                onClick={() => setTab('corporations')}
                className={`rounded-lg px-3.5 py-2 transition ${
                  tab === 'corporations'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                25 Corporations
              </button>
              <button
                onClick={() => setTab('districts')}
                className={`rounded-lg px-3.5 py-2 transition ${
                  tab === 'districts'
                    ? 'bg-white text-blue-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                38 Districts
              </button>
            </div>
          </div>

          <div className="relative mb-5 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tab === 'corporations'
                  ? 'Search corporation (e.g. Chennai, Coimbatore, Karaikudi)…'
                  : 'Search district or municipality (e.g. Pollachi, Madurai)…'
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          {tab === 'corporations' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCorps.map((corp) => (
                <div
                  key={corp.name}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Building2 className="h-4 w-4 shrink-0 text-blue-700" />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-900">{corp.name}</div>
                      <div className="text-[11px] text-slate-500">{corp.district} District</div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">
                    {corp.established}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDistricts.map((dist) => (
                <div
                  key={dist.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{dist.name}</span>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                      {dist.municipalities.length} urban bodies
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                    {dist.municipalities.map((m) => m.name.replace(/\s*\(.*\)/, '')).join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Complaint Categories */}
      <section id="categories" className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 max-w-xl">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
            All Civic Issues
          </div>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Auto-routed to the right municipal department
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300"
            >
              <div className="flex items-center gap-3">
                <CategoryIcon categoryId={c.id} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-slate-900">{c.shortName}</div>
                  <div className="text-[11px] font-medium text-blue-700">SLA {c.slaHours}h</div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-600">{c.subIssues.join(' · ')}</p>
              <div className="mt-2.5 border-t border-slate-100 pt-2 text-[11px] font-medium text-slate-500">
                → {c.defaultDeptName}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Community Photo Split Banner */}
      <section id="privacy" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-blue-800 bg-blue-900 text-white shadow-xl shadow-blue-950/15 lg:grid-cols-12">
          <div className="flex flex-col justify-center space-y-4 p-8 lg:col-span-7 lg:p-10">
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-800 px-3 py-1 text-xs font-semibold text-blue-100">
              <Lock className="h-3.5 w-3.5" />
              Citizen Privacy &amp; Accountability
            </div>
            <h2 className="text-2xl font-bold leading-snug tracking-tight sm:text-3xl">
              Speak up for your ward without exposing your personal info.
            </h2>
            <p className="text-sm leading-relaxed text-blue-100/90">
              Backed by a structured Fact &amp; Dimension civic data model, every ticket routes
              accurately while your mobile number and email remain strictly private in{' '}
              <code className="font-mono text-xs text-white">dim_user</code>.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={onGetStarted}
                className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50"
              >
                Get Started Free
              </button>
              <button
                onClick={onExploreDemo}
                className="rounded-2xl border border-blue-400/60 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Explore Demo
              </button>
            </div>
          </div>
          <div className="relative min-h-[240px] lg:col-span-5">
            <img
              src={`${import.meta.env.BASE_URL}images/civic-action.jpg`}
              alt="Citizen and municipal field engineer reviewing a clean neighborhood street"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-700 text-xs font-extrabold text-white">
              C
            </div>
            <span className="font-semibold text-slate-700">CivicResolve</span>
            <span>· Tamil Nadu Civic Complaint &amp; Ward Tracker</span>
          </div>
          <p>
            Public administrative data sourced from tn.gov.in, ccmc.gov.in,
            chennaicorporation.gov.in &amp; NIC district portals.
          </p>
        </div>
      </footer>
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-2 py-1 text-center">
      <div className="tabular-nums text-2xl font-extrabold text-blue-800">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-slate-600">{label}</div>
    </div>
  );
}
