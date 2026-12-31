import { useState } from 'react';
import { Lock, Mail, ShieldAlert } from 'lucide-react';
import { signInAdmin, type AuthSession } from '../../lib/authService';
import { isSupabaseConfigured } from '../../lib/supabase';

interface AdminLoginProps {
  onAuthenticated: (session: AuthSession) => void;
  onGoPublic: () => void;
}

export function AdminLogin({ onAuthenticated, onGoPublic }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await signInAdmin(email, password);
    setLoading(false);
    if (res.error || !res.session) {
      setError(res.error ?? 'Authentication failed.');
      return;
    }
    onAuthenticated(res.session);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-900 px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-extrabold text-white shadow-lg shadow-blue-900/40">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            CivicResolve Admin Portal
          </h1>
          <p className="text-sm text-slate-400">
            Restricted municipal staff access · Separate from the public citizen app.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-slate-700 bg-slate-800/90 p-6 shadow-2xl"
        >
          <div>
            <label htmlFor="admin-email" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admincr@gmail.com"
              className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Lock className="h-3.5 w-3.5 text-slate-400" />
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••••"
              className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs font-medium text-rose-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
          >
            {loading ? 'Verifying…' : 'Sign In to Admin Dashboard'}
          </button>

          <p className="border-t border-slate-700 pt-3 text-center text-[11px] text-slate-400">
            {isSupabaseConfigured
              ? 'Protected by Supabase Auth & Postgres RLS role verification.'
              : 'Protected with SHA-256 local check & 5-attempt lockout. Connect Supabase Auth before public deployment.'}
          </p>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={onGoPublic}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline"
          >
            ← Back to Public Citizen Portal
          </button>
        </div>
      </div>
    </div>
  );
}
