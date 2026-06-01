import { useEffect, useRef, useState, ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin, ArrowRight, ArrowUpRight, Coffee, Clock, Users, Zap,
  TrendingUp, ShieldCheck, Building2, Briefcase, Sparkles, Globe2,
} from 'lucide-react';
import GlobeCanvas from '@/components/ui/GlobeCanvas';

const SLIDE_TITLES = [
  'Cover', 'Problem', 'Insight', 'Solution', 'Product', 'Why now',
  'Market', 'Model', 'Go-to-market', 'Competition', 'Traction', 'Vision', 'The ask',
];
const TOTAL = SLIDE_TITLES.length;

export default function PitchPage() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        });
      },
      { threshold: 0.55 }
    );
    slideRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  function goTo(i: number) {
    const clamped = Math.max(0, Math.min(TOTAL - 1, i));
    slideRefs.current[clamped]?.scrollIntoView({ behavior: 'smooth' });
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); goTo(active + 1); }
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goTo(active - 1); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const register = (i: number) => (el: HTMLElement | null) => { slideRefs.current[i] = el; };

  return (
    <div className="relative bg-[#0a0a0b]">
      {/* Top progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-[#1a1a1d]">
        <div
          className="h-full bg-green-400 transition-all duration-500 ease-hospitality"
          style={{ width: `${((active + 1) / TOTAL) * 100}%` }}
        />
      </div>

      {/* Fixed header */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 sm:px-8 h-14">
        <Link to="/" className="flex items-center gap-2 group">
          <MapPin className="w-4 h-4 text-green-400" />
          <span className="font-bold text-sm tracking-tight group-hover:text-green-400 transition-colors">NearNow</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-mono text-zinc-600 tabular-nums">
            {String(active + 1).padStart(2, '0')} / {TOTAL}
          </span>
          <button onClick={() => navigate('/auth')} className="btn-primary text-xs py-2 px-4">
            Try it
          </button>
        </div>
      </div>

      {/* Right-side dot nav (desktop) */}
      <div className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-2.5">
        {SLIDE_TITLES.map((title, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="group flex items-center gap-2 justify-end"
            aria-label={`Go to ${title}`}
          >
            <span className={`text-[10px] uppercase tracking-widest transition-all duration-300 ${active === i ? 'text-green-400 opacity-100' : 'text-zinc-600 opacity-0 group-hover:opacity-100'}`}>
              {title}
            </span>
            <span className={`rounded-full transition-all duration-300 ${active === i ? 'w-2 h-2 bg-green-400' : 'w-1.5 h-1.5 bg-zinc-700 group-hover:bg-zinc-500'}`} />
          </button>
        ))}
      </div>

      {/* Deck */}
      <div
        ref={containerRef}
        className="h-screen overflow-y-scroll snap-y snap-mandatory scroll-smooth scrollbar-hide"
      >
        {/* 01 — COVER */}
        <Slide index={0} reg={register(0)}>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] sm:w-[1000px] sm:h-[1000px] opacity-40 [mask-image:radial-gradient(circle_at_center,black_40%,transparent_75%)]">
              <GlobeCanvas />
            </div>
          </div>
          <div className="relative z-10 text-center animate-fade-up">
            <p className="eyebrow mb-8">Seed Round · 2026 · Bengaluru</p>
            <div className="flex items-center justify-center gap-3 mb-8">
              <MapPin className="w-8 h-8 sm:w-10 sm:h-10 text-green-400" />
              <span className="display text-5xl sm:text-7xl font-light tracking-tighter">NearNow</span>
            </div>
            <h1 className="hero-text text-2xl sm:text-4xl max-w-3xl mx-auto text-zinc-200">
              The fastest way to meet someone<br className="hidden sm:block" /> worth meeting — <em className="text-green-400 not-italic">right now, near you.</em>
            </h1>
            <p className="text-zinc-500 text-sm mt-10 max-w-md mx-auto">
              Hyperlocal, real-time, IRL-first networking. No feed. No followers. No algorithm.
            </p>
            <div className="mt-12 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.25em] text-zinc-600 animate-pulse">
              Scroll or use arrow keys ↓
            </div>
          </div>
        </Slide>

        {/* 02 — PROBLEM */}
        <Slide index={1} reg={register(1)}>
          <SlideInner eyebrow="01 · The problem">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-4xl">
              We've never been more connected,<br /> or more <em className="text-green-400 not-italic">alone</em>.
            </h2>
            <div className="grid sm:grid-cols-3 gap-5 max-w-5xl">
              <Stat big="1 in 2" label="adults report loneliness — declared a public-health crisis by the U.S. Surgeon General (2023)" />
              <Stat big="~15" label="cigarettes a day — the mortality equivalent of chronic loneliness, per the same advisory" />
              <Stat big="5,000+" label="people in a single tech park you'll likely never have a reason to meet" />
            </div>
            <p className="text-zinc-400 max-w-2xl mt-10 leading-relaxed text-lg">
              Hybrid work erased the office's accidental hallway connections. And every tool we have is
              the wrong shape: <span className="text-zinc-200">LinkedIn is async and performative</span>,
              <span className="text-zinc-200"> Meetup is scheduled weeks out</span>,
              <span className="text-zinc-200"> dating apps are romantic</span>. None answer the only question
              that matters in the moment: <em className="text-green-400 not-italic">who interesting is near me, in the next 30 minutes?</em>
            </p>
          </SlideInner>
        </Slide>

        {/* 03 — INSIGHT */}
        <Slide index={2} reg={register(2)}>
          <SlideInner eyebrow="02 · The insight">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-4xl">
              Proximity is the most<br /> <em className="text-green-400 not-italic">underused asset</em> in your professional life.
            </h2>
            <p className="text-zinc-400 max-w-2xl leading-relaxed text-lg sm:text-xl">
              The right people are already within <span className="text-zinc-100">500 metres</span> of you — at lunch,
              between meetings, at the same cafe, on the same campus. The barrier was never supply.
              It's the absence of a <span className="text-green-400">low-stakes, real-time signal</span> that says
              "I'm open, I'm here, for the next hour."
            </p>
            <p className="text-zinc-500 max-w-2xl leading-relaxed mt-6">
              NearNow is that signal — and nothing more. It exists to get you off the screen and into a chair
              across from someone, then it disappears.
            </p>
          </SlideInner>
        </Slide>

        {/* 04 — SOLUTION */}
        <Slide index={3} reg={register(3)}>
          <SlideInner eyebrow="03 · The solution">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-4xl">
              NearNow turns proximity<br /> into <em className="text-green-400 not-italic">serendipity</em>.
            </h2>
            <div className="grid sm:grid-cols-2 gap-x-12 gap-y-5 max-w-4xl">
              {[
                ['Hyperlocal', 'A 150m geohash, not raw GPS. You see rooms within walking distance.'],
                ['Real-time', 'Rooms exist for 15 minutes to 3 hours. What you see is happening now.'],
                ['Ephemeral', 'No history, no DMs, no profiles to browse. The chat dies with the room.'],
                ['IRL-first', 'Every feature pushes toward an actual face-to-face meeting, fast.'],
              ].map(([h, b]) => (
                <div key={h} className="flex gap-3">
                  <Zap className="w-5 h-5 text-green-400 shrink-0 mt-1" />
                  <div>
                    <p className="display text-xl font-light mb-1">{h}</p>
                    <p className="text-sm text-zinc-500 leading-relaxed">{b}</p>
                  </div>
                </div>
              ))}
            </div>
          </SlideInner>
        </Slide>

        {/* 05 — PRODUCT / HOW */}
        <Slide index={4} reg={register(4)}>
          <SlideInner eyebrow="04 · Product">
            <h2 className="hero-text text-4xl sm:text-6xl mb-12 max-w-3xl">
              Open. Find. Meet. <span className="text-zinc-500">Under sixty seconds.</span>
            </h2>
            <div className="grid sm:grid-cols-3 gap-5 max-w-5xl">
              {[
                { icon: MapPin, n: '01', t: 'Go active', b: 'One tap shares your geohash for as long as you choose. Turn it off and you vanish.' },
                { icon: Users, n: '02', t: 'Find a room', b: 'Coffee, lunch, study, coworking — real people, near you, with vibe tags and an icebreaker.' },
                { icon: Clock, n: '03', t: 'Meet, fast', b: `"On the way" pings, walking-time badges, ephemeral chat. Then it is gone by evening.` },
              ].map((s) => (
                <div key={s.n} className="card p-6">
                  <div className="flex items-baseline justify-between mb-5">
                    <s.icon className="w-6 h-6 text-green-400" />
                    <span className="display text-3xl text-zinc-700 font-light">{s.n}</span>
                  </div>
                  <p className="display text-2xl font-light mb-2">{s.t}</p>
                  <p className="text-sm text-zinc-500 leading-relaxed">{s.b}</p>
                </div>
              ))}
            </div>
          </SlideInner>
        </Slide>

        {/* 06 — WHY NOW */}
        <Slide index={5} reg={register(5)}>
          <SlideInner eyebrow="05 · Why now">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-3xl">
              Four curves are <em className="text-green-400 not-italic">crossing</em>.
            </h2>
            <div className="grid sm:grid-cols-2 gap-5 max-w-4xl">
              {[
                { icon: ShieldCheck, h: 'Loneliness is now policy', b: 'The WHO convened a Commission on Social Connection (2023). Loneliness is officially a health emergency — and there\'s no product built for the in-person fix.' },
                { icon: Sparkles, h: 'The anti-feed backlash', b: 'Gen Z is fatigued by performative, algorithmic, infinite-scroll social. "No feed, no followers" is a feature, not a gap.' },
                { icon: Building2, h: 'The hybrid weak-tie vacuum', b: 'Return-to-office is partial and chaotic. The serendipity the office used to manufacture is simply gone — for hundreds of millions of knowledge workers.' },
                { icon: Globe2, h: 'Frictionless distribution', b: 'PWA + ubiquitous geolocation means no app-store gate, instant install, one-tap location. India\'s ~5.8M developers — the world\'s largest base — are the perfect beachhead.' },
              ].map((c) => (
                <div key={c.h} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-400/10 border border-green-400/20 flex items-center justify-center shrink-0">
                    <c.icon className="w-4 h-4 text-green-400" />
                  </div>
                  <div>
                    <p className="font-semibold mb-1">{c.h}</p>
                    <p className="text-sm text-zinc-500 leading-relaxed">{c.b}</p>
                  </div>
                </div>
              ))}
            </div>
          </SlideInner>
        </Slide>

        {/* 07 — MARKET */}
        <Slide index={6} reg={register(6)}>
          <SlideInner eyebrow="06 · Market">
            <h2 className="hero-text text-4xl sm:text-6xl mb-12 max-w-3xl">
              A wedge into the<br /><em className="text-green-400 not-italic">connection economy</em>.
            </h2>
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl">
              {/* Concentric TAM/SAM/SOM */}
              <div className="relative aspect-square max-w-sm mx-auto w-full">
                <Ring size="100%" label="TAM" value="$300B+" sub="Global connection economy" tone="border-zinc-700 text-zinc-400" pos="items-start pt-6" />
                <Ring size="72%" label="SAM" value="150M" sub="Urban knowledge workers + students in dense tech metros" tone="border-green-400/30 text-green-300/80" pos="items-start pt-6" />
                <Ring size="42%" label="SOM" value="12M" sub="India tier-1 + 3 global hubs (3-yr)" tone="border-green-400/60 text-green-300" pos="items-center" center />
              </div>

              <div className="space-y-6">
                <MarketRow t="TAM — $300B+" b="Professional networking + live events + the emerging social-wellness category. LinkedIn alone runs ~$16B ARR; Meetup, Eventbrite, Bumble and the loneliness-economy sit alongside." />
                <MarketRow t="SAM — ~150M people" b="Urban professionals and students in high-density global tech corridors who would plausibly use real-time, in-person discovery." />
                <MarketRow t="SOM — ~12M (3-year)" b="India tier-1 cities plus three global tech hubs. Beachhead: Bengaluru — ~1.5M IT professionals + ~0.5M students = ~2M addressable in one city." highlight />
                <p className="text-[10px] text-zinc-600">TAM/SAM/SOM are illustrative top-down + bottoms-up estimates for fundraising discussion, not audited figures.</p>
              </div>
            </div>
          </SlideInner>
        </Slide>

        {/* 08 — MODEL */}
        <Slide index={7} reg={register(7)}>
          <SlideInner eyebrow="07 · Business model">
            <h2 className="hero-text text-4xl sm:text-6xl mb-4 max-w-3xl">
              Three streams. <em className="text-green-400 not-italic">Zero ads.</em>
            </h2>
            <p className="text-zinc-500 max-w-2xl mb-10 leading-relaxed">
              We sell presence, never attention. An ad model would betray the entire premise — so we don't have one.
            </p>
            <div className="grid sm:grid-cols-3 gap-5 max-w-5xl">
              <ModelCard icon={Zap} h="Consumer premium" price="₹299 / mo"
                b="Wider radius, recurring rooms, priority visibility, saved-people notes."
                math="Illustrative: 200K MAU × 5% × ₹299 ≈ ₹3M / mo" />
              <ModelCard icon={Building2} h="Venue & coworking" price="B2B SaaS"
                b="Cafes, coworking spaces and campuses pay to host official rooms and be discovered by nearby actives."
                math="Land-and-expand across a city's third places" />
              <ModelCard icon={Briefcase} h="Recruiter / talent" price="Seat-based"
                b="Companies host verified hiring rooms — real candidates, in person, no inbox spam."
                math="High-margin, ties to India's tech-hiring engine" />
            </div>
          </SlideInner>
        </Slide>

        {/* 09 — GTM */}
        <Slide index={8} reg={register(8)}>
          <SlideInner eyebrow="08 · Go-to-market">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-3xl">
              Density first.<br /> <span className="text-zinc-500">Geography second.</span>
            </h2>
            <div className="max-w-4xl space-y-6">
              <p className="text-zinc-400 text-lg leading-relaxed">
                A hyperlocal network is worthless at 1% density and magic at 20%. So we don't launch a city —
                we saturate <span className="text-green-400">one venue</span> at a time.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch gap-3">
                {[
                  ['1 venue', 'Manyata / DSCE anchor. Ambassador-led. Prove show-up rate >60%.'],
                  ['1 corridor', 'Adjacent venues on the same tech-park / campus cluster.'],
                  ['1 city', 'Bengaluru tech belt — ORR, Whitefield, Koramangala, E-City.'],
                  ['N hubs', 'Tier-1 India, then global tech metros.'],
                ].map(([h, b], i) => (
                  <div key={h} className="flex-1 card p-4 relative">
                    <span className="display text-2xl text-green-400 font-light">{h}</span>
                    <p className="text-xs text-zinc-500 mt-2 leading-relaxed">{b}</p>
                    {i < 3 && <ArrowRight className="hidden sm:block w-4 h-4 text-zinc-700 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />}
                  </div>
                ))}
              </div>
              <p className="text-zinc-500 leading-relaxed">
                <span className="text-zinc-300">North-star metric:</span> median <em className="text-green-400 not-italic">show-up time</em> — minutes from
                opening the app to meeting someone IRL. Zero paid acquisition until referral density compounds.
              </p>
            </div>
          </SlideInner>
        </Slide>

        {/* 10 — COMPETITION */}
        <Slide index={9} reg={register(9)}>
          <SlideInner eyebrow="09 · Competition">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-3xl">
              Everyone owns a corner.<br /> <em className="text-green-400 not-italic">Real-time + IRL is empty.</em>
            </h2>
            <div className="relative w-full max-w-2xl aspect-[4/3] mx-auto border border-[#232328] rounded-2xl">
              {/* Axis labels */}
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0a0a0b] px-2 text-[10px] uppercase tracking-widest text-zinc-500">In person</span>
              <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[#0a0a0b] px-2 text-[10px] uppercase tracking-widest text-zinc-500">Online</span>
              <span className="absolute top-1/2 -left-3 -translate-y-1/2 -rotate-90 bg-[#0a0a0b] px-2 text-[10px] uppercase tracking-widest text-zinc-500">Scheduled</span>
              <span className="absolute top-1/2 -right-5 -translate-y-1/2 rotate-90 bg-[#0a0a0b] px-2 text-[10px] uppercase tracking-widest text-zinc-500">Real-time</span>
              {/* Crosshair */}
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-dashed border-[#232328]" /></div>
              <div className="absolute inset-0 flex justify-center"><div className="h-full border-l border-dashed border-[#232328]" /></div>
              {/* Players */}
              <Player name="LinkedIn" x="22%" y="78%" />
              <Player name="Meetup" x="26%" y="24%" />
              <Player name="Timeleft" x="40%" y="32%" />
              <Player name="Dating apps" x="62%" y="70%" />
              <Player name="Discord" x="16%" y="62%" />
              <Player name="NearNow" x="74%" y="22%" highlight />
            </div>
            <p className="text-zinc-500 text-sm mt-8 max-w-xl">
              Incumbents are async, online, or scheduled. The top-right quadrant — <span className="text-green-400">spontaneous, in-person, right now</span> — is unclaimed because no one has solved the real-time density problem. That's the wedge.
            </p>
          </SlideInner>
        </Slide>

        {/* 11 — TRACTION */}
        <Slide index={10} reg={register(10)}>
          <SlideInner eyebrow="10 · Traction">
            <h2 className="hero-text text-4xl sm:text-6xl mb-10 max-w-3xl">
              The product is <em className="text-green-400 not-italic">built</em>. We're funding density.
            </h2>
            <div className="grid sm:grid-cols-2 gap-x-12 gap-y-4 max-w-4xl mb-10">
              {[
                'Full PWA shipped — auth, hyperlocal rooms, ephemeral chat, web push',
                'Safety system — verification, block, report, admin moderation queue',
                'Retention loops — streaks, recurring rooms, referrals, day-end recap',
                'Conversion mechanics — vibe tags, icebreakers, walking-time, "on the way"',
                'Privacy-by-design — client-side geohashing, DPDP-compliant, zero ad tracking',
                'Launch-ready — Vercel + Railway + Supabase + Redis, CI/CD and tests in place',
              ].map((t) => (
                <div key={t} className="flex gap-3 items-start">
                  <span className="text-green-400 mt-0.5">✓</span>
                  <span className="text-sm text-zinc-400 leading-relaxed">{t}</span>
                </div>
              ))}
            </div>
            <div className="card p-5 max-w-xl flex items-center gap-4">
              <TrendingUp className="w-6 h-6 text-green-400 shrink-0" />
              <p className="text-sm text-zinc-400 leading-relaxed">
                Pre-launch. The raise funds the one thing code can't manufacture:
                <span className="text-zinc-100"> repeatable, in-person show-up density</span> at a real venue.
              </p>
            </div>
          </SlideInner>
        </Slide>

        {/* 12 — VISION */}
        <Slide index={11} reg={register(11)}>
          <SlideInner eyebrow="11 · Vision">
            <h2 className="hero-text text-4xl sm:text-7xl mb-10 max-w-4xl">
              The <em className="text-green-400 not-italic">serendipity layer</em><br /> for the physical world.
            </h2>
            <p className="text-zinc-400 max-w-2xl leading-relaxed text-lg sm:text-xl">
              Start with professionals meeting professionals in tech corridors. Then: anyone, anywhere,
              with a reason to connect in person, right now — founders, students, travellers, neighbours.
            </p>
            <p className="text-zinc-500 max-w-2xl leading-relaxed mt-6">
              LinkedIn owns your professional past. NearNow owns your <span className="text-green-400">next thirty minutes</span>.
              We're building the protocol for being present.
            </p>
          </SlideInner>
        </Slide>

        {/* 13 — ASK */}
        <Slide index={12} reg={register(12)}>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -bottom-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] opacity-25 [mask-image:radial-gradient(circle_at_center,black_30%,transparent_70%)]">
              <GlobeCanvas />
            </div>
          </div>
          <SlideInner eyebrow="12 · The ask">
            <h2 className="hero-text text-5xl sm:text-7xl mb-8 max-w-3xl">
              Raising <em className="text-green-400 not-italic">$1M</em> pre-seed.
            </h2>
            <div className="grid sm:grid-cols-3 gap-4 max-w-4xl mb-10">
              {[
                ['~50%', 'Density & growth', 'Bengaluru ambassador program, on-the-ground activation across 3 anchor venues.'],
                ['~30%', 'Trust & safety', 'Verification, moderation, the team that keeps strangers-meeting-strangers safe.'],
                ['~20%', 'Two-city expansion', 'A second metro once show-up density is proven repeatable.'],
              ].map(([pct, h, b]) => (
                <div key={h} className="card p-5">
                  <p className="display text-3xl text-green-400 font-light mb-1">{pct}</p>
                  <p className="font-semibold text-sm mb-1.5">{h}</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
            <p className="text-zinc-400 max-w-2xl leading-relaxed">
              <span className="text-zinc-100">Goal for the round:</span> prove repeatable, double-digit show-up density
              across three venues — the unlock for a Seed and a multi-city rollout.
            </p>
            <div className="flex flex-wrap gap-3 mt-10">
              <a href="mailto:founders@nearnow.app" className="btn-primary btn-large">
                Back us <ArrowUpRight className="w-5 h-5" />
              </a>
              <button onClick={() => navigate('/auth')} className="btn-ghost btn-large">
                <Coffee className="w-4 h-4" /> Try the product
              </button>
            </div>
            <p className="text-xs text-zinc-700 mt-8">
              founders@nearnow.app · Bengaluru, India
            </p>
          </SlideInner>
        </Slide>
      </div>
    </div>
  );
}

// ---------- helpers ----------

function Slide({ index, reg, children }: { index: number; reg: (el: HTMLElement | null) => void; children: ReactNode }) {
  return (
    <section
      ref={reg}
      data-index={index}
      className="relative h-screen snap-start flex items-center justify-center px-5 sm:px-10 lg:px-20 overflow-hidden"
    >
      {children}
    </section>
  );
}

function SlideInner({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto animate-fade-up">
      <p className="eyebrow mb-6">{eyebrow}</p>
      {children}
    </div>
  );
}

function Stat({ big, label }: { big: string; label: string }) {
  return (
    <div className="card p-5">
      <p className="display text-4xl sm:text-5xl font-light text-green-400 mb-2">{big}</p>
      <p className="text-xs text-zinc-500 leading-relaxed">{label}</p>
    </div>
  );
}

function MarketRow({ t, b, highlight }: { t: string; b: string; highlight?: boolean }) {
  return (
    <div className={`pl-4 border-l-2 ${highlight ? 'border-green-400' : 'border-[#232328]'}`}>
      <p className={`font-semibold text-sm mb-1 ${highlight ? 'text-green-300' : 'text-zinc-200'}`}>{t}</p>
      <p className="text-xs text-zinc-500 leading-relaxed">{b}</p>
    </div>
  );
}

function Ring({ size, label, value, sub, tone, pos, center }: {
  size: string; label: string; value: string; sub: string; tone: string; pos: string; center?: boolean;
}) {
  return (
    <div
      className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border ${tone} flex flex-col ${pos} ${center ? 'justify-center' : ''} text-center`}
      style={{ width: size, height: size }}
    >
      <div className={center ? '' : 'px-2'}>
        <p className="text-[10px] uppercase tracking-widest opacity-70">{label}</p>
        <p className="display text-xl sm:text-2xl font-light leading-none my-0.5">{value}</p>
        {center && <p className="text-[9px] opacity-60 leading-tight mt-1 max-w-[120px] mx-auto">{sub}</p>}
      </div>
    </div>
  );
}

function ModelCard({ icon: Icon, h, price, b, math }: { icon: typeof Zap; h: string; price: string; b: string; math: string }) {
  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="w-9 h-9 rounded-xl bg-green-400/10 border border-green-400/20 flex items-center justify-center">
          <Icon className="w-4 h-4 text-green-400" />
        </div>
        <span className="text-[10px] uppercase tracking-widest text-green-400">{price}</span>
      </div>
      <p className="font-semibold mb-1.5">{h}</p>
      <p className="text-xs text-zinc-500 leading-relaxed mb-3 flex-1">{b}</p>
      <p className="text-[10px] text-zinc-600 pt-3 border-t border-[#232328]">{math}</p>
    </div>
  );
}

function Player({ name, x, y, highlight }: { name: string; x: string; y: string; highlight?: boolean }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5"
      style={{ left: x, top: y }}
    >
      <span className={`rounded-full ${highlight ? 'w-3 h-3 bg-green-400 animate-pulse' : 'w-2 h-2 bg-zinc-600'}`} />
      <span className={`text-xs whitespace-nowrap ${highlight ? 'text-green-400 font-semibold' : 'text-zinc-500'}`}>{name}</span>
    </div>
  );
}
