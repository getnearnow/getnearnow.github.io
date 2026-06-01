import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Users, Clock, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import api from '@/lib/api';
import InterestPicker from '@/components/ui/InterestPicker';

const STEPS = ['welcome', 'how-it-works', 'interests', 'safety'] as const;
type Step = typeof STEPS[number];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuthStore();
  const [step, setStep] = useState<Step>('welcome');
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [saving, setSaving] = useState(false);

  function next() {
    const idx = STEPS.indexOf(step);
    if (idx < STEPS.length - 1) setStep(STEPS[idx + 1]);
  }

  async function finish() {
    setSaving(true);
    try {
      const { data } = await api.patch('/users/settings', { interests, onboarded: true });
      updateUser(data.user);
      navigate('/home');
    } catch {
      navigate('/home');
    } finally {
      setSaving(false);
    }
  }

  const progress = ((STEPS.indexOf(step) + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">

      {/* Progress */}
      <div className="h-1 bg-[#232328] rounded-full overflow-hidden mb-8">
        <div className="h-full bg-green-400 transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex-1 flex flex-col justify-center page-enter">

        {step === 'welcome' && (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-green-400/10 border border-green-400/30 flex items-center justify-center mb-6 mx-auto">
              <MapPin className="w-7 h-7 text-green-400" />
            </div>
            <h1 className="text-2xl font-bold mb-3">Welcome to NearNow.</h1>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-xs mx-auto">
              The only networking app that wants you to <span className="text-zinc-200 font-medium">leave the app</span>.
            </p>
            <button onClick={next} className="btn-primary mt-10 w-full">
              Show me how <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'how-it-works' && (
          <div>
            <h1 className="text-xl font-bold mb-2">How it works</h1>
            <p className="text-zinc-500 text-sm mb-8">Three things. No feed, no followers.</p>

            <div className="space-y-5">
              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Go Active</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">Share your location for as long as you want to be found. Turn off anytime.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Find a room</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">Coffee chat, lunch, study session — created by real people, near you, right now.</p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-9 h-9 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Meet IRL — fast</p>
                  <p className="text-xs text-zinc-500 leading-relaxed">Rooms expire in 15 min to 3 hours. The chat disappears with the room.</p>
                </div>
              </div>
            </div>

            <button onClick={next} className="btn-primary mt-10 w-full">
              Got it <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'interests' && (
          <div>
            <h1 className="text-xl font-bold mb-2">What's your jam?</h1>
            <p className="text-zinc-500 text-sm mb-6">Pick up to 8. We'll surface rooms that match.</p>
            <InterestPicker selected={interests} onChange={setInterests} />
            <p className="text-xs text-zinc-700 mt-4">{interests.length}/8 selected</p>
            <button onClick={next} className="btn-primary mt-10 w-full">
              {interests.length === 0 ? 'Skip for now' : 'Looks good'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'safety' && (
          <div>
            <div className="w-12 h-12 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mb-5">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <h1 className="text-xl font-bold mb-2">A few ground rules</h1>
            <p className="text-zinc-500 text-sm mb-6">NearNow only works if it stays safe.</p>

            <ul className="space-y-3 text-sm text-zinc-300">
              <li className="flex gap-3"><span className="text-green-400">✓</span> Meet only in <strong>public places</strong> — cafes, parks, common areas.</li>
              <li className="flex gap-3"><span className="text-green-400">✓</span> Trust your gut. Leave any room that feels off.</li>
              <li className="flex gap-3"><span className="text-green-400">✓</span> Block or report anyone — we read every report within 24h.</li>
              <li className="flex gap-3"><span className="text-green-400">✓</span> Your location is never stored as raw coordinates.</li>
            </ul>

            <button onClick={finish} disabled={saving} className="btn-primary mt-10 w-full">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <>I'm in <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
