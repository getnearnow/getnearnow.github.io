import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Coffee, Users, Clock, ChevronDown, ShieldCheck } from 'lucide-react';
import GlobeCanvas from '@/components/ui/GlobeCanvas';
import Navbar from '@/components/landing/Navbar';
import PulseRadar from '@/components/illustrations/PulseRadar';
import NodeCluster from '@/components/illustrations/NodeCluster';
import TimeWindow from '@/components/illustrations/TimeWindow';
import NoFeedIllustration from '@/components/illustrations/NoFeedIllustration';
import MapWayfind from '@/components/illustrations/MapWayfind';

const FAQS = [
  {
    q: 'How is this different from a dating app?',
    a: 'NearNow is for short, in-person professional or social meetups — a coffee chat, a study session, a lunch. No swiping, no DMs, no profiles to scroll. You go active, find a room nearby, show up.',
  },
  {
    q: 'How does the location work?',
    a: 'You share your location only while you choose to be Active. We convert it to a ~150m geohash on your device — your raw coordinates never reach our server. Turn off Active and it disappears.',
  },
  {
    q: 'Where does the chat go?',
    a: 'Inside the room, until the room expires (15 minutes to 3 hours). Then it is deleted. There are no DMs and no message history outside a room.',
  },
  {
    q: 'Is this safe?',
    a: 'Every meeting is opt-in, in a public place. Verified badges (work email, student email, LinkedIn) help you decide. Block and report are one tap. Every report is read within 24 hours.',
  },
  {
    q: 'Do I need to install anything?',
    a: 'No. NearNow is a Progressive Web App — open it in your browser, optionally add it to your home screen. Works on Android and iOS.',
  },
  {
    q: 'Why is it only in Bengaluru?',
    a: 'A hyperlocal network only works with density. We are launching at one venue at a time, in one city, to make sure show-ups actually happen. Other cities are next.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen">

      {/* Nav */}
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 sm:pt-40 lg:pt-48 pb-24 lg:pb-32 px-6 sm:px-10 lg:px-16 max-w-[1400px] mx-auto overflow-hidden">

        {/* Cinematic 3D globe — behind hero text on mobile, beside it on desktop */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none aspect-square select-none
                     top-1/2 -translate-y-1/2
                     right-[-35%] sm:right-[-22%] lg:right-[-8%] xl:right-[-2%]
                     w-[560px] sm:w-[720px] lg:w-[860px] xl:w-[980px]
                     opacity-40 sm:opacity-55 lg:opacity-90
                     [mask-image:radial-gradient(circle_at_center,black_55%,transparent_85%)]
                     [-webkit-mask-image:radial-gradient(circle_at_center,black_55%,transparent_85%)]"
        >
          <GlobeCanvas />
        </div>

        <div className="relative z-10 animate-fade-up lg:max-w-[60%]">
          <p className="eyebrow mb-8">Bengaluru · live</p>
          <h1 className="hero-text text-[clamp(2.75rem,9vw,9rem)] mb-10 lg:mb-12">
            Find someone <em className="text-green-400 not-italic">nearby</em>,<br />
            before the coffee goes cold.
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl text-zinc-400 max-w-3xl leading-relaxed mb-12">
            Hyperlocal, real-time, gone by evening. No feed, no followers, no algorithm —
            just people, proximity, and a reason to step away from the screen.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => navigate('/auth')} className="btn-primary btn-large">
              Get started <ArrowRight className="w-5 h-5" />
            </button>
            <a href="#how" className="btn-ghost btn-large">How it works</a>
          </div>
        </div>

      </section>

      {/* Live coverage marquee tape */}
      <AreaMarquee />

      {/* How it works */}
      <section id="how" className="py-24 px-6 border-t border-[#232328]/60">
        <div className="max-w-6xl mx-auto">
          <p className="eyebrow mb-4">Three steps</p>
          <h2 className="hero-text text-4xl sm:text-5xl mb-16 max-w-2xl">
            Open. Find. Meet. <span className="text-zinc-500">In under sixty seconds.</span>
          </h2>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { Illo: PulseRadar, n: '01', title: 'Go active', body: 'One tap shares your geohash for as long as you choose. Turn it off and you vanish.' },
              { Illo: NodeCluster, n: '02', title: 'Find a room', body: 'Coffee chat, lunch, study session, networking. Created by real people, near you, right now.' },
              { Illo: TimeWindow, n: '03', title: 'Meet, fast', body: 'Rooms expire in 15 minutes to 3 hours. The chat disappears with the room.' },
            ].map((step) => (
              <div
                key={step.n}
                className="card p-6 hover:border-zinc-700 transition-all duration-500 ease-hospitality overflow-hidden relative"
              >
                <div className="aspect-square w-full max-w-[180px] mx-auto mb-4 -mt-2">
                  <step.Illo className="w-full h-full" />
                </div>
                <div className="flex items-baseline justify-between mb-2">
                  <h3 className="display text-2xl font-light">{step.title}</h3>
                  <span className="display text-3xl text-zinc-700 font-light">{step.n}</span>
                </div>
                <p className="text-sm text-zinc-500 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we are not */}
      <section id="manifesto" className="py-24 px-6 border-t border-[#232328]/60 bg-[#0d0d10]">
        <div className="max-w-3xl mx-auto text-center">
          <p className="eyebrow mb-4">A short manifesto</p>
          <h2 className="hero-text text-4xl sm:text-5xl mb-6">
            Everything we deliberately don't do.
          </h2>
          <div className="mx-auto max-w-md mb-10 opacity-80">
            <NoFeedIllustration className="w-full h-auto" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm">
            {[
              'No persistent DMs',
              'No public profiles',
              'No infinite feed',
              'No algorithmic ranking',
              'No background tracking',
              'No followers, no likes',
              'No stories, no reels',
              'No ads, ever',
            ].map((item) => (
              <div key={item} className="py-3 px-4 rounded-xl border border-[#232328] text-zinc-400">
                {item}
              </div>
            ))}
          </div>
          <p className="text-zinc-500 text-sm mt-10 leading-relaxed max-w-xl mx-auto">
            We're not trying to replace your social life. We're trying to get you out of your apartment for thirty minutes, with someone interesting.
          </p>
        </div>
      </section>

      {/* Sample room teaser */}
      <section id="room-preview" className="py-24 px-6 border-t border-[#232328]/60">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="eyebrow mb-4">What a room looks like</p>
            <h2 className="hero-text text-4xl sm:text-5xl mb-6">
              Specific. Short.<br />Within walking distance.
            </h2>
            <p className="text-zinc-400 leading-relaxed mb-6">
              A room is one activity, one host, one time window. You tap, you walk, you meet. The chat helps you find each other. When the timer runs out, the room dissolves.
            </p>
            <ul className="space-y-2 text-sm text-zinc-500">
              <li className="flex gap-2"><ShieldCheck className="w-4 h-4 text-green-400 shrink-0 mt-0.5" /> Hosts can be work-, student-, or LinkedIn-verified</li>
              <li className="flex gap-2"><ShieldCheck className="w-4 h-4 text-green-400 shrink-0 mt-0.5" /> Vibe tags signal whether it's chatty or focused</li>
              <li className="flex gap-2"><ShieldCheck className="w-4 h-4 text-green-400 shrink-0 mt-0.5" /> Block or report anyone in one tap</li>
            </ul>
          </div>

          {/* Map backdrop + Sample card */}
          <div className="relative aspect-square sm:aspect-[4/3] md:aspect-square rounded-2xl overflow-hidden border border-[#232328]">
            <div className="absolute inset-0">
              <MapWayfind className="w-full h-full" />
            </div>
            <div className="absolute inset-0 flex items-end p-4 sm:p-6">
              <div className="card p-5 shadow-2xl shadow-green-400/10 backdrop-blur-sm bg-[#141416]/95 w-full">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">☕</span>
                    <span className="font-semibold text-sm">Quick coffee + sync</span>
                  </div>
                  <span className="text-[10px] text-zinc-600 font-mono">280m</span>
                </div>
                <p className="text-xs text-zinc-500 mb-3">Priya · ✓ Work verified</p>
                <p className="text-xs text-zinc-400 italic mb-3">"Working on a B2B SaaS, would love an outside perspective"</p>
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-400/10 text-green-300 border border-green-400/20">chatty</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/20">product</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-600 pt-3 border-t border-[#232328]">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 47m</span>
                  <span className="flex items-center gap-1"><Users className="w-3 h-3" /> 2/6</span>
                  <span className="flex items-center gap-1"><Coffee className="w-3 h-3" /> 4 min walk</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-6 border-t border-[#232328]/60">
        <div className="max-w-3xl mx-auto">
          <p className="eyebrow mb-4">Questions</p>
          <h2 className="hero-text text-4xl sm:text-5xl mb-12">Frequently asked.</h2>

          <div className="space-y-3">
            {FAQS.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={i} className="border-b border-[#232328]">
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="w-full text-left py-5 flex items-center justify-between gap-4 group"
                  >
                    <span className="text-base sm:text-lg display font-light pr-4">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-zinc-500 group-hover:text-zinc-300 transition-transform duration-500 ease-hospitality shrink-0 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-500 ease-hospitality"
                    style={{ maxHeight: open ? '300px' : '0px' }}
                  >
                    <p className="pb-5 text-sm text-zinc-400 leading-relaxed pr-12">{faq.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-6 border-t border-[#232328]/60 bg-[#0d0d10]">
        <div className="max-w-3xl mx-auto text-center">
          <p className="eyebrow mb-6">It only works if you're here</p>
          <h2 className="hero-text text-5xl sm:text-6xl md:text-7xl mb-8">
            Step away from <br />the screen.
          </h2>
          <p className="text-lg text-zinc-400 mb-10 max-w-xl mx-auto">
            Forty seconds to sign up. Then go find someone nearby — before the next meeting,
            before the coffee goes cold.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => navigate('/auth')} className="btn-primary btn-large">
              Sign up free <ArrowRight className="w-5 h-5" />
            </button>
            <button onClick={() => navigate('/auth')} className="btn-ghost btn-large">
              I already have an account
            </button>
          </div>
          <p className="text-xs text-zinc-700 mt-8">
            No password. No credit card. Just an email or LinkedIn.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-[#232328]/60">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-6 text-xs text-zinc-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-3 h-3 text-green-400" />
            <span>NearNow · Bengaluru, India</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/pitch" className="hover:text-green-400 transition-colors">Investors</Link>
            <Link to="/legal/privacy" className="hover:text-zinc-400 transition-colors">Privacy</Link>
            <Link to="/legal/terms" className="hover:text-zinc-400 transition-colors">Terms</Link>
            <a href="mailto:hello@nearnow.app" className="hover:text-zinc-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ---------- AreaMarquee ----------
const BENGALURU_AREAS = [
  'Manyata Tech Park',
  'Bagmane Tech Park',
  'Embassy Tech Village',
  'Embassy GolfLinks',
  'Prestige Tech Park',
  'Pritech Park',
  'RMZ Ecospace',
  'RMZ Infinity',
  'Cessna Business Park',
  'Salarpuria Knowledge City',
  'Brigade Tech Gardens',
  'ITPL Whitefield',
  'Electronic City',
  'Outer Ring Road',
  'HSR Layout',
  'Indiranagar',
  'Koramangala',
  'Bellandur',
  'Marathahalli',
  'Sarjapur Road',
  'Hebbal',
  'Domlur',
  'MG Road',
  'Yeshwantpur',
  'JP Nagar',
  'Whitefield',
];

function AreaMarquee() {
  // Render the list twice so the keyframe (-50% translate) loops seamlessly
  const items = [...BENGALURU_AREAS, ...BENGALURU_AREAS];
  return (
    <div className="relative border-y border-[#232328] bg-[#0d0d10] overflow-hidden marquee-mask">
      {/* LIVE label */}
      <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center gap-2 pl-4 sm:pl-6 pr-5 bg-gradient-to-r from-[#0d0d10] via-[#0d0d10] to-transparent">
        <span className="live-dot" />
        <span className="text-[10px] tracking-[0.25em] uppercase text-green-400 font-semibold">Live</span>
      </div>

      <div className="flex whitespace-nowrap animate-marquee py-4 pl-32">
        {items.map((area, i) => (
          <span
            key={`${area}-${i}`}
            aria-hidden={i >= BENGALURU_AREAS.length}
            className="flex items-center gap-3 pr-8 text-xs text-zinc-400 font-medium tracking-[0.15em] uppercase"
          >
            <span className="w-1 h-1 rounded-full bg-green-400/60 shrink-0" />
            <span>{area}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
