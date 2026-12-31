import { isSupabaseConfigured, supabase } from './supabase';
import type { SavedLocation, UserProfile } from '../types/civic';

const CITIZEN_SESSION_KEY = 'civic_resolve_citizen_session_v4';
const ADMIN_SESSION_KEY = 'civic_resolve_admin_session_v4';
const ADMIN_LOCKOUT_KEY = 'civic_resolve_admin_attempts_v1';

const MAX_ADMIN_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  issuedAt: number;
  expiresAt: number;
  source: 'supabase' | 'local';
  user: UserProfile;
}

function readSession(key: string): AuthSession | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.expiresAt || parsed.expiresAt * 1000 < Date.now()) {
      localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSession(key: string, session: AuthSession | null) {
  if (!session) {
    localStorage.removeItem(key);
    return;
  }
  localStorage.setItem(key, JSON.stringify(session));
}

export function loadCitizenSession(): AuthSession | null {
  return readSession(CITIZEN_SESSION_KEY);
}

export function loadAdminSession(): AuthSession | null {
  const s = readSession(ADMIN_SESSION_KEY);
  return s && (s.user.role === 'admin' || s.user.role === 'officer') ? s : null;
}

export function getAuthHeaders(scope: 'citizen' | 'admin' = 'citizen'): Record<string, string> {
  const session = scope === 'admin' ? loadAdminSession() : loadCitizenSession();
  if (!session?.accessToken) return {};
  return { Authorization: `${session.tokenType} ${session.accessToken}` };
}

function sanitizeText(val: string, maxLen: number): string {
  return val.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function mapSupabaseLocation(loc: Record<string, any> | null | undefined): SavedLocation | null {
  if (!loc) return null;
  return {
    talukId: loc.district_id,
    talukName: loc.district_name,
    municipalityId: loc.local_body_id,
    municipalityName: loc.local_body_name,
    wardId: loc.ward_id,
    wardNumber: loc.ward_number,
    wardLabel: loc.ward_label,
    areaId: loc.area_id,
    areaName: loc.area_name,
    streetId: loc.street_id,
    streetName: loc.street_name,
  };
}

/**
 * Hydrates active Supabase JWT session on page load (handles refresh & expiry).
 */
export async function hydrateActiveSessions(): Promise<{
  citizen: UserProfile | null;
  admin: UserProfile | null;
}> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    const s = data.session;
    if (s?.user) {
      const { data: dimUser } = await supabase
        .from('dim_user')
        .select('*, loc:dim_location(*)')
        .eq('user_key', s.user.id)
        .maybeSingle();

      const role = (dimUser?.role ?? 'citizen') as UserProfile['role'];
      const profile: UserProfile = {
        id: s.user.id,
        fullName: dimUser?.full_name ?? '',
        phone: dimUser?.phone ?? s.user.phone ?? '',
        email: dimUser?.email ?? s.user.email ?? '',
        phoneVerified: Boolean(dimUser?.phone_verified || s.user.phone_confirmed_at),
        emailVerified: Boolean(dimUser?.email_verified || s.user.email_confirmed_at),
        role,
        location: mapSupabaseLocation(dimUser?.loc),
      };
      const wrapped: AuthSession = {
        accessToken: s.access_token,
        refreshToken: s.refresh_token,
        tokenType: 'Bearer',
        issuedAt: Math.floor(Date.now() / 1000),
        expiresAt: s.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
        source: 'supabase',
        user: profile,
      };
      if (role === 'admin' || role === 'officer') {
        writeSession(ADMIN_SESSION_KEY, wrapped);
        return { citizen: loadCitizenSession()?.user ?? null, admin: profile };
      }
      writeSession(CITIZEN_SESSION_KEY, wrapped);
      return { citizen: profile, admin: loadAdminSession()?.user ?? null };
    }
  }
  return {
    citizen: loadCitizenSession()?.user ?? null,
    admin: loadAdminSession()?.user ?? null,
  };
}

