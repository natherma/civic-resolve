import { SEED_LOCATIONS, SEED_TICKETS } from '../data/seed';
import { getAuthHeaders } from './authService';
import { isSupabaseConfigured, supabase } from './supabase';
import { generateTicketCode, getCategory, getDepartmentName } from '../utils/format';
import type {
  CreateTicketInput,
  TalukNode,
  Ticket,
  TicketStatus,
  UserProfile,
} from '../types/civic';

const TICKETS_KEY = 'civic_resolve_fact_complaints_v4';
const LOCATIONS_KEY = 'civic_resolve_dim_location_v4';

function resolveAssetUrl(url: string): string {
  if (url.startsWith('/images/')) {
    return `${import.meta.env.BASE_URL}${url.slice(1)}`;
  }
  return url;
}

function toDateKey(iso: string): number {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return Number(`${y}${m}${day}`);
}

function statusToKey(status: TicketStatus): string {
  if (status === 'Acknowledged') return 'acknowledged';
  if (status === 'In Progress') return 'in_progress';
  if (status === 'Resolved') return 'resolved';
  return 'submitted';
}

function keyToStatus(key: string): TicketStatus {
  if (key === 'acknowledged') return 'Acknowledged';
  if (key === 'in_progress') return 'In Progress';
  if (key === 'resolved') return 'Resolved';
  return 'Submitted';
}

export function loadTicketsLocal(): Ticket[] {
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    if (!raw) {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(SEED_TICKETS));
      return SEED_TICKETS;
    }
    return JSON.parse(raw) as Ticket[];
  } catch {
    return SEED_TICKETS;
  }
}

