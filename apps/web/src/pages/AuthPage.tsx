import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowRight, Linkedin, Loader2, MapPin } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { User } from '@/types';

type Step = 'email' | 'otp' | 'profile';

export default function AuthPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [searchParams] = useSearchParams();
  const referralCode = useMemo(() => searchParams.get('ref')?.toUpperCase() ?? null, [searchParams]);

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/otp/send', { email });
      setStep('otp');
      toast.success('Code sent to ' + email);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      toast.error(msg ?? 'Failed to send code');
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<{ token: string; user: User }>('/auth/otp/verify', {
        email, otp, ...(referralCode ? { referral_code: referralCode } : {}),
      });
      if (!data.user.display_name || data.user.display_name === email.split('@')[0]) {
        setAuth(data.token, data.user);
        setStep('profile');
      } else {
        setAuth(data.token, data.user);
        navigate('/home');
      }
    } catch {
      toast.error('Invalid code. Check and try again.');
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!displayName.trim()) { navigate('/home'); return; }
    setLoading(true);
    try {
      const { data } = await api.patch<{ user: User }>('/auth/profile', { display_name: displayName });
      useAuthStore.getState().updateUser(data.user);
      navigate('/home');
    } catch {
      navigate('/home');
    } finally {
      setLoading(false);
    }
  }

  function handleLinkedIn() {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/linkedin`;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <MapPin className="w-6 h-6 text-green-400" />
            <span className="text-xl font-bold tracking-tight">NearNow</span>
          </div>
          <p className="text-zinc-500 text-sm leading-relaxed">
            Hyperlocal. Real-time. Gone by evening.
          </p>
          {referralCode && (
            <p className="text-[10px] text-green-400 mt-2 font-mono">
              Invited with code {referralCode}
            </p>
          )}
        </div>

        {/* Email step */}
        {step === 'email' && (
          <div className="page-enter">
            <form onSubmit={sendOtp} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-400 uppercase tracking-widest mb-2 block">
                  Your email
                </label>
                <input
                  type="email"
                  className="input text-base"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send code <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#232328]" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-[#0a0a0b] px-3 text-xs text-zinc-600">or</span>
              </div>
            </div>

            <button onClick={handleLinkedIn} className="btn-ghost w-full">
              <Linkedin className="w-4 h-4 text-[#0077b5]" />
              Continue with LinkedIn
            </button>

            <p className="text-center text-xs text-zinc-600 mt-6">
              No passwords. No feeds. Just people nearby.
            </p>
          </div>
        )}

        {/* OTP step */}
        {step === 'otp' && (
          <div className="page-enter">
            <div className="text-center mb-6">
              <p className="text-zinc-300 text-sm">We sent a 6-digit code to</p>
              <p className="text-green-400 font-medium text-sm mt-1">{email}</p>
            </div>
            <form onSubmit={verifyOtp} className="space-y-4">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                className="input text-center text-2xl tracking-[0.5em] font-mono"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                autoFocus
              />
              <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Verify <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
            <button
              onClick={() => { setStep('email'); setOtp(''); }}
              className="w-full text-center text-xs text-zinc-600 mt-4 hover:text-zinc-400"
            >
              Use a different email
            </button>
          </div>
        )}

        {/* Profile step */}
        {step === 'profile' && (
          <div className="page-enter">
            <div className="text-center mb-6">
              <p className="text-zinc-300 text-sm">What should people call you?</p>
            </div>
            <form onSubmit={saveProfile} className="space-y-4">
              <input
                type="text"
                className="input text-base"
                placeholder="Your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                autoFocus
              />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Let's go <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
