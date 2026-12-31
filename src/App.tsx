import { useEffect, useState } from 'react';
import {
  ClipboardList,
  Home,
  LogOut,
  PlusCircle,
  Shield,
  User,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { LandingPage } from './components/LandingPage';
import { LocationSetup } from './components/LocationSetup';
import { AdminLogin } from './components/admin/AdminLogin';
import { MyTickets } from './components/citizen/MyTickets';
import { ProfileScreen } from './components/citizen/ProfileScreen';
import { ReportWizard } from './components/citizen/ReportWizard';
import { TicketDetail } from './components/citizen/TicketDetail';
import { WardFeed } from './components/citizen/WardFeed';
import { OfficerDashboard } from './components/officer/OfficerDashboard';
import { Toast } from './components/ui/Toast';
import {
  createGuestPreviewUser,
  hydrateActiveSessions,
  loadAdminSession,
  loadCitizenSession,
  signOutAdmin,
  signOutCitizen,
  updateCitizenProfile,
} from './lib/authService';
import {
  createTicket,
  fetchAllData,
  saveLocationsLocal,
  toggleTicketUpvote,
  updateTicketAsOfficer,
  upsertLocationRow,
} from './lib/civicService';
import type {
  CreateTicketInput,
  SavedLocation,
  TalukNode,
  Ticket,
  TicketStatus,
  UserProfile,
} from './types/civic';

type CitizenTab = 'feed' | 'report' | 'tickets' | 'profile';

const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, '');