export function saveTicketsLocal(tickets: Ticket[]) {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

export function loadLocationsLocal(): TalukNode[] {
  try {
    const raw = localStorage.getItem(LOCATIONS_KEY);
    if (!raw) {
      localStorage.setItem(LOCATIONS_KEY, JSON.stringify(SEED_LOCATIONS));
      return SEED_LOCATIONS;
    }
    return JSON.parse(raw) as TalukNode[];
  } catch {
    return SEED_LOCATIONS;
  }
}

export function saveLocationsLocal(taluks: TalukNode[]) {
  localStorage.setItem(LOCATIONS_KEY, JSON.stringify(taluks));
}

/**
 * Fetches conformed Star Schema facts & dimensions from Supabase when configured,
 * otherwise serves local persisted Star Schema equivalents.
 */
export async function fetchAllData(): Promise<{
  tickets: Ticket[];
  locations: TalukNode[];
}> {
  // Attach Bearer token for auditability / authenticated API calls
  void getAuthHeaders();

  if (isSupabaseConfigured && supabase) {
    const [{ data: factRows }, { data: locRows }] = await Promise.all([
      supabase
        .from('fact_complaints')
        .select(
          `*,
           loc:dim_location(*),
           events:fact_complaint_events(event_key,to_status_key,public_note,actor_role,created_at),
           upvotes:fact_complaint_upvotes(user_key)`,
        )
        .order('created_at', { ascending: false }),
      supabase.from('dim_location').select('*').eq('is_active', true),
    ]);

    if (factRows && locRows && locRows.length > 0) {
      const mappedTickets: Ticket[] = factRows.map((row: Record<string, any>) => ({
        id: row.complaint_key,
        ticketCode: row.ticket_code,
        reporterId: row.reporter_user_key ?? 'anonymous',
        reporterLabel: 'Ward Resident',
        categoryId: row.category_key,
        subIssue: row.sub_issue ?? '',
        title: row.title,
        description: row.description,
        location: {
          talukId: row.loc?.district_id ?? '',
          talukName: row.loc?.district_name ?? '',
          municipalityId: row.loc?.local_body_id ?? '',
          municipalityName: row.loc?.local_body_name ?? '',
          wardId: row.loc?.ward_id ?? '',
          wardNumber: row.loc?.ward_number ?? 0,
          wardLabel: row.loc?.ward_label ?? '',
          areaId: row.loc?.area_id ?? '',
          areaName: row.loc?.area_name ?? '',
          streetId: row.loc?.street_id ?? '',
          streetName: row.loc?.street_name ?? '',
        },
        landmark: row.landmark ?? undefined,
        lat: row.lat ?? 11.0168,
        lng: row.lng ?? 76.9558,
        photoUrls: (row.photo_urls ?? []).map((u: string) => resolveAssetUrl(u)),
        status: keyToStatus(row.status_key),
        assignedDeptId: row.department_key,
        assignedDeptName: getDepartmentName(row.department_key),
        upvoteCount: row.upvote_count ?? 1,
        upvotedByUserIds: (row.upvotes ?? []).map((u: { user_key: string }) => u.user_key),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        resolvedAt: row.resolved_at ?? undefined,
        timeline: (row.events ?? [])
          .sort((a: { created_at: string }, b: { created_at: string }) =>
            a.created_at.localeCompare(b.created_at),
          )
          .map((e: Record<string, any>) => ({
            id: e.event_key,
            status: keyToStatus(e.to_status_key),
            note: e.public_note,
            createdAt: e.created_at,
            actorRole: e.actor_role ?? 'officer',
          })),
      }));

      // Reconstruct nested hierarchy from flattened dim_location rows
      const distMap = new Map<string, TalukNode>();
      for (const r of locRows as Record<string, any>[]) {
        let dist = distMap.get(r.district_id);
        if (!dist) {
          dist = { id: r.district_id, name: r.district_name, municipalities: [] };
          distMap.set(r.district_id, dist);
        }
        let lb = dist.municipalities.find((m) => m.id === r.local_body_id);
        if (!lb) {
          lb = { id: r.local_body_id, name: r.local_body_name, wards: [] };
          dist.municipalities.push(lb);
        }
        let ward = lb.wards.find((w) => w.id === r.ward_id);
        if (!ward) {
          ward = { id: r.ward_id, wardNumber: r.ward_number, label: r.ward_label, areas: [] };
          lb.wards.push(ward);
        }
        let area = ward.areas.find((a) => a.id === r.area_id);
        if (!area) {
          area = { id: r.area_id, name: r.area_name, streets: [] };
          ward.areas.push(area);
        }
        if (!area.streets.some((s) => s.id === r.street_id)) {
          area.streets.push({ id: r.street_id, name: r.street_name });
        }
      }

      return { tickets: mappedTickets, locations: Array.from(distMap.values()) };
    }
  }

  return { tickets: loadTicketsLocal(), locations: loadLocationsLocal() };
}

async function uploadPhotoToSupabase(file: File, userId: string): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('ticket-photos').upload(path, file);
  if (error) return null;
  const { data } = supabase.storage.from('ticket-photos').getPublicUrl(path);
  return data.publicUrl;
}