// ---------------- Citizen Email + Password Auth ----------------
export async function signUpCitizen(input: {
  fullName: string;
  phone: string;
  email: string;
  password: string;
}): Promise<{ session?: AuthSession; needsEmailConfirm?: boolean; error?: string }> {
  const fullName = sanitizeText(input.fullName, 80);
  const phone = sanitizeText(input.phone, 20);
  const email = sanitizeText(input.email, 120).toLowerCase();
  const password = input.password;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Enter a valid email address.' };
  }
  if (phone && phone.replace(/\D/g, '').length < 10) {
    return { error: 'Enter a valid 10-digit mobile number (or leave blank).' };
  }
  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) {
      if (error.message.toLowerCase().includes('rate limit')) {
        return {
          error:
            'Email sending limit reached on Supabase default mailer. Turn off "Confirm email" in Supabase Auth settings (or connect custom SMTP) to allow instant sign-ups.',
        };
      }
      return { error: error.message };
    }
    if (!data.user) return { error: 'Could not create account.' };

    if (!data.session) {
      return { needsEmailConfirm: true };
    }

    // Update private dim_user row created by auth trigger
    await supabase.from('dim_user').upsert({
      user_key: data.user.id,
      full_name: fullName || null,
      phone: phone || null,
      email,
      updated_at: new Date().toISOString(),
    });

    const user: UserProfile = {
      id: data.user.id,
      fullName,
      phone,
      email,
      phoneVerified: false,
      emailVerified: Boolean(data.user.email_confirmed_at),
      role: 'citizen',
      location: null,
    };
    const session: AuthSession = {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      tokenType: 'Bearer',
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: data.session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
      source: 'supabase',
      user,
    };
    writeSession(CITIZEN_SESSION_KEY, session);
    return { session };
  }

  return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
}

