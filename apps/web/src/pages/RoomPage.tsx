import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Users, Clock, Footprints, LogIn, LogOut, Flag, Share2, MessageCircle, Navigation } from 'lucide-react';
import { useRoom, useJoinRoom, useLeaveRoom, useOnway } from '@/hooks/useRooms';
import { useChat } from '@/hooks/useChat';
import { useAuthStore } from '@/store/auth';
import { ACTIVITY_EMOJI } from '@/types';
import ChatWindow from '@/components/chat/ChatWindow';
import CountdownTimer from '@/components/ui/CountdownTimer';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import VibeBadge from '@/components/rooms/VibeBadge';
import UserProfileModal from '@/components/users/UserProfileModal';
import ReportMenu from '@/components/users/ReportMenu';

export default function RoomPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, error } = useRoom(id!);
  const joinRoom = useJoinRoom();
  const leaveRoom = useLeaveRoom();
  const onway = useOnway(id!);
  const chat = useChat(id!);
  const [viewingUser, setViewingUser] = useState<string | null>(null);
  const [reportingRoom, setReportingRoom] = useState(false);

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="live-dot scale-150" />
    </div>
  );

  if (error || !data?.room) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <p className="text-zinc-400 mb-2">This room has expired or doesn't exist.</p>
      <button onClick={() => navigate('/home')} className="btn-ghost mt-2">Back to feed</button>
    </div>
  );

  const { room, is_member, is_onway } = data;
  const isOwner = room.host_id === user?.id;
  const isFull = room.current_count >= room.max_capacity;

  async function handleJoin() {
    try { await joinRoom.mutateAsync(room.id); toast.success('Joined the room!'); }
    catch { toast.error('Could not join — room may be full'); }
  }
  async function handleLeave() {
    try { await leaveRoom.mutateAsync(room.id); navigate('/home'); }
    catch { toast.error('Failed to leave room'); }
  }
  async function handleOnway() {
    try {
      await onway.mutateAsync(!is_onway);
      toast.success(is_onway ? 'Cancelled' : 'On the way!');
    } catch { toast.error('Could not update'); }
  }
  async function handleShare() {
    const url = `${window.location.origin}/r/${room.id}`;
    if (navigator.share) {
      try { await navigator.share({ title: room.title, url }); }
      catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(url); toast.success('Link copied'); }
      catch { toast.error('Copy failed'); }
    }
  }

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto">

      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </button>
          <div className="flex items-center gap-1">
            <button onClick={handleShare} className="p-2 text-zinc-500 hover:text-zinc-200" aria-label="Share">
              <Share2 className="w-4 h-4" />
            </button>
            {!isOwner && (
              <button onClick={() => setReportingRoom(true)} className="p-2 text-zinc-600 hover:text-zinc-400" aria-label="Report">
                <Flag className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{ACTIVITY_EMOJI[room.activity]}</span>
              <h1 className="font-semibold display text-lg truncate">{room.title}</h1>
            </div>
            <button
              onClick={() => setViewingUser(room.host_id)}
              className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <span>{room.host_name}</span>
              {room.host_verified_type && <VerifiedBadge type={room.host_verified_type} compact />}
            </button>
          </div>

          {is_member ? (
            <button onClick={handleLeave} disabled={leaveRoom.isPending} className="btn-danger text-xs px-3 py-2 shrink-0">
              <LogOut className="w-3 h-3" /> Leave
            </button>
          ) : (
            <button
              onClick={handleJoin}
              disabled={joinRoom.isPending || isFull}
              className="btn-primary text-xs px-3 py-2 shrink-0"
            >
              <LogIn className="w-3 h-3" /> {isFull ? 'Full' : 'Join'}
            </button>
          )}
        </div>

        {/* Vibe tags */}
        {room.vibe_tags.length > 0 && (
          <div className="flex gap-1.5 mt-3">
            {room.vibe_tags.map((t) => <VibeBadge key={t} tag={t} />)}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 mt-3 text-xs text-zinc-500 flex-wrap">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <CountdownTimer expiresAt={room.expires_at} />
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {room.current_count}/{room.max_capacity}
            {room.onway_count > 0 && <span className="text-green-400 ml-1">· {room.onway_count} on way</span>}
          </span>
          {room.walk_minutes !== undefined && (
            <span className="flex items-center gap-1">
              <Footprints className="w-3 h-3" />
              {room.walk_minutes} min walk
            </span>
          )}
        </div>

        {room.description && (
          <p className="text-xs text-zinc-500 mt-3 italic">"{room.description}"</p>
        )}

        {/* Icebreaker (shown only to members + non-owner) */}
        {is_member && !isOwner && room.icebreaker && (
          <div className="mt-3 p-3 rounded-xl bg-green-400/5 border border-green-400/20">
            <div className="flex items-center gap-1.5 text-[10px] text-green-400 uppercase tracking-widest mb-1">
              <MessageCircle className="w-3 h-3" /> Icebreaker
            </div>
            <p className="text-sm text-zinc-200">{room.icebreaker}</p>
          </div>
        )}

        {/* On-my-way button */}
        {is_member && !isOwner && (
          <button
            onClick={handleOnway}
            disabled={onway.isPending}
            className={`mt-3 w-full text-xs font-medium py-2.5 rounded-xl border transition-all duration-300 ease-hospitality flex items-center justify-center gap-2
              ${is_onway
                ? 'bg-green-400 text-[#0a0a0b] border-green-400'
                : 'border-green-400/40 text-green-300 hover:bg-green-400/10'
              }`}
          >
            <Navigation className={`w-3 h-3 ${is_onway ? '' : 'animate-pulse'}`} />
            {is_onway ? "You're on the way" : "I'm on my way"}
          </button>
        )}
      </header>

      <div className="flex-1 overflow-hidden">
        {is_member ? (
          <ChatWindow
            messages={chat.messages}
            onSend={chat.sendMessage}
            sending={chat.sending}
            isOwn={chat.isOwn}
            currentUserId={user!.id}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-[#141416] border border-[#232328] flex items-center justify-center mb-3 text-xl">💬</div>
            <p className="text-zinc-400 text-sm font-medium mb-1">Join to chat</p>
            <p className="text-zinc-600 text-xs">
              The conversation is ephemeral — it disappears when the room expires.
            </p>
            {!isFull && (
              <button onClick={handleJoin} disabled={joinRoom.isPending} className="btn-primary mt-4 text-sm">
                <LogIn className="w-4 h-4" /> Join room
              </button>
            )}
          </div>
        )}
      </div>

      {viewingUser && <UserProfileModal userId={viewingUser} onClose={() => setViewingUser(null)} />}
      {reportingRoom && <ReportMenu roomId={room.id} targetId={room.host_id} onClose={() => setReportingRoom(false)} />}
    </div>
  );
}
