import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Loader2, Calendar, Repeat, X, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import { useLocationStore } from '@/store/location';
import { ACTIVITY_EMOJI, ACTIVITY_LABEL, ACTIVITY_TYPES, ActivityType } from '@/types';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface Recurring {
  id: string;
  title: string;
  activity: ActivityType;
  description: string | null;
  day_of_week: number;
  hour_of_day: number;
  max_capacity: number;
  ttl_minutes: number;
  active: boolean;
  next_run_at: string;
  venue?: { name: string; category: string };
}

export default function RecurringRoomsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { coords } = useLocationStore();
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['recurring'],
    queryFn: async () => {
      const { data } = await api.get<{ recurring: Recurring[] }>('/recurring/mine');
      return data.recurring;
    },
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      api.patch(`/recurring/${id}`, { active }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['recurring'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/recurring/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['recurring'] });
      toast.success('Removed');
    },
  });

  return (
    <div className="min-h-screen max-w-lg mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10 flex items-center justify-between">
        <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Recurring rooms</span>
        </button>
        <button
          disabled={!coords}
          onClick={() => setShowCreate(true)}
          className="text-green-400 disabled:opacity-40"
        >
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="px-4 py-6">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>
        ) : !data?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center mb-3">
              <Repeat className="w-5 h-5 text-zinc-600" />
            </div>
            <p className="text-sm text-zinc-400 font-medium mb-1">No recurring rooms yet</p>
            <p className="text-xs text-zinc-600 max-w-xs mb-6">
              Set up a weekly coffee chat or study session — it'll auto-create at your favourite time.
            </p>
            {coords ? (
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <Plus className="w-4 h-4" /> Schedule one
              </button>
            ) : (
              <p className="text-xs text-zinc-700">Go Active first to set your location.</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {data.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg">{ACTIVITY_EMOJI[r.activity]}</span>
                      <p className="font-semibold text-sm truncate">{r.title}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Every {DAYS[r.day_of_week]} · {r.hour_of_day.toString().padStart(2, '0')}:00
                      </span>
                      <span>{r.max_capacity} spots · {r.ttl_minutes}min</span>
                    </div>
                    {r.venue && (
                      <p className="text-xs text-zinc-600 mt-1">📍 {r.venue.name}</p>
                    )}
                    <p className="text-[10px] text-zinc-700 mt-2">
                      Next: {new Date(r.next_run_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    <button
                      onClick={() => toggleActive.mutate({ id: r.id, active: !r.active })}
                      className={`relative w-9 h-5 rounded-full transition-colors ${r.active ? 'bg-green-400' : 'bg-[#232328]'}`}
                    >
                      <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${r.active ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                    <button
                      onClick={() => remove.mutate(r.id)}
                      className="text-zinc-600 hover:text-red-400 text-xs"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreate && coords && (
        <RecurringRoomModal coords={coords} onClose={() => setShowCreate(false)} />
      )}
    </div>
  );
}

function RecurringRoomModal({ coords, onClose }: { coords: { lat: number; lng: number }; onClose: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [activity, setActivity] = useState<ActivityType>('coffee-chat');
  const [day, setDay] = useState<number>(1);
  const [hour, setHour] = useState<number>(10);
  const [ttl, setTtl] = useState(60);
  const [capacity, setCapacity] = useState(6);

  const create = useMutation({
    mutationFn: () =>
      api.post('/recurring', {
        title, activity, day_of_week: day, hour_of_day: hour,
        ttl_minutes: ttl, max_capacity: capacity,
        lat: coords.lat, lng: coords.lng,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['recurring'] });
      toast.success('Recurring room scheduled');
      onClose();
    },
    onError: () => toast.error('Could not schedule'),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#141416] border border-[#232328] rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold">Schedule recurring room</h2>
          <button onClick={onClose} className="text-zinc-500"><X className="w-5 h-5" /></button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-500 uppercase tracking-widest mb-2 block">Activity</label>
            <div className="grid grid-cols-3 gap-2">
              {ACTIVITY_TYPES.slice(0, 6).map((type) => (
                <button
                  key={type}
                  onClick={() => setActivity(type)}
                  className={`p-2 rounded-xl border text-xs flex flex-col items-center gap-1
                    ${activity === type ? 'border-green-400/50 bg-green-400/10 text-green-300' : 'border-[#232328] text-zinc-500'}`}
                >
                  <span className="text-lg">{ACTIVITY_EMOJI[type]}</span>
                  <span className="text-[10px]">{ACTIVITY_LABEL[type]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500 uppercase tracking-widest mb-2 block">Title</label>
            <input
              type="text" className="input"
              placeholder="Weekly coffee sync"
              value={title} onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
            />
          </div>

          <div>
            <label className="text-xs text-zinc-500 uppercase tracking-widest mb-2 block">When (IST)</label>
            <div className="grid grid-cols-2 gap-2">
              <select className="input text-sm" value={day} onChange={(e) => setDay(parseInt(e.target.value))}>
                {DAYS.map((d, i) => <option key={i} value={i}>Every {d}</option>)}
              </select>
              <select className="input text-sm" value={hour} onChange={(e) => setHour(parseInt(e.target.value))}>
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>{i.toString().padStart(2, '0')}:00</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-widest mb-2 block">Duration</label>
              <select className="input text-sm" value={ttl} onChange={(e) => setTtl(parseInt(e.target.value))}>
                <option value={30}>30 min</option>
                <option value={60}>1 hr</option>
                <option value={90}>90 min</option>
                <option value={120}>2 hr</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 uppercase tracking-widest mb-2 block">Spots</label>
              <select className="input text-sm" value={capacity} onChange={(e) => setCapacity(parseInt(e.target.value))}>
                {[2, 4, 6, 8, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          <button onClick={() => create.mutate()} disabled={!title.trim() || create.isPending} className="btn-primary w-full">
            {create.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Schedule'}
          </button>
        </div>
      </div>
    </div>
  );
}