export async function signInCitizen(input: {
  email: string;
  password: string;
}): Promise<{ session?: AuthSession; error?: string }> {
  const email = sanitizeText(input.email, 120).toLowerCase();
  const password = input.password;

  if (!email || !password) {
    return { error: 'Enter your email address and password.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      return { error: error?.message ?? 'Invalid email or password.' };
    }

    const { data: dimUser } = await supabase
      .from('dim_user')
      .select('*, loc:dim_location(*)')
      .eq('user_key', data.user.id)
      .maybeSingle();

    const user: UserProfile = {
      id: data.user.id,
      fullName: dimUser?.full_name ?? '',
      phone: dimUser?.phone ?? '',
      email: dimUser?.email ?? data.user.email ?? email,
      phoneVerified: Boolean(dimUser?.phone_verified),
      emailVerified: Boolean(dimUser?.email_verified || data.user.email_confirmed_at),
      role: 'citizen', // Citizen route always stays least-privilege
      location: mapSupabaseLocation(dimUser?.loc),
    };
    const session: AuthSession = {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      tokenType: 'Bearer',
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: data.session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
      source: 'supabase',
      user,
    };
    writeSession(CITIZEN_SESSION_KEY, session);
    return { session };
  }

  return { error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
}

/** Read-only guest preview (never writes fake tickets to Supabase) */
export function createGuestPreviewUser(location: SavedLocation | null): UserProfile {
  return {
    id: 'guest-preview',
    fullName: 'Guest Viewer',
    phone: '',
    email: '',
    phoneVerified: false,
    emailVerified: false,
    role: 'citizen',
    location,
  };
}

export async function updateCitizenProfile(
  profile: UserProfile,
  patch: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'email' | 'location'>>,
): Promise<UserProfile> {
  const next: UserProfile = {
    ...profile,
    fullName: patch.fullName !== undefined ? sanitizeText(patch.fullName, 80) : profile.fullName,
    phone: patch.phone !== undefined ? sanitizeText(patch.phone, 20) : profile.phone,
    email: patch.email !== undefined ? sanitizeText(patch.email, 120).toLowerCase() : profile.email,
    location: patch.location !== undefined ? patch.location : profile.location,
    role: 'citizen',
    phoneVerified:
      patch.phone !== undefined && patch.phone !== profile.phone ? false : profile.phoneVerified,
    emailVerified:
      patch.email !== undefined && patch.email !== profile.email ? false : profile.emailVerified,
  };

  if (profile.id === 'guest-preview') {
    return next;
  }

  if (isSupabaseConfigured && supabase) {
    let defaultLocationKey: string | undefined;
    if (next.location) {
      const { data: locRow } = await supabase
        .from('dim_location')
        .select('location_key')
        .eq('district_id', next.location.talukId)
        .eq('local_body_id', next.location.municipalityId)
        .eq('ward_id', next.location.wardId)
        .eq('area_id', next.location.areaId)
        .eq('street_id', next.location.streetId)
        .maybeSingle();
      if (locRow?.location_key) defaultLocationKey = locRow.location_key;
    }

    await supabase.from('dim_user').upsert({
      user_key: next.id,
      full_name: next.fullName || null,
      phone: next.phone || null,
      email: next.email || null,
      ...(defaultLocationKey ? { default_location_key: defaultLocationKey } : {}),
      updated_at: new Date().toISOString(),
    });
  }

  const current = loadCitizenSession();
  if (current) {
    writeSession(CITIZEN_SESSION_KEY, { ...current, user: next });
  }
  return next;
}

export async function signOutCitizen(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  writeSession(CITIZEN_SESSION_KEY, null);
}

// ---------------- Separate Admin Auth (/admin only, strict RLS role check) ----------------
function getLockoutState(): { count: number; lockedUntil: number } {
  try {
    const raw = localStorage.getItem(ADMIN_LOCKOUT_KEY);
    return raw ? JSON.parse(raw) : { count: 0, lockedUntil: 0 };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

function recordAdminFailure(): number {
  const cur = getLockoutState();
  const nextCount = cur.count + 1;
  const lockedUntil = nextCount >= MAX_ADMIN_ATTEMPTS ? Date.now() + LOCKOUT_MS : 0;
  localStorage.setItem(ADMIN_LOCKOUT_KEY, JSON.stringify({ count: nextCount, lockedUntil }));
  return lockedUntil;
}

function clearAdminFailures() {
  localStorage.removeItem(ADMIN_LOCKOUT_KEY);
}

export async function signInAdmin(
  emailInput: string,
  passwordInput: string,
): Promise<{ session?: AuthSession; error?: string }> {
  const lock = getLockoutState();
  if (lock.lockedUntil > Date.now()) {
    const secs = Math.ceil((lock.lockedUntil - Date.now()) / 1000);
    return { error: `Too many attempts. Try again in ${secs}s.` };
  }

  const email = sanitizeText(emailInput, 120).toLowerCase();
  const password = passwordInput;

  if (!email || !password) {
    return { error: 'Enter your admin email and password.' };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      recordAdminFailure();
      return { error: 'Invalid admin credentials.' };
    }
    const { data: dimUser } = await supabase
      .from('dim_user')
      .select('role, full_name')
      .eq('user_key', data.user.id)
      .single();

    if (!dimUser || (dimUser.role !== 'admin' && dimUser.role !== 'officer')) {
      await supabase.auth.signOut();
      recordAdminFailure();
      return { error: 'This account does not have administrator access.' };
    }

    clearAdminFailures();
    const user: UserProfile = {
      id: data.user.id,
      fullName: dimUser.full_name ?? 'CivicResolve Administrator',
      phone: data.user.phone ?? '',
      email: data.user.email ?? email,
      phoneVerified: Boolean(data.user.phone_confirmed_at),
      emailVerified: Boolean(data.user.email_confirmed_at),
      role: dimUser.role,
      location: null,
    };
    const session: AuthSession = {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      tokenType: 'Bearer',
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: data.session.expires_at ?? Math.floor(Date.now() / 1000) + 3600,
      source: 'supabase',
      user,
    };
    writeSession(ADMIN_SESSION_KEY, session);
    return { session };
  }

  return { error: 'Supabase Auth is required for administrator sign-in.' };
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
  }
  writeSession(ADMIN_SESSION_KEY, null);
}
