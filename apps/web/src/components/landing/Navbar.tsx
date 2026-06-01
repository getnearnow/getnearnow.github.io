import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#how', label: 'How it works' },
  { href: '#manifesto', label: 'Manifesto' },
  { href: '#room-preview', label: 'A room' },
  { href: '#faq', label: 'FAQ' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 24); }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-hospitality
          ${scrolled
            ? 'bg-[#0a0a0b]/85 backdrop-blur-xl border-b border-[#232328] shadow-[0_2px_30px_rgba(0,0,0,0.4)]'
            : 'bg-[#0a0a0b]/30 backdrop-blur-md border-b border-transparent'
          }`}
      >
        <div className={`max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 flex items-center justify-between gap-4 transition-[height] duration-500 ease-hospitality
          ${scrolled ? 'h-14' : 'h-20'}`}
        >
          {/* Brand cluster */}
          <div className="flex items-center gap-4 min-w-0">
            <Link to="/" className="flex items-center gap-2 shrink-0 group">
              <span className="relative">
                <MapPin className="w-5 h-5 text-green-400 transition-transform duration-500 ease-hospitality group-hover:-translate-y-0.5" />
                <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-400/40 blur-[1px]" />
              </span>
              <span className="font-bold tracking-tight text-base">NearNow</span>
            </Link>
            <span className="hidden md:flex items-center gap-2 pl-4 ml-1 border-l border-[#232328] text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-medium">
              <span className="live-dot" />
              <span>Bengaluru · Live</span>
            </span>
          </div>

          {/* Center nav (desktop) */}
          <nav className="hidden lg:flex items-center gap-9 absolute left-1/2 -translate-x-1/2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-zinc-400 hover:text-zinc-100 transition-colors duration-300 ease-hospitality relative group"
              >
                {link.label}
                <span className="absolute -bottom-1.5 left-0 right-0 h-px bg-green-400/0 group-hover:bg-green-400/60 transition-colors duration-300" />
              </a>
            ))}
          </nav>

          {/* Right CTAs (desktop) */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link to="/auth" className="text-sm text-zinc-400 hover:text-zinc-100 transition-colors duration-300">
              Sign in
            </Link>
            <button onClick={() => navigate('/auth')} className="btn-primary text-sm">
              Get started
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(true)}
            className="md:hidden text-zinc-300 hover:text-zinc-100 p-2 -mr-2"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fade-in"
            onClick={() => setOpen(false)}
          />
          <div className="absolute top-0 right-0 bottom-0 w-full max-w-sm bg-[#0a0a0b] border-l border-[#232328] p-6 flex flex-col page-enter">
            <div className="flex items-center justify-between mb-12">
              <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-green-400" />
                <span className="font-bold tracking-tight">NearNow</span>
              </Link>
              <button
                onClick={() => setOpen(false)}
                className="text-zinc-400 hover:text-zinc-100 p-1"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-6 flex-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block display text-2xl font-light text-zinc-300 hover:text-green-400 transition-colors duration-300 ease-hospitality"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="pt-6 border-t border-[#232328] space-y-3">
              <button
                onClick={() => { setOpen(false); navigate('/auth'); }}
                className="btn-primary w-full"
              >
                Get started
              </button>
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="block text-center text-sm text-zinc-400 hover:text-zinc-100 py-2"
              >
                I already have an account
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-zinc-600">
              <span className="live-dot" />
              Bengaluru · Live
            </div>
          </div>
        </div>
      )}
    </>
  );
}
