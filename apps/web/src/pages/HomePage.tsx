import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { MapPin, Plus, RefreshCw, User, Wifi, WifiOff } from 'lucide-react';
import { useAuthStore } from '@/store/auth';
import { useLocationStore } from '@/store/location';
import { useNearbyRooms, useCreateRoom } from '@/hooks/useRooms';
import RoomCard from '@/components/rooms/RoomCard';
import RoomFilters from '@/components/rooms/RoomFilters';
import CreateRoomModal from '@/components/rooms/CreateRoomModal';
import VenueSearch from '@/components/rooms/VenueSearch';
import PullToRefresh from '@/components/ui/PullToRefresh';
import { requestPushPermission } from '@/lib/push';
import { ActivityType } from '@/types';
import { getTimeBand, EMPTY_COPY } from '@/lib/timeOfDay';

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { isActive, activate, deactivate, coords, error: locError } = useLocationStore();
  const { data: rooms, isLoading, refetch } = useNearbyRooms();
  const createRoom = useCreateRoom();
  const [showCreate, setShowCreate] = useState(false);
  const [activating, setActivating] = useState(false);
  const [filter, setFilter] = useState<ActivityType | 'all'>('all');

  const filteredRooms = rooms?.filter((r) => filter === 'all' || r.activity === filter);
  const timeBand = getTimeBand();
  const emptyCopy = EMPTY_COPY[timeBand];

  async function toggleActive() {
    if (isActive) { await deactivate(); return; }
    setActivating(true);
    await activate();
    setActivating(false);
    if (Notification.permission === 'default') await requestPushPermission();
  }

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">

      {/* Header */}
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-400" />
            <span className="font-bold tracking-tight">NearNow</span>
          </div>
          <button onClick={() => navigate('/profile')} className="w-8 h-8 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center text-xs font-semibold text-zinc-400 hover:border-zinc-600 transition-colors">
            {user?.display_name?.[0]?.toUpperCase() ?? <User className="w-4 h-4" />}
          </button>
        </div>

        {/* Active toggle */}
        <div className="mt-3 flex items-center justify-between">
          <div>
            {isActive ? (
              <div className="flex items-center gap-2">
                <div className="live-dot" />
                <span className="text-sm font-medium text-green-400">Active now</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-zinc-700" />
                <span className="text-sm text-zinc-500">Inactive</span>
              </div>
            )}
            {isActive && coords && (
              <p className="text-xs text-zinc-600 mt-0.5 flex items-center gap-1">
                <Wifi className="w-3 h-3" /> Location shared · {user?.preferred_radius_km ?? 2} km radius
              </p>
            )}
            {locError && (
              <p className="text-xs text-red-400 mt-0.5 flex items-center gap-1">
                <WifiOff className="w-3 h-3" /> {locError}
              </p>
            )}
          </div>
          <button
            onClick={toggleActive}
            disabled={activating}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ease-hospitality ${isActive ? 'bg-green-400' : 'bg-[#232328]'}`}
          >
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ease-hospitality ${isActive ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </header>

      {/* Filter chips + venue search (only when active) */}
      {isActive && (
        <div className="px-4 pt-3 space-y-3">
          <VenueSearch onPick={() => refetch()} />
          <RoomFilters activity={filter} onChange={setFilter} />
        </div>
      )}

      {/* Body */}
      <main className="flex-1 px-4 py-4">
        {!isActive ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center mb-4">
              <MapPin className="w-7 h-7 text-zinc-600" />
            </div>
            <p className="text-zinc-400 text-sm font-medium mb-1">You're invisible</p>
            <p className="text-zinc-600 text-xs max-w-xs">
              Flip the switch to share your location and discover rooms nearby.
            </p>
          </div>
        ) : isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="h-4 bg-[#232328] rounded w-1/3 mb-2" />
                <div className="h-3 bg-[#232328] rounded w-2/3 mb-3" />
                <div className="h-3 bg-[#232328] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : !filteredRooms?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center mb-4 text-3xl">
              {emptyCopy.emoji}
            </div>
            <p className="text-zinc-300 text-base display font-light mb-2">
              {filter === 'all' ? emptyCopy.title : `No ${filter.replace('-', ' ')} rooms nearby`}
            </p>
            <p className="text-zinc-600 text-xs max-w-xs mb-6 leading-relaxed">
              {emptyCopy.body}
            </p>
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> Create — {emptyCopy.suggestion}
            </button>
          </div>
        ) : (
          <PullToRefresh onRefresh={async () => { await refetch(); }}>
            <div className="flex items-center justify-between mb-3">
              <p className="eyebrow">
                Nearby · {filteredRooms.length} {filteredRooms.length === 1 ? 'room' : 'rooms'}
              </p>
              <button onClick={() => refetch()} className="text-zinc-600 hover:text-zinc-400 transition-colors">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {filteredRooms.map((room) => (
                <RoomCard key={room.id} room={room} onClick={() => navigate(`/room/${room.id}`)} />
              ))}
            </div>
          </PullToRefresh>
        )}
      </main>

      {/* FAB */}
      {isActive && (
        <div className="fixed bottom-6 right-6">
          <button
            onClick={() => setShowCreate(true)}
            className="w-14 h-14 rounded-full bg-green-400 text-[#0a0a0b] flex items-center justify-center shadow-lg shadow-green-400/20 hover:bg-green-300 active:scale-95 transition-all duration-300 ease-hospitality"
          >
            <Plus className="w-6 h-6 font-bold" />
          </button>
        </div>
      )}

      {showCreate && coords && (
        <CreateRoomModal
          coords={coords}
          onClose={() => setShowCreate(false)}
          onJoinExisting={(roomId) => { setShowCreate(false); navigate(`/room/${roomId}`); }}
          onCreate={async (data) => {
            try {
              const room = await createRoom.mutateAsync({ ...data, ...coords });
              setShowCreate(false);
              navigate(`/room/${room.id}`);
            } catch {
              toast.error('Failed to create room');
            }
          }}
          loading={createRoom.isPending}
        />
      )}
    </div>
  );
}
