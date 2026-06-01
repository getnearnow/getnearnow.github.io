import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { setConsent, hasDecidedConsent } from '@/lib/analytics';

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!hasDecidedConsent()) {
      const t = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(t);
    }
  }, []);

  if (!show) return null;

  function decide(granted: boolean) {
    setConsent(granted);
    setShow(false);
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm z-50 page-enter">
      <div className="card p-4 shadow-2xl">
        <button
          onClick={() => decide(false)}
          className="absolute top-2 right-2 text-zinc-600 hover:text-zinc-400"
          aria-label="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
        <p className="text-xs text-zinc-300 pr-4">
          We use minimal analytics to understand which features matter — no ad tracking, no third-party trackers.
        </p>
        <div className="flex gap-2 mt-3">
          <button onClick={() => decide(true)} className="btn-primary text-xs flex-1 py-2">Allow</button>
          <button onClick={() => decide(false)} className="btn-ghost text-xs flex-1 py-2">No thanks</button>
        </div>
      </div>
    </div>
  );
}
