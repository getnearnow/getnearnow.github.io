import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Download, Trash2, ShieldX } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';
import { useLocationStore } from '@/store/location';
import api from '@/lib/api';
import InterestPicker from '@/components/ui/InterestPicker';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuthStore();
  const { deactivate } = useLocationStore();

  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [radius, setRadius] = useState<number>(user?.preferred_radius_km ?? 2);
  const [quietStart, setQuietStart] = useState<number>(user?.quiet_hours_start ?? 22);
  const [quietEnd, setQuietEnd] = useState<number>(user?.quiet_hours_end ?? 8);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const { data } = await api.patch('/users/settings', {
        interests,
        preferred_radius_km: radius,
        quiet_hours_start: quietStart,
        quiet_hours_end: quietEnd,
      });
      updateUser(data.user);
      toast.success('Settings saved');
    } catch {
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function exportData() {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me/export`, {
        headers: { Authorization: `Bearer ${useAuthStore.getState().token}` },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nearnow-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Data exported');
    } catch {
      toast.error('Export failed');
    }
  }

  async function deleteAccount() {
    if (!confirm('Delete your account? This is permanent. You can export your data first.')) return;
    if (!confirm('Are you absolutely sure? All your room history will be anonymized.')) return;

    try {
      await api.delete('/users/me');
      await deactivate();
      logout();
      navigate('/auth');
      toast.success('Account deleted');
    } catch {
      toast.error('Deletion failed');
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen max-w-lg mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Settings</span>
        </button>
      </header>

      <div className="px-4 py-6 space-y-5">

        {/* Interests */}
        <section className="card p-4">
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Interests</h2>
          <p className="text-xs text-zinc-600 mb-3">Up to 8. Used to surface relevant rooms.</p>
          <InterestPicker selected={interests} onChange={setInterests} />
        </section>

        {/* Radius */}
        <section className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs text-zinc-400 uppercase tracking-widest">Discovery radius</h2>
            <span className="text-sm font-mono text-green-400">{radius.toFixed(1)} km</span>
          </div>
          <input
            type="range"
            min={0.5} max={5} step={0.5}
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
            className="w-full accent-green-400"
          />
          <div className="flex justify-between text-[10px] text-zinc-600 mt-1">
            <span>0.5 km</span><span>5 km</span>
          </div>
        </section>

        {/* Quiet hours */}
        <section className="card p-4">
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Quiet hours</h2>
          <p className="text-xs text-zinc-600 mb-3">No notifications between these hours.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">From</label>
              <select
                className="input text-sm"
                value={quietStart}
                onChange={(e) => setQuietStart(parseInt(e.target.value))}
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>{`${i.toString().padStart(2, '0')}:00`}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">To</label>
              <select
                className="input text-sm"
                value={quietEnd}
                onChange={(e) => setQuietEnd(parseInt(e.target.value))}
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>{`${i.toString().padStart(2, '0')}:00`}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <button onClick={save} disabled={saving} className="btn-primary w-full">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save settings'}
        </button>

        {/* Data & privacy */}
        <section className="card p-4 space-y-3">
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Data & privacy</h2>
          <button onClick={() => navigate('/blocked')} className="w-full flex items-center justify-between text-left text-sm text-zinc-300 hover:text-white py-1">
            <span className="flex items-center gap-2"><ShieldX className="w-4 h-4 text-zinc-500" /> Blocked users</span>
            <span className="text-zinc-600">→</span>
          </button>
          <button onClick={exportData} className="w-full flex items-center justify-between text-left text-sm text-zinc-300 hover:text-white py-1">
            <span className="flex items-center gap-2"><Download className="w-4 h-4 text-zinc-500" /> Export my data</span>
            <span className="text-zinc-600">→</span>
          </button>
          <button onClick={deleteAccount} className="w-full flex items-center justify-between text-left text-sm text-red-400 hover:text-red-300 py-1">
            <span className="flex items-center gap-2"><Trash2 className="w-4 h-4" /> Delete account</span>
            <span className="text-red-600">→</span>
          </button>
        </section>

        <div className="text-center space-y-1 pt-4 pb-8">
          <p className="text-[10px] text-zinc-700">NearNow v1.0</p>
          <div className="flex justify-center gap-3 text-[10px] text-zinc-600">
            <a href="/legal/privacy" className="hover:text-zinc-400">Privacy</a>
            <a href="/legal/terms" className="hover:text-zinc-400">Terms</a>
            <a href="mailto:hello@nearnow.app" className="hover:text-zinc-400">Contact</a>
          </div>
        </div>
      </div>
    </div>
  );
}
