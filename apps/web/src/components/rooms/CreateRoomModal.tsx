import { useState, useEffect } from 'react';
import { X, Loader2, Sparkles } from 'lucide-react';
import { ActivityType, ACTIVITY_EMOJI, ACTIVITY_LABEL, ACTIVITY_TYPES, Coords, VibeTag, VIBE_TAGS, VIBE_LABELS, Room } from '@/types';
import api from '@/lib/api';
import VibeBadge from './VibeBadge';

interface Props {
  coords: Coords;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    activity: ActivityType;
    description?: string;
    icebreaker?: string;
    vibe_tags?: VibeTag[];
    max_capacity: number;
    ttl_minutes: number;
  }) => Promise<void>;
  onJoinExisting: (roomId: string) => void;
  loading: boolean;
}

const TTL_OPTIONS = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hr' },
  { value: 90, label: '90 min' },
  { value: 120, label: '2 hr' },
  { value: 180, label: '3 hr' },
];

export default function CreateRoomModal({ coords, onClose, onCreate, onJoinExisting, loading }: Props) {
  const [title, setTitle] = useState('');
  const [activity, setActivity] = useState<ActivityType>('coffee-chat');
  const [description, setDescription] = useState('');
  const [icebreaker, setIcebreaker] = useState('');
  const [vibeTags, setVibeTags] = useState<VibeTag[]>([]);
  const [maxCapacity, setMaxCapacity] = useState(6);
  const [ttlMinutes, setTtlMinutes] = useState(60);
  const [suggested, setSuggested] = useState<Room[]>([]);
  const [showSuggested, setShowSuggested] = useState(false);

  // Anti-fragmentation: when activity is picked, look for nearby rooms with same activity
  useEffect(() => {
    let cancelled = false;
    api.get<{ candidates: Room[] }>('/rooms/check-fragmentation', {
      params: { lat: coords.lat, lng: coords.lng, activity },
    }).then(({ data }) => {
      if (!cancelled) {
        setSuggested(data.candidates);
        setShowSuggested(data.candidates.length > 0);
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [activity, coords.lat, coords.lng]);

  function toggleVibe(tag: VibeTag) {
    if (vibeTags.includes(tag)) setVibeTags(vibeTags.filter((t) => t !== tag));
    else if (vibeTags.length < 2) setVibeTags([...vibeTags, tag]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onCreate({
      title,
      activity,
      description: description || undefined,
      icebreaker: icebreaker || undefined,
      vibe_tags: vibeTags.length > 0 ? vibeTags : undefined,
      max_capacity: maxCapacity,
      ttl_minutes: ttlMinutes,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-[#141416] border border-[#232328] rounded-t-3xl sm:rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold display text-lg">Create a room</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Anti-fragmentation suggestion */}
        {showSuggested && suggested.length > 0 && (
          <div className="mb-5 p-3 rounded-xl border border-amber-400/30 bg-amber-400/5">
            <div className="flex items-center gap-2 text-amber-300 text-xs mb-2">
              <Sparkles className="w-3 h-3" />
              <span className="font-medium">Already happening within 150m — join instead?</span>
            </div>
            <div className="space-y-1.5">
              {suggested.slice(0, 3).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onJoinExisting(r.id)}
                  className="w-full flex items-center justify-between text-left p-2 rounded-lg bg-[#0a0a0b] hover:bg-[#0a0a0b]/60 transition-colors"
                >
                  <span className="text-sm truncate flex items-center gap-2">
                    <span>{ACTIVITY_EMOJI[r.activity]}</span>
                    <span>{r.title}</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 shrink-0">
                    {r.current_count}/{r.max_capacity}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowSuggested(false)}
              className="text-[10px] text-zinc-500 hover:text-zinc-300 mt-2"
            >
              Continue creating new →
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Activity */}
          <div>
            <label className="eyebrow mb-2 block">Activity</label>
            <div className="grid grid-cols-3 gap-2">
              {ACTIVITY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActivity(type)}
                  className={`p-3 rounded-xl border text-xs font-medium transition-all duration-300 ease-hospitality flex flex-col items-center gap-1
                    ${activity === type
                      ? 'border-green-400/50 bg-green-400/10 text-green-300'
                      : 'border-[#232328] text-zinc-500 hover:border-zinc-700'
                    }`}
                >
                  <span className="text-lg">{ACTIVITY_EMOJI[type]}</span>
                  <span className="text-[10px]">{ACTIVITY_LABEL[type]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="eyebrow mb-2 block">Title</label>
            <input
              type="text"
              className="input"
              placeholder={activity === 'coffee-chat' ? 'Quick sync over coffee' : 'A short title…'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
            />
          </div>

          {/* Vibe tags */}
          <div>
            <label className="eyebrow mb-2 block">
              Vibe <span className="text-zinc-700 normal-case font-normal">(pick up to 2)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {VIBE_TAGS.map((tag) => {
                const isOn = vibeTags.includes(tag);
                const disabled = !isOn && vibeTags.length >= 2;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleVibe(tag)}
                    disabled={disabled}
                    className={isOn ? 'opacity-100' : 'opacity-60 hover:opacity-100 disabled:opacity-30 transition-opacity'}
                  >
                    <VibeBadge tag={tag} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icebreaker */}
          <div>
            <label className="eyebrow mb-2 block">
              Icebreaker <span className="text-zinc-700 normal-case font-normal">(optional)</span>
            </label>
            <input
              type="text"
              className="input"
              placeholder="Ask me about my last project · What's a film you'd recommend?"
              value={icebreaker}
              onChange={(e) => setIcebreaker(e.target.value)}
              maxLength={140}
            />
            <p className="text-[10px] text-zinc-700 mt-1.5">Shown to people who join — saves the awkward first message.</p>
          </div>

          {/* Description */}
          <div>
            <label className="eyebrow mb-2 block">
              Description <span className="text-zinc-700 normal-case font-normal">(optional)</span>
            </label>
            <textarea
              className="input resize-none"
              rows={2}
              placeholder="What's the context?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={200}
            />
          </div>

          {/* Duration + Capacity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="eyebrow mb-2 block">Duration</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TTL_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setTtlMinutes(opt.value)}
                    className={`py-2 rounded-lg border text-xs font-medium transition-all
                      ${ttlMinutes === opt.value
                        ? 'border-green-400/50 bg-green-400/10 text-green-300'
                        : 'border-[#232328] text-zinc-500 hover:border-zinc-700'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="eyebrow mb-2 block">Spots</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[2, 4, 6, 8, 10, 20].map((cap) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setMaxCapacity(cap)}
                    className={`py-2 rounded-lg border text-xs font-medium transition-all
                      ${maxCapacity === cap
                        ? 'border-green-400/50 bg-green-400/10 text-green-300'
                        : 'border-[#232328] text-zinc-500 hover:border-zinc-700'
                      }`}
                  >
                    {cap}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading || !title.trim()} className="btn-primary w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : `Create · ${TTL_OPTIONS.find(o => o.value === ttlMinutes)?.label}`}
          </button>
        </form>
      </div>
    </div>
  );
}
