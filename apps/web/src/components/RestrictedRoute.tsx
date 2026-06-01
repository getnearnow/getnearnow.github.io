import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowRight, ShieldAlert, MapPin } from 'lucide-react';
import { useAuthStore } from '@/store/auth';

// Hard-stored allowlist (not DB-based, intentionally — preview gating only).
const ALLOWED_EMAILS = ['saqlainahmed@yopmail.com'];
const STORAGE_KEY = 'nearnow-preview-access';

function isAllowed(email: string | null | undefined): boolean {
  if (!email) return false;
  return ALLOWED_EMAILS.includes(email.trim().toLowerCase());
}

export default function RestrictedRoute({ children }: { children: React.ReactNode }) {
  const loggedInEmail = useAuthStore((s) => s.user?.email);

  const [unlocked, setUnlocked] = useState<boolean>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isAllowed(stored) || isAllowed(loggedInEmail);
  });

  const [email, setEmail] = useState('');
  const [denied, setDenied] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (isAllowed(normalized)) {
      localStorage.setItem(STORAGE_KEY, normalized);
      setUnlocked(true);
    } else {
      setDenied(true);
    }
  }

  if (unlocked) return <>{children}</>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm text-center page-enter">
        <Link to="/" className="inline-flex items-center gap-2 mb-10">
          <MapPin className="w-5 h-5 text-green-400" />
          <span className="font-bold tracking-tight">NearNow</span>
        </Link>

        <div className="w-14 h-14 rounded-2xl bg-[#141416] border border-[#232328] flex items-center justify-center mb-6 mx-auto">
          <Lock className="w-6 h-6 text-zinc-500" />
        </div>

        <h1 className="display text-2xl font-light mb-2">Private preview</h1>
        <p className="text-sm text-zinc-500 mb-8 leading-relaxed">
          This page is restricted. Enter the approved email to continue.
        </p>

        <form onSubmit={submit} className="space-y-3 text-left">
          <input
            type="email"
            className="input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setDenied(false); }}
            autoFocus
          />
          {denied && (
            <p className="flex items-center gap-2 text-xs text-red-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              This email doesn't have access to the preview.
            </p>
          )}
          <button type="submit" className="btn-primary w-full">
            Unlock <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <Link to="/" className="block text-xs text-zinc-600 hover:text-zinc-400 mt-6 transition-colors">
          ← Back to NearNow
        </Link>
      </div>
    </div>
  );
}
