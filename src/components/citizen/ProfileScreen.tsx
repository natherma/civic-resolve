import { useState } from 'react';
import {
  BadgeCheck,
  Clock,
  LogOut,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import type { UserProfile } from '../../types/civic';

interface ProfileScreenProps {
  user: UserProfile;
  stats: { filed: number; supported: number; resolved: number };
  onUpdateContact: (patch: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'email'>>) => void;
  onEditLocation: () => void;
  onSignOut: () => void;
  onNotify: (msg: string) => void;
}

export function ProfileScreen({
  user,
  stats,
  onUpdateContact,
  onEditLocation,
  onSignOut,
  onNotify,
}: ProfileScreenProps) {
  const [name, setName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [savedFlag, setSavedFlag] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<'phone' | 'email' | null>(null);

  const initials = user.fullName.trim()
    ? user.fullName
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'WR';

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    onUpdateContact({ fullName: name.trim(), phone: phone.trim(), email: email.trim() });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  }

  function handleVerifyClick(channel: 'phone' | 'email') {
    setVerifyNotice(channel);
    onNotify(
      channel === 'phone'
        ? 'SMS verification is coming soon!'
        : 'Email verification is coming soon!',
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-24 pt-4">
      {/* Avatar & Privacy Header */}
      <div className="flex items-center gap-3.5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-lg font-extrabold text-white shadow-sm">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-lg font-bold text-slate-900">
            {user.fullName || 'Ward Resident'}
          </h2>
          <p className="truncate text-xs text-slate-500">
            {user.location
              ? `${user.location.wardLabel} · ${user.location.areaName}`
              : 'Set your municipal ward'}
          </p>
          <p className="mt-0.5 text-xs font-medium text-blue-700">
            Publicly displayed as &ldquo;Ward Resident&rdquo;
          </p>
        </div>
      </div>

      {/* Personal Activity Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center shadow-xs">
          <div className="tabular-nums text-lg font-bold text-slate-900">{stats.filed}</div>
          <div className="text-xs text-slate-500">Filed</div>
        </div>
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 px-3 py-3 text-center">
          <div className="tabular-nums text-lg font-bold text-blue-800">{stats.supported}</div>
          <div className="text-xs text-blue-700">Supported</div>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-3 text-center">
          <div className="tabular-nums text-lg font-bold text-emerald-800">{stats.resolved}</div>
          <div className="text-xs text-emerald-700">Resolved</div>
        </div>
      </div>

      {/* Contact Details + Verify Coming Soon */}
      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Contact Details (Private)
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
          <input
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-1 font-semibold text-slate-700">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              Mobile Number
            </label>
            {user.phoneVerified ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleVerifyClick('phone')}
                className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Verify
              </button>
            )}
          </div>
          <input
            type="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98400 12345"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
          />
          {verifyNotice === 'phone' && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              <Clock className="h-3.5 w-3.5" />
              SMS verification is coming soon.
            </p>
          )}
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-1 font-semibold text-slate-700">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              Email Address
            </label>
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleVerifyClick('email')}
                className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Verify
              </button>
            )}
          </div>
          <input
            type="email"
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
          />
          {verifyNotice === 'email' && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              <Clock className="h-3.5 w-3.5" />
              Email verification is coming soon.
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-blue-700 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          {savedFlag ? 'Saved!' : 'Save Contact Details'}
        </button>
      </form>

      {/* Saved Location */}
      {user.location && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-blue-700" />
              Default Ward Address
            </span>
            <button
              onClick={onEditLocation}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Change
            </button>
          </div>
          <p className="text-sm font-semibold text-slate-900">
            {user.location.streetName}, {user.location.areaName}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {user.location.wardLabel} · {user.location.municipalityName} ({user.location.talukName})
          </p>
        </div>
      )}

      <button
        onClick={onSignOut}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}
