import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Clock, Users, MapPin, ArrowRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import { ACTIVITY_EMOJI, VibeTag } from '@/types';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import VibeBadge from '@/components/rooms/VibeBadge';
import CountdownTimer from '@/components/ui/CountdownTimer';

interface PublicRoom {
  id: string;
  title: string;
  activity: keyof typeof ACTIVITY_EMOJI;
  description: string | null;
  vibe_tags: VibeTag[];
  host_name: string;
  host_verified_type: string | null;
  max_capacity: number;
  current_count: number;
  onway_count: number;
  ttl_minutes: number;
  expires_at: string;
}

export default function PublicRoomPage() {
  const { id } = useParams<{ id: string }>();
  const [room, setRoom] = useState<PublicRoom | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/rooms/${id}/public`)
      .then((res) => setRoom(res.data.room))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
    </div>
  );

  if (error || !room) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="display text-4xl text-zinc-700 mb-3">404</div>
      <p className="text-zinc-400 text-sm mb-1">This room has expired or doesn't exist.</p>
      <p className="text-zinc-600 text-xs mb-6">Rooms on NearNow live for 15 min to 3 hours.</p>
      <Link to="/" className="btn-primary">Go to NearNow</Link>
    </div>
  );

  const isFull = room.current_count >= room.max_capacity;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-4 border-b border-[#232328]">
        <Link to="/" className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-green-400" />
          <span className="font-bold tracking-tight">NearNow</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md page-enter">
          <p className="eyebrow mb-4 text-center">You've been invited to</p>

          <div className="card p-6 mb-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{ACTIVITY_EMOJI[room.activity]}</span>
              <h1 className="display text-2xl font-light flex-1">{room.title}</h1>
            </div>

            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-4">
              <span>Hosted by {room.host_name}</span>
              {room.host_verified_type && <VerifiedBadge type={room.host_verified_type} compact />}
            </div>

            {room.vibe_tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {room.vibe_tags.map((t) => <VibeBadge key={t} tag={t} />)}
              </div>
            )}

            {room.description && (
              <p className="text-sm text-zinc-400 italic mb-5">"{room.description}"</p>
            )}

            <div className="grid grid-cols-3 gap-2 py-4 border-t border-[#232328]">
              <div>
                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-1">Ends in</p>
                <p className="text-sm font-semibold">
                  <CountdownTimer expiresAt={room.expires_at} />
                </p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-1">People</p>
                <p className="text-sm font-semibold">{room.current_count}/{room.max_capacity}</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-600 uppercase tracking-widest mb-1">On way</p>
                <p className="text-sm font-semibold text-green-400">{room.onway_count}</p>
              </div>
            </div>
          </div>

          <Link
            to={`/auth?next=/room/${room.id}`}
            className="btn-primary btn-large w-full"
          >
            {isFull ? 'Full — sign up to find similar' : 'Sign up to join'} <ArrowRight className="w-5 h-5" />
          </Link>

          <p className="text-center text-xs text-zinc-700 mt-4">
            You need an account to see the location and chat.<br />
            Forty seconds. No password.
          </p>
        </div>
      </main>

      <footer className="px-6 py-6 text-center text-xs text-zinc-700">
        <Link to="/" className="hover:text-zinc-400">About NearNow</Link>
        <span className="mx-2">·</span>
        <Link to="/legal/privacy" className="hover:text-zinc-400">Privacy</Link>
        <span className="mx-2">·</span>
        <Link to="/legal/terms" className="hover:text-zinc-400">Terms</Link>
      </footer>
    </div>
  );
}