export async function createTicket(
  input: CreateTicketInput,
  user: UserProfile,
  existingTickets: Ticket[],
): Promise<Ticket> {
  const cat = getCategory(input.categoryId);
  const nowIso = new Date().toISOString();
  const dateKey = toDateKey(nowIso);
  const ticketCode = generateTicketCode(input.location.wardNumber, 143 + existingTickets.length);

  let photoUrls = input.photoDataUrls;
  if (isSupabaseConfigured && supabase && input.photoFiles.length > 0) {
    const uploaded = await Promise.all(
      input.photoFiles.map((f) => uploadPhotoToSupabase(f, user.id)),
    );
    const valid = uploaded.filter((u): u is string => Boolean(u));
    if (valid.length > 0) photoUrls = valid;
  }

  const newTicket: Ticket = {
    id: `tkt-${Date.now()}`,
    ticketCode,
    reporterId: user.id,
    reporterLabel: 'Ward Resident',
    categoryId: input.categoryId,
    subIssue: input.subIssue,
    title: input.title.trim(),
    description: input.description.trim(),
    location: input.location,
    landmark: input.landmark?.trim() || undefined,
    lat: input.lat,
    lng: input.lng,
    photoUrls,
    status: 'Submitted',
    assignedDeptId: cat.defaultDeptId,
    assignedDeptName: cat.defaultDeptName,
    upvoteCount: 1,
    upvotedByUserIds: [user.id],
    createdAt: nowIso,
    updatedAt: nowIso,
    timeline: [
      {
        id: `ev-${Date.now()}`,
        status: 'Submitted',
        note: `Complaint logged and auto-routed to ${cat.defaultDeptName}.`,
        createdAt: nowIso,
        actorRole: 'citizen',
      },
    ],
  };

  if (isSupabaseConfigured && supabase) {
    // Upsert conformed dim_location row first to obtain location_key FK
    const { data: loc } = await supabase
      .from('dim_location')
      .upsert(
        {
          district_id: input.location.talukId,
          district_name: input.location.talukName,
          local_body_id: input.location.municipalityId,
          local_body_name: input.location.municipalityName,
          local_body_type: input.location.municipalityName.toLowerCase().includes('corporation')
            ? 'corporation'
            : input.location.municipalityName.toLowerCase().includes('panchayat')
              ? 'town_panchayat'
              : 'municipality',
          ward_id: input.location.wardId,
          ward_number: input.location.wardNumber,
          ward_label: input.location.wardLabel,
          area_id: input.location.areaId,
          area_name: input.location.areaName,
          street_id: input.location.streetId,
          street_name: input.location.streetName,
        },
        { onConflict: 'district_id,local_body_id,ward_id,area_id,street_id' },
      )
      .select('location_key')
      .single();

    if (loc) {
      const { data: fact } = await supabase
        .from('fact_complaints')
        .insert({
          ticket_code: ticketCode,
          reporter_user_key: user.id,
          location_key: loc.location_key,
          category_key: input.categoryId,
          department_key: cat.defaultDeptId,
          status_key: 'submitted',
          created_date_key: dateKey,
          sub_issue: input.subIssue,
          title: newTicket.title,
          description: newTicket.description,
          landmark: newTicket.landmark ?? null,
          lat: input.lat,
          lng: input.lng,
          photo_urls: photoUrls,
          upvote_count: 1,
        })
        .select('complaint_key')
        .single();

      if (fact) {
        newTicket.id = fact.complaint_key;
        await Promise.all([
          supabase.from('fact_complaint_upvotes').insert({
            complaint_key: fact.complaint_key,
            user_key: user.id,
            date_key: dateKey,
          }),
          supabase.from('fact_complaint_events').insert({
            complaint_key: fact.complaint_key,
            actor_user_key: user.id,
            to_status_key: 'submitted',
            department_key: cat.defaultDeptId,
            event_date_key: dateKey,
            actor_role: 'citizen',
            public_note: `Complaint logged and auto-routed to ${cat.defaultDeptName}.`,
          }),
        ]);
        return newTicket;
      }
    }
  }

  const next = [newTicket, ...existingTickets];
  saveTicketsLocal(next);
  return newTicket;
}

