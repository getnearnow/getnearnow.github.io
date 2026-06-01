import { Clock, Footprints, Users } from 'lucide-react';
import { Room, ACTIVITY_EMOJI } from '@/types';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import VibeBadge from './VibeBadge';
import CountdownTimer from '@/components/ui/CountdownTimer';

interface Props {
  room: Room;
  onClick: () => void;
}

export default function RoomCard({ room, onClick }: Props) {
  const spotsLeft = room.max_capacity - room.current_count;
  const isFull = spotsLeft <= 0;
  const isAlmostFull = spotsLeft === 1;
  const distanceLabel = room.distance_km !== undefined
    ? room.distance_km < 0.1
      ? '~0m'
      : `${(room.distance_km * 1000).toFixed(0)}m`
    : null;

  return (
    <button
      onClick={onClick}
      className="card p-4 w-full text-left hover:border-zinc-700 active:scale-[0.99] transition-all duration-300 ease-hospitality"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg leading-none">{ACTIVITY_EMOJI[room.activity]}</span>
            <span className="font-semibold text-sm truncate">{room.title}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-2">
            <span>{room.host_name}</span>
            {room.host_verified_type && <VerifiedBadge type={room.host_verified_type} compact />}
          </div>

          {room.vibe_tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2.5">
              {room.vibe_tags.map((t) => <VibeBadge key={t} tag={t} size="xs" />)}
            </div>
          )}

          <div className="flex items-center gap-3 text-xs text-zinc-600">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <CountdownTimer expiresAt={room.expires_at} />
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span className={isAlmostFull ? 'text-amber-400' : isFull ? 'text-red-400' : ''}>
                {isFull ? 'Full' : `${spotsLeft} left`}
              </span>
              {room.onway_count > 0 && (
                <span className="text-green-400">· {room.onway_count} on way</span>
              )}
            </span>
            {room.walk_minutes !== undefined && (
              <span className="flex items-center gap-1 text-zinc-500">
                <Footprints className="w-3 h-3" />
                {room.walk_minutes} min walk
              </span>
            )}
          </div>
        </div>

        {distanceLabel && (
          <div className="shrink-0 text-right">
            <div className="text-xs text-zinc-700 font-mono">{distanceLabel}</div>
          </div>
        )}
      </div>

      {room.description && (
        <p className="text-xs text-zinc-600 mt-2 italic truncate">"{room.description}"</p>
      )}
    </button>
  );
}