function getCurrentRoute(): 'public' | 'admin' {
  const path = window.location.pathname;
  const rel = BASE_PATH && path.startsWith(BASE_PATH) ? path.slice(BASE_PATH.length) : path;
  return rel === '/admin' || rel.startsWith('/admin/') || window.location.hash.startsWith('#/admin')
    ? 'admin'
    : 'public';
}

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(() => getCurrentRoute());
  const [citizen, setCitizen] = useState<UserProfile | null>(
    () => loadCitizenSession()?.user ?? null,
  );
  const [admin, setAdmin] = useState<UserProfile | null>(
    () => loadAdminSession()?.user ?? null,
  );
  const [locations, setLocations] = useState<TalukNode[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<CitizenTab>('feed');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [editingLocation, setEditingLocation] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onPop = () => setRoute(getCurrentRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    Promise.all([hydrateActiveSessions(), fetchAllData()]).then(([sessions, data]) => {
      if (sessions.citizen) setCitizen(sessions.citizen);
      if (sessions.admin) setAdmin(sessions.admin);
      setLocations(data.locations);
      setTickets(data.tickets);
      setLoading(false);
    });
  }, []);

  function navigateTo(next: 'public' | 'admin') {
    const path = `${BASE_PATH}${next === 'admin' ? '/admin' : '/'}`;
    if (window.location.pathname !== path || window.location.hash) {
      window.history.pushState({}, '', path);
    }
    setRoute(next);
  }

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  }

  function requireSignedInCitizen(): boolean {
    if (!citizen || citizen.id === 'guest-preview') {
      setCitizen(null);
      setShowAuth(true);
      notify('Please sign in or create an account to save your action.');
      return false;
    }
    return true;
  }

  async function handleLocationSave(loc: SavedLocation) {
    if (!citizen) return;
    const updated = await updateCitizenProfile(citizen, { location: loc });
    setCitizen(updated);
    setEditingLocation(false);
    setTab('feed');
    notify(`Ward set to ${loc.wardLabel}`);
  }

  async function handleCreateTicket(input: CreateTicketInput) {
    if (!requireSignedInCitizen() || !citizen) return;
    const created = await createTicket(input, citizen, tickets);
    setTickets((prev) => [created, ...prev]);
    setSelectedTicketId(created.id);
    setTab('tickets');
    notify(`Ticket ${created.ticketCode} submitted!`);
  }

  async function handleToggleUpvote(ticket: Ticket) {
    if (!requireSignedInCitizen() || !citizen) return;
    const already = ticket.upvotedByUserIds.includes(citizen.id);
    const updated = await toggleTicketUpvote(ticket, citizen.id, tickets);
    setTickets(updated);
    notify(
      already
        ? `Removed support from ${ticket.ticketCode}`
        : `Added your support to ${ticket.ticketCode}`,
    );
  }

  async function handleSupportExisting(ticket: Ticket) {
    if (!requireSignedInCitizen() || !citizen) return;
    if (!ticket.upvotedByUserIds.includes(citizen.id)) {
      const updated = await toggleTicketUpvote(ticket, citizen.id, tickets);
      setTickets(updated);
    }
    setSelectedTicketId(ticket.id);
    setTab('feed');
    notify(`Supported existing ticket ${ticket.ticketCode}`);
  }

  async function handleAdminUpdate(
    ticketId: string,
    patch: { status: TicketStatus; assignedDeptId: string; publicNote: string },
  ) {
    if (!admin) return;
    const updated = await updateTicketAsOfficer(ticketId, patch, admin.id, tickets);
    setTickets(updated);
    notify(`Status updated to ${patch.status}`);
  }

  async function handleLocationsChange(next: TalukNode[]) {
    setLocations(next);
    saveLocationsLocal(next);
    // Sync newly added streets/wards to Supabase dim_location best-effort
    const lastSync: Promise<void>[] = [];
    for (const d of next) {
      for (const m of d.municipalities) {
        for (const w of m.wards) {
          for (const a of w.areas) {
            for (const s of a.streets) {
              if (s.id.startsWith('s-') || w.id.startsWith('w-')) {
                lastSync.push(
                  upsertLocationRow({
                    districtId: d.id,
                    districtName: d.name,
                    localBodyId: m.id,
                    localBodyName: m.name,
                    wardId: w.id,
                    wardNumber: w.wardNumber,
                    wardLabel: w.label,
                    areaId: a.id,
                    areaName: a.name,
                    streetId: s.id,
                    streetName: s.name,
                  }),
                );
              }
            }
          }
        }
      }
    }
    await Promise.allSettled(lastSync);
    notify('Municipal location hierarchy updated');
  }

  async function handleUpdateContact(
    patch: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'email'>>,
  ) {
    if (!requireSignedInCitizen() || !citizen) return;
    const updated = await updateCitizenProfile(citizen, patch);
    setCitizen(updated);
    notify('Contact details saved');
  }

  function handleExploreDemo() {
    const cbe = locations.find((d) => d.id === 'dist-coimbatore') ?? locations[0];
    const ccmc = cbe?.municipalities[0];
    const ward = ccmc?.wards[0];
    const area = ward?.areas[0];
    const street = area?.streets[0];
    const demoLocation: SavedLocation | null =
      cbe && ccmc && ward && area && street
        ? {
            talukId: cbe.id,
            talukName: cbe.name,
            municipalityId: ccmc.id,
            municipalityName: ccmc.name,
            wardId: ward.id,
            wardNumber: ward.wardNumber,
            wardLabel: ward.label,
            areaId: area.id,
            areaName: area.name,
            streetId: street.id,
            streetName: street.name,
          }
        : null;
    setCitizen(createGuestPreviewUser(demoLocation));
    setTab('feed');
    notify('Previewing Ward 48 — sign in anytime to submit or upvote');
  }

  async function handleCitizenSignOut() {
    if (citizen?.id !== 'guest-preview') {
      await signOutCitizen();
    }
    setCitizen(null);
    setShowAuth(false);
    setTab('feed');
    setSelectedTicketId(null);
  }

  async function handleAdminSignOut() {
    await signOutAdmin();
    setAdmin(null);
    notify('Signed out of Admin Portal');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading CivicResolve…
      </div>
    );
  }

  // ==================== SEPARATE ADMIN ROUTE (/admin) ====================
  if (route === 'admin') {
    if (!admin) {
      return (
        <>
          <AdminLogin
            onAuthenticated={(session) => {
              setAdmin(session.user);
              notify('Signed in to Admin Portal');
            }}
            onGoPublic={() => navigateTo('public')}
          />
          <Toast message={toast} onClose={() => setToast(null)} />
        </>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50">
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900 text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <div className="leading-tight">
                <div className="text-sm font-bold">CivicResolve Admin</div>
                <div className="text-[11px] text-slate-400">{admin.email}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('public')}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
              >
                View Public App
              </button>
              <button
                onClick={handleAdminSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <OfficerDashboard
          tickets={tickets}
          locations={locations}
          onUpdateTicket={handleAdminUpdate}
          onLocationsChange={handleLocationsChange}
        />
        <Toast message={toast} onClose={() => setToast(null)} />
      </div>
    );
  }

  // ==================== PUBLIC CITIZEN ROUTE (/) ====================
  if (!citizen) {
    if (!showAuth) {
      return (
        <>
          <LandingPage
            tickets={tickets}
            onGetStarted={() => setShowAuth(true)}
            onExploreDemo={handleExploreDemo}
          />
          <Toast message={toast} onClose={() => setToast(null)} />
        </>
      );
    }
    return (
      <>
        <AuthScreen
          onBack={() => setShowAuth(false)}
          onAuthenticated={(session) => {
            setCitizen(session.user);
            setShowAuth(false);
            notify('Signed in successfully');
          }}
        />
        <Toast message={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  if (!citizen.location || editingLocation) {
    return (
      <div className="min-h-screen bg-slate-50">
        <header className="border-b border-slate-200 bg-white px-4 py-3">
          <div className="mx-auto flex max-w-lg items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-sm font-extrabold text-white">
              C
            </div>
            <span className="text-sm font-bold text-slate-900">CivicResolve</span>
          </div>
        </header>
        <LocationSetup
          locations={locations}
          initialLocation={citizen.location}
          onSave={handleLocationSave}
          onCancel={citizen.location ? () => setEditingLocation(false) : undefined}
        />
        <Toast message={toast} onClose={() => setToast(null)} />
      </div>
    );
  }

  const selectedTicket = selectedTicketId
    ? tickets.find((t) => t.id === selectedTicketId) ?? null
    : null;
  const isGuest = citizen.id === 'guest-preview';

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <button
            onClick={() => {
              setSelectedTicketId(null);
              setTab('feed');
            }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-700 text-sm font-extrabold text-white shadow-xs">
              C
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900">CivicResolve</div>
              <div className="hidden text-[11px] text-slate-500 sm:block">
                {citizen.location.wardLabel}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {isGuest && (
              <button
                onClick={() => {
                  setCitizen(null);
                  setShowAuth(true);
                }}
                className="rounded-xl bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Sign In
              </button>
            )}
            <button
              onClick={() => setEditingLocation(true)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
            >
              Ward {citizen.location.wardNumber} · Change
            </button>
          </div>
        </div>
      </header>

      <main>
        {selectedTicket ? (
          <TicketDetail
            ticket={selectedTicket}
            currentUserId={citizen.id}
            onBack={() => setSelectedTicketId(null)}
            onToggleUpvote={handleToggleUpvote}
          />
        ) : tab === 'feed' ? (
          <WardFeed
            location={citizen.location}
            tickets={tickets}
            currentUserId={citizen.id}
            onChangeLocation={() => setEditingLocation(true)}
            onNewReport={() => (isGuest ? requireSignedInCitizen() : setTab('report'))}
            onOpenTicket={(id) => setSelectedTicketId(id)}
            onToggleUpvote={handleToggleUpvote}
          />
        ) : tab === 'report' ? (
          <ReportWizard
            location={citizen.location}
            tickets={tickets}
            onSubmit={handleCreateTicket}
            onSupportExisting={handleSupportExisting}
            onChangeLocation={() => setEditingLocation(true)}
            onCancel={() => setTab('feed')}
          />
        ) : tab === 'tickets' ? (
          <MyTickets
            tickets={tickets}
            currentUserId={citizen.id}
            onOpenTicket={(id) => setSelectedTicketId(id)}
            onToggleUpvote={handleToggleUpvote}
          />
        ) : (
          <ProfileScreen
            user={citizen}
            stats={{
              filed: tickets.filter((t) => t.reporterId === citizen.id).length,
              supported: tickets.filter((t) => t.upvotedByUserIds.includes(citizen.id)).length,
              resolved: tickets.filter(
                (t) => t.reporterId === citizen.id && t.status === 'Resolved',
              ).length,
            }}
            onUpdateContact={handleUpdateContact}
            onEditLocation={() => setEditingLocation(true)}
            onSignOut={handleCitizenSignOut}
            onNotify={notify}
          />
        )}
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-1.5">
          {(
            [
              { id: 'feed', label: 'Ward', icon: Home },
              { id: 'report', label: 'Report', icon: PlusCircle },
              { id: 'tickets', label: 'Tickets', icon: ClipboardList },
              { id: 'profile', label: 'Profile', icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id && !selectedTicketId;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'report' && isGuest) {
                    requireSignedInCitizen();
                    return;
                  }
                  setSelectedTicketId(null);
                  setTab(item.id);
                }}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active ? 'bg-blue-50 text-blue-800' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