export async function upsertLocationRow(row: {
  districtId: string;
  districtName: string;
  localBodyId: string;
  localBodyName: string;
  wardId: string;
  wardNumber: number;
  wardLabel: string;
  areaId: string;
  areaName: string;
  streetId: string;
  streetName: string;
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  const localBodyType = row.localBodyName.toLowerCase().includes('corporation')
    ? 'corporation'
    : row.localBodyName.toLowerCase().includes('panchayat')
      ? 'town_panchayat'
      : 'municipality';
  await supabase.from('dim_location').upsert(
    {
      district_id: row.districtId,
      district_name: row.districtName,
      local_body_id: row.localBodyId,
      local_body_name: row.localBodyName,
      local_body_type: localBodyType,
      ward_id: row.wardId,
      ward_number: row.wardNumber,
      ward_label: row.wardLabel,
      area_id: row.areaId,
      area_name: row.areaName,
      street_id: row.streetId,
      street_name: row.streetName,
    },
    { onConflict: 'district_id,local_body_id,ward_id,area_id,street_id' },
  );
}

export async function toggleTicketUpvote(
  ticket: Ticket,
  userId: string,
  allTickets: Ticket[],
): Promise<Ticket[]> {
  const already = ticket.upvotedByUserIds.includes(userId);
  if (isSupabaseConfigured && supabase) {
    if (already) {
      await supabase
        .from('fact_complaint_upvotes')
        .delete()
        .eq('complaint_key', ticket.id)
        .eq('user_key', userId);
    } else {
      await supabase.from('fact_complaint_upvotes').insert({
        complaint_key: ticket.id,
        user_key: userId,
        date_key: toDateKey(new Date().toISOString()),
      });
    }
  }

  const updated = allTickets.map((t) => {
    if (t.id !== ticket.id) return t;
    const upvotedByUserIds = already
      ? t.upvotedByUserIds.filter((id) => id !== userId)
      : [...t.upvotedByUserIds, userId];
    return {
      ...t,
      upvotedByUserIds,
      upvoteCount: Math.max(0, t.upvoteCount + (already ? -1 : 1)),
    };
  });
  saveTicketsLocal(updated);
  return updated;
}

export async function updateTicketAsOfficer(
  ticketId: string,
  patch: { status: TicketStatus; assignedDeptId: string; publicNote: string },
  actorId: string,
  allTickets: Ticket[],
): Promise<Ticket[]> {
  const nowIso = new Date().toISOString();
  const dateKey = toDateKey(nowIso);
  const deptName = getDepartmentName(patch.assignedDeptId);
  const note =
    patch.publicNote.trim() || `Status updated to ${patch.status} by ${deptName}.`;
  const existing = allTickets.find((t) => t.id === ticketId);

  if (isSupabaseConfigured && supabase && existing) {
    const isResolved = patch.status === 'Resolved';
    const resHours = isResolved
      ? Number(((Date.now() - new Date(existing.createdAt).getTime()) / 3600_000).toFixed(2))
      : null;
    const slaHours = getCategory(existing.categoryId).slaHours;

    await supabase
      .from('fact_complaints')
      .update({
        status_key: statusToKey(patch.status),
        department_key: patch.assignedDeptId,
        updated_at: nowIso,
        resolved_at: isResolved ? nowIso : null,
        resolved_date_key: isResolved ? dateKey : null,
        resolution_hours: resHours,
        sla_met: resHours !== null ? resHours <= slaHours : null,
      })
      .eq('complaint_key', ticketId);

    await supabase.from('fact_complaint_events').insert({
      complaint_key: ticketId,
      actor_user_key: actorId,
      from_status_key: statusToKey(existing.status),
      to_status_key: statusToKey(patch.status),
      department_key: patch.assignedDeptId,
      event_date_key: dateKey,
      actor_role: 'officer',
      public_note: note,
    });
  }

  const updated = allTickets.map((t) => {
    if (t.id !== ticketId) return t;
    return {
      ...t,
      status: patch.status,
      assignedDeptId: patch.assignedDeptId,
      assignedDeptName: deptName,
      updatedAt: nowIso,
      resolvedAt: patch.status === 'Resolved' ? nowIso : t.resolvedAt,
      timeline: [
        ...t.timeline,
        {
          id: `ev-${Date.now()}`,
          status: patch.status,
          note,
          createdAt: nowIso,
          actorRole: 'officer' as const,
        },
      ],
    };
  });
  saveTicketsLocal(updated);
  return updated;
}
