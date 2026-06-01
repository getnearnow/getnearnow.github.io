import { useEffect, useState, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin, ArrowRight, ArrowLeft, Play, Pause, RotateCcw, Linkedin,
  Users, Clock, Footprints, Navigation, Send, LogIn, Flame, ShieldCheck,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Self-contained demo. No API calls — every screen is mocked so this works
// standalone (great for investor / stakeholder walkthroughs).
// ---------------------------------------------------------------------------

interface Scene {
  id: string;
  label: string;
  title: string;
  caption: string;
  render: () => ReactNode;
}

const AUTOPLAY_MS = 4200;

export default function DemoPage() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);

  const scenes = SCENES;
  const total = scenes.length;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setCurrent((c) => (c + 1) % total), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [current, playing, total]);

  const scene = scenes[current];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 sm:px-8 h-14 border-b border-[#232328]/60">
        <Link to="/" className="flex items-center gap-2 group">
          <MapPin className="w-4 h-4 text-green-400" />
          <span className="font-bold text-sm tracking-tight group-hover:text-green-400 transition-colors">NearNow</span>
          <span className="ml-2 text-[10px] uppercase tracking-[0.25em] text-zinc-600">Demo</span>
        </Link>
        <button onClick={() => navigate('/auth')} className="btn-primary text-xs py-2 px-4">
          Try the real thing
        </button>
      </header>

      <div className="flex-1 grid lg:grid-cols-2 gap-8 lg:gap-12 px-5 sm:px-10 lg:px-20 py-10 max-w-6xl mx-auto w-full items-center">

        {/* Phone */}
        <div className="flex justify-center order-1 lg:order-none">
          <PhoneFrame>{scene.render()}</PhoneFrame>
        </div>

        {/* Narration + controls */}
        <div className="max-w-md">
          <p className="eyebrow mb-4">
            Step {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {scene.label}
          </p>
          <h1 className="hero-text text-3xl sm:text-4xl mb-4">{scene.title}</h1>
          <p className="text-zinc-400 leading-relaxed mb-8">{scene.caption}</p>

          {/* Controls */}
          <div className="flex items-center gap-2 mb-6">
            <button
              onClick={() => { setPlaying(false); setCurrent((c) => (c - 1 + total) % total); }}
              className="w-10 h-10 rounded-xl border border-[#232328] flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-all"
              aria-label="Previous"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="w-10 h-10 rounded-xl bg-green-400 text-[#0a0a0b] flex items-center justify-center hover:bg-green-300 transition-all"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => { setPlaying(false); setCurrent((c) => (c + 1) % total); }}
              className="w-10 h-10 rounded-xl border border-[#232328] flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-all"
              aria-label="Next"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setCurrent(0); setPlaying(true); }}
              className="w-10 h-10 rounded-xl border border-[#232328] flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-all ml-1"
              aria-label="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Timeline */}
          <div className="space-y-1">
            {scenes.map((s, i) => (
              <button
                key={s.id}
                onClick={() => { setPlaying(false); setCurrent(i); }}
                className="group flex items-center gap-3 w-full text-left"
              >
                <span className={`h-1 rounded-full transition-all duration-500 ease-hospitality ${i === current ? 'w-8 bg-green-400' : 'w-4 bg-zinc-700 group-hover:bg-zinc-500'}`} />
                <span className={`text-xs transition-colors ${i === current ? 'text-zinc-200' : 'text-zinc-600 group-hover:text-zinc-400'}`}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          <p className="text-[10px] text-zinc-700 mt-8">
            Simulated walkthrough with sample data. <Link to="/auth" className="text-green-400/70 hover:text-green-400">Run the live product →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------- Phone frame ----------
function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-[300px] h-[630px] rounded-[44px] bg-black border-[6px] border-[#1c1c20] shadow-2xl shadow-black/50 overflow-hidden">
      {/* notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-20" />
      {/* screen */}
      <div className="absolute inset-0 rounded-[38px] overflow-hidden bg-[#0a0a0b]">
        <div key={Math.random()} className="w-full h-full animate-fade-in">
          {children}
        </div>
      </div>
    </div>
  );
}

// ---------- Reusable mini-screen chrome ----------
function StatusBar() {
  return (
    <div className="flex items-center justify-between px-6 pt-3 pb-1 text-[10px] text-zinc-400 font-medium">
      <span>9:41</span>
      <span className="flex items-center gap-1"><span className="live-dot" /> NearNow</span>
    </div>
  );
}

// ---------- Mock data ----------
const ROOMS = [
  { emoji: '☕', title: 'Quick coffee + sync', host: 'Priya', verified: true, vibes: ['chatty', 'product'], spots: '4 left', walk: '4 min', time: '47m', dist: '280m', onway: 1 },
  { emoji: '🍽️', title: 'Lunch near Manyata G', host: 'Arjun', verified: true, vibes: ['solo-ok'], spots: '2 left', walk: '7 min', time: '1h 12m', dist: '610m', onway: 0 },
  { emoji: '📚', title: 'DSA grind, library 2F', host: 'Sneha', verified: false, vibes: ['quiet', 'focused'], spots: '5 left', walk: '3 min', time: '2h', dist: '190m', onway: 2 },
];

function VibePill({ tag }: { tag: string }) {
  const colors: Record<string, string> = {
    chatty: 'bg-green-400/10 text-green-300 border-green-400/20',
    quiet: 'bg-sky-400/10 text-sky-300 border-sky-400/20',
    focused: 'bg-violet-400/10 text-violet-300 border-violet-400/20',
    product: 'bg-amber-400/10 text-amber-300 border-amber-400/20',
    'solo-ok': 'bg-zinc-400/10 text-zinc-300 border-zinc-400/20',
  };
  return <span className={`text-[8px] px-1.5 py-0.5 rounded-full border ${colors[tag] ?? colors['solo-ok']} font-medium`}>{tag}</span>;
}

// ---------- Scenes ----------
const SCENES: Scene[] = [
  {
    id: 'auth',
    label: 'Sign in',
    title: 'Forty seconds to in.',
    caption: 'No password. Email OTP, or one-tap with Google, LinkedIn, Apple, or Facebook. The lowest-friction door we could build.',
    render: () => (
      <div className="h-full flex flex-col items-center justify-center px-7 text-center">
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-5 h-5 text-green-400" />
          <span className="font-bold">NearNow</span>
        </div>
        <p className="text-[11px] text-zinc-500 mb-8">Hyperlocal. Real-time. Gone by evening.</p>
        <div className="w-full space-y-2.5">
          <div className="w-full bg-[#141416] border border-[#232328] rounded-xl px-3 py-2.5 text-[11px] text-zinc-500 text-left">you@company.com</div>
          <div className="w-full bg-green-400 text-[#0a0a0b] rounded-xl py-2.5 text-[11px] font-semibold">Send code →</div>
          <div className="flex items-center gap-2 my-3">
            <div className="flex-1 h-px bg-[#232328]" />
            <span className="text-[9px] text-zinc-600">or</span>
            <div className="flex-1 h-px bg-[#232328]" />
          </div>
          {[['Google', '#fff'], ['LinkedIn', '#0077b5'], ['Apple', '#fff']].map(([p]) => (
            <div key={p} className="w-full bg-[#141416] border border-[#232328] rounded-xl py-2.5 text-[11px] text-zinc-300 flex items-center justify-center gap-2">
              {p === 'LinkedIn' && <Linkedin className="w-3 h-3 text-[#0077b5]" />}
              Continue with {p}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    title: 'Tell us what you’re into.',
    caption: 'Pick up to eight interests. These quietly shape which rooms surface — there is no feed and no follower count to chase.',
    render: () => (
      <div className="h-full flex flex-col px-7 pt-12">
        <div className="h-1 bg-[#232328] rounded-full overflow-hidden mb-7">
          <div className="h-full bg-green-400 w-3/4" />
        </div>
        <h2 className="text-lg font-bold mb-1">What’s your jam?</h2>
        <p className="text-[11px] text-zinc-500 mb-5">Pick up to 8. We’ll surface matching rooms.</p>
        <div className="flex flex-wrap gap-1.5">
          {['product', 'engineering', 'startup', 'design', 'ml/ai', 'open-source', 'coffee', 'reading', 'fitness', 'hackathons'].map((t, i) => (
            <span key={t} className={`text-[10px] px-2.5 py-1 rounded-full border ${i < 4 ? 'border-green-400/50 bg-green-400/10 text-green-300' : 'border-[#232328] text-zinc-500'}`}>{t}</span>
          ))}
        </div>
        <div className="mt-auto mb-10">
          <div className="w-full bg-green-400 text-[#0a0a0b] rounded-xl py-2.5 text-[11px] font-semibold text-center">Looks good →</div>
        </div>
      </div>
    ),
  },
  {
    id: 'active',
    label: 'Go active',
    title: 'Flip the switch. Now you exist.',
    caption: 'Going Active shares a ~150m geohash — never raw GPS, never in the background. Until you do this, no one can see you. Privacy is the default.',
    render: () => (
      <div className="h-full flex flex-col">
        <StatusBar />
        <div className="px-5 pt-3 pb-3 border-b border-[#232328]">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="live-dot" />
                <span className="text-xs font-medium text-green-400">Active now</span>
              </div>
              <p className="text-[9px] text-zinc-600 mt-1">Koramangala · 2 km radius · location shared</p>
            </div>
            <div className="relative w-10 h-5 rounded-full bg-green-400">
              <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-white" />
            </div>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-7 text-center">
          <div className="w-16 h-16 rounded-full border border-green-400/30 flex items-center justify-center mb-4 relative">
            <div className="absolute inset-0 rounded-full border border-green-400/20 animate-ping" />
            <MapPin className="w-6 h-6 text-green-400" />
          </div>
          <p className="text-xs text-zinc-300 font-medium">You’re visible for 10 minutes</p>
          <p className="text-[10px] text-zinc-600 mt-1 leading-relaxed">Scanning for rooms within walking distance…</p>
        </div>
      </div>
    ),
  },
  {
    id: 'feed',
    label: 'Nearby rooms',
    title: 'Real rooms, within a short walk.',
    caption: 'No infinite scroll — just what’s live around you, sorted by proximity. Each card shows walking time, a vibe, and how many are already on the way.',
    render: () => (
      <div className="h-full flex flex-col">
        <StatusBar />
        <div className="px-4 pt-2 pb-2 flex gap-1.5 overflow-hidden">
          {['All', '☕ Coffee', '🍽️ Lunch', '📚 Study'].map((f, i) => (
            <span key={f} className={`text-[9px] px-2 py-1 rounded-full border whitespace-nowrap ${i === 0 ? 'border-green-400/50 bg-green-400/10 text-green-300' : 'border-[#232328] text-zinc-500'}`}>{f}</span>
          ))}
        </div>
        <p className="px-4 text-[9px] uppercase tracking-widest text-zinc-600 mb-2">Nearby · 3 rooms</p>
        <div className="flex-1 px-4 space-y-2 overflow-hidden">
          {ROOMS.map((r) => (
            <div key={r.title} className="card p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm">{r.emoji}</span>
                <span className="text-[11px] font-semibold truncate">{r.title}</span>
              </div>
              <div className="flex items-center gap-1 text-[9px] text-zinc-500 mb-1.5">
                {r.host}{r.verified && <ShieldCheck className="w-2.5 h-2.5 text-blue-400" />}
              </div>
              <div className="flex gap-1 mb-2">{r.vibes.map((v) => <VibePill key={v} tag={v} />)}</div>
              <div className="flex items-center gap-2.5 text-[9px] text-zinc-600">
                <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{r.time}</span>
                <span className="flex items-center gap-0.5"><Users className="w-2.5 h-2.5" />{r.spots}</span>
                <span className="flex items-center gap-0.5"><Footprints className="w-2.5 h-2.5" />{r.walk}</span>
                {r.onway > 0 && <span className="text-green-400">{r.onway} on way</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'room',
    label: 'Room detail',
    title: 'Know the vibe before you say hi.',
    caption: 'Tap in and you see the host, their verification, the vibe tags, and an icebreaker they set — so the first message is never awkward.',
    render: () => (
      <div className="h-full flex flex-col">
        <StatusBar />
        <div className="px-5 pt-2 pb-3 border-b border-[#232328]">
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 mb-3"><ArrowLeft className="w-3 h-3" /> Back</div>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base">☕</span>
                <span className="text-sm font-semibold">Quick coffee + sync</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-zinc-500 mt-0.5">Priya <ShieldCheck className="w-2.5 h-2.5 text-blue-400" /> Work verified</div>
            </div>
            <span className="text-[10px] bg-green-400 text-[#0a0a0b] rounded-lg px-2.5 py-1.5 font-semibold flex items-center gap-1"><LogIn className="w-2.5 h-2.5" />Join</span>
          </div>
          <div className="flex gap-1.5 mt-3"><VibePill tag="chatty" /><VibePill tag="product" /></div>
          <div className="flex items-center gap-3 mt-3 text-[9px] text-zinc-500">
            <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />47m left</span>
            <span className="flex items-center gap-0.5"><Users className="w-2.5 h-2.5" />2/6</span>
            <span className="flex items-center gap-0.5"><Footprints className="w-2.5 h-2.5" />4 min walk</span>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-7 text-center">
          <div className="w-full p-3 rounded-xl bg-green-400/5 border border-green-400/20 mb-3">
            <p className="text-[8px] text-green-400 uppercase tracking-widest mb-1">Icebreaker</p>
            <p className="text-[11px] text-zinc-200">“Working on a B2B SaaS — would love an outside perspective.”</p>
          </div>
          <p className="text-[10px] text-zinc-600">Join to open the chat ↓</p>
        </div>
      </div>
    ),
  },
  {
    id: 'chat',
    label: 'Ephemeral chat',
    title: 'Coordinate the meet, then forget it.',
    caption: 'Joining opens a chat that lives only as long as the room. Quick-reply chips get you out the door fast — "5 min away", "I’m here".',
    render: () => (
      <div className="h-full flex flex-col">
        <StatusBar />
        <div className="px-5 py-2 border-b border-[#232328] flex items-center gap-1.5">
          <span className="text-sm">☕</span>
          <span className="text-[11px] font-semibold">Quick coffee + sync</span>
          <span className="ml-auto text-[9px] text-zinc-600">47m</span>
        </div>
        <div className="flex-1 px-4 py-3 space-y-2 overflow-hidden">
          <div className="flex flex-col items-start">
            <span className="text-[8px] text-zinc-600 px-1 mb-0.5">Priya</span>
            <div className="bg-[#232328] text-zinc-200 rounded-2xl rounded-tl-sm px-3 py-1.5 text-[11px] max-w-[80%]">Hey! Grabbing a table by the window 👋</div>
          </div>
          <div className="flex flex-col items-end">
            <div className="bg-green-400/15 text-green-100 rounded-2xl rounded-tr-sm px-3 py-1.5 text-[11px] max-w-[80%]">On my way — 3 min out</div>
          </div>
          <div className="flex flex-col items-start">
            <span className="text-[8px] text-zinc-600 px-1 mb-0.5">Priya</span>
            <div className="bg-[#232328] text-zinc-200 rounded-2xl rounded-tl-sm px-3 py-1.5 text-[11px] max-w-[80%]">Perfect, I’m in the green hoodie ☕</div>
          </div>
        </div>
        <div className="px-3 py-2 border-t border-[#232328] flex gap-1.5 overflow-hidden">
          {['5 min away', 'I’m here', 'Running late'].map((q) => (
            <span key={q} className="text-[9px] px-2 py-1 rounded-full bg-[#141416] border border-[#232328] text-zinc-400 whitespace-nowrap">{q}</span>
          ))}
        </div>
        <div className="px-3 pb-3 flex items-center gap-2">
          <div className="flex-1 bg-[#141416] border border-[#232328] rounded-xl px-3 py-2 text-[10px] text-zinc-600">Message…</div>
          <div className="w-8 h-8 rounded-xl bg-green-400 flex items-center justify-center"><Send className="w-3 h-3 text-[#0a0a0b]" /></div>
        </div>
      </div>
    ),
  },
  {
    id: 'onway',
    label: 'On the way',
    title: 'Momentum you can see.',
    caption: 'One tap on “I’m on my way” pings the host and bumps the on-the-way count. Social proof of real intent — you show up because they will.',
    render: () => (
      <div className="h-full flex flex-col">
        <StatusBar />
        <div className="px-5 py-2 border-b border-[#232328] flex items-center gap-1.5">
          <span className="text-sm">☕</span>
          <span className="text-[11px] font-semibold">Quick coffee + sync</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-7 text-center">
          <div className="w-full bg-green-400 text-[#0a0a0b] rounded-xl py-3 text-[12px] font-semibold flex items-center justify-center gap-2 mb-4">
            <Navigation className="w-3.5 h-3.5" /> You’re on the way
          </div>
          <div className="flex items-center gap-2 text-[11px] text-green-400">
            <span className="live-dot" /> 2 people on the way now
          </div>
          <p className="text-[10px] text-zinc-600 mt-6 leading-relaxed">Priya just got a notification:<br /><span className="text-zinc-400">“You’re on the way to her room.”</span></p>
        </div>
      </div>
    ),
  },
  {
    id: 'meet',
    label: 'Meet IRL',
    title: 'The whole point: you actually meet.',
    caption: 'You sit down across from a real person at a real table. The room expires, the chat is deleted. Nothing to scroll back through — the value was offline.',
    render: () => (
      <div className="h-full flex flex-col items-center justify-center px-7 text-center">
        <div className="text-5xl mb-5">🤝</div>
        <h2 className="display text-xl font-light mb-2">You met Priya.</h2>
        <p className="text-[11px] text-zinc-500 leading-relaxed mb-6">Third Wave Coffee, Koramangala.<br />The room has expired. The chat is gone.</p>
        <div className="w-full card p-3">
          <p className="text-[9px] text-zinc-600 uppercase tracking-widest mb-1.5">Optional</p>
          <p className="text-[11px] text-zinc-300">Save Priya privately — she isn’t notified.</p>
        </div>
      </div>
    ),
  },
  {
    id: 'recap',
    label: 'Recap & loop',
    title: 'Close the loop. Restart tomorrow.',
    caption: 'An evening recap and a 9am morning pulse form the habit loop — gentle nudges, never a feed. The streak rewards showing up, not scrolling.',
    render: () => (
      <div className="h-full flex flex-col items-center justify-center px-7 text-center">
        <div className="w-full card p-4 mb-4 text-left">
          <div className="flex items-center gap-2 mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-green-400" />
            <span className="text-[10px] font-semibold">NearNow</span>
            <span className="text-[9px] text-zinc-600 ml-auto">now</span>
          </div>
          <p className="text-[11px] text-zinc-200 font-medium">That’s a wrap on today 🌙</p>
          <p className="text-[10px] text-zinc-500">You joined 1 room and met someone new. See you tomorrow.</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#141416] border border-[#232328]">
          <Flame className="w-4 h-4 text-amber-400" />
          <span className="text-[11px] font-semibold">3-day streak</span>
        </div>
        <p className="text-[10px] text-zinc-600 mt-6">Morning pulse fires at 9:00 — and the loop begins again.</p>
      </div>
    ),
  },
];
