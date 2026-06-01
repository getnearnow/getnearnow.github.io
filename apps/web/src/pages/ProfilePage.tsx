import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Loader2, CheckCircle, Briefcase, GraduationCap, Linkedin, LogOut, Settings as SettingsIcon, Repeat, Bookmark } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useLocationStore } from '@/store/location';
import api from '@/lib/api';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import StreakBadge from '@/components/profile/StreakBadge';
import ReferralCard from '@/components/profile/ReferralCard';
import { useStreak } from '@/hooks/useStreak';
import { requestPushPermission, unsubscribePush } from '@/lib/push';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuthStore();
  const { deactivate } = useLocationStore();

  const [displayName, setDisplayName] = useState(user?.display_name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [workEmail, setWorkEmail] = useState('');
  const [workLoading, setWorkLoading] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(Notification.permission === 'granted');
  const streak = useStreak();

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/auth/profile', { display_name: displayName, bio });
      updateUser(data.user);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function sendWorkVerification(e: React.FormEvent) {
    e.preventDefault();
    setWorkLoading(true);
    try {
      await api.post('/auth/verify-work-email', { work_email: workEmail });
      toast.success('Verification email sent — check your inbox');
      setWorkEmail('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      toast.error(msg ?? 'Failed to send verification');
    } finally {
      setWorkLoading(false);
    }
  }

  async function togglePush() {
    if (notifEnabled) {
      await unsubscribePush();
      setNotifEnabled(false);
      toast('Morning pulse disabled');
    } else {
      const ok = await requestPushPermission();
      setNotifEnabled(ok);
      if (ok) toast.success('Morning pulse enabled');
      else toast.error('Could not enable notifications');
    }
  }

  async function handleSignOut() {
    await deactivate();
    await unsubscribePush();
    logout();
    navigate('/auth');
  }

  if (!user) return null;

  return (
    <div className="min-h-screen max-w-lg mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10 flex items-center justify-between">
        <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back</span>
        </button>
        <button onClick={() => navigate('/settings')} className="text-zinc-400 hover:text-zinc-200" aria-label="Settings">
          <SettingsIcon className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 py-6 space-y-6">

        {/* Avatar + name */}
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-[#0a0a0b] text-xl font-bold">
            {user.display_name[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold">{user.display_name}</span>
              {user.verified_type && <VerifiedBadge type={user.verified_type} />}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">{user.email}</p>
          </div>
          {streak.data?.current_count ? (
            <StreakBadge count={streak.data.current_count} best={streak.data.best_count} compact />
          ) : null}
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate('/recurring')}
            className="card p-3 flex items-center gap-2 text-left hover:border-zinc-700 transition-colors"
          >
            <Repeat className="w-4 h-4 text-green-400" />
            <div>
              <p className="text-xs font-medium">Recurring</p>
              <p className="text-[10px] text-zinc-600">Schedule rooms</p>
            </div>
          </button>
          <button
            onClick={() => navigate('/saved')}
            className="card p-3 flex items-center gap-2 text-left hover:border-zinc-700 transition-colors"
          >
            <Bookmark className="w-4 h-4 text-green-400" />
            <div>
              <p className="text-xs font-medium">Saved</p>
              <p className="text-[10px] text-zinc-600">People you met</p>
            </div>
          </button>
        </div>

        {/* Edit profile */}
        <section className="card p-4 space-y-3">
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest">Profile</h2>
          <form onSubmit={saveProfile} className="space-y-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Display name</label>
              <input
                type="text"
                className="input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Bio <span className="text-zinc-700">(optional)</span></label>
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="What are you working on?"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={160}
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
            </button>
          </form>
        </section>

        {/* Verification */}
        <section className="card p-4 space-y-3">
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest">Verification</h2>
          <p className="text-xs text-zinc-600">Get a badge so others know you're legit.</p>

          {user.verified_type ? (
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>
                {user.verified_type === 'work' && `Work verified · ${user.verified_domain}`}
                {user.verified_type === 'student' && 'Student verified'}
                {user.verified_type === 'linkedin' && 'LinkedIn verified'}
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Work email */}
              <form onSubmit={sendWorkVerification} className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                  <Briefcase className="w-3 h-3" /> Work email
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    className="input flex-1 text-sm"
                    placeholder="you@company.com"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                  />
                  <button type="submit" disabled={workLoading || !workEmail} className="btn-ghost text-xs px-3 py-2">
                    {workLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Send'}
                  </button>
                </div>
              </form>

              {/* Student email */}
              <div className="flex items-center gap-2 text-xs text-zinc-600">
                <GraduationCap className="w-3 h-3" />
                <span>Student badge available via .edu/.ac.in email above</span>
              </div>

              {/* LinkedIn */}
              <button
                onClick={() => { window.location.href = `${import.meta.env.VITE_API_URL}/auth/linkedin`; }}
                className="btn-ghost w-full text-xs"
              >
                <Linkedin className="w-3 h-3 text-[#0077b5]" /> Verify with LinkedIn
              </button>
            </div>
          )}
        </section>

        {/* Referral */}
        <ReferralCard />

        {/* Notifications */}
        <section className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Morning Pulse</h2>
              <p className="text-xs text-zinc-600">Daily nudge at 9 AM to find someone nearby.</p>
            </div>
            <button
              onClick={togglePush}
              className={`relative w-12 h-6 rounded-full transition-colors ${notifEnabled ? 'bg-green-400' : 'bg-[#232328]'}`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${notifEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
        </section>

        {/* Sign out */}
        <button onClick={handleSignOut} className="btn-danger w-full">
          <LogOut className="w-4 h-4" /> Sign out
        </button>

        <p className="text-center text-xs text-zinc-700 pb-4">
          NearNow v1.0 · No feed. No followers. No algorithm.
        </p>
      </div>
    </div>
  );
}
