import { useState } from 'react';
import { X, Flag, ShieldX, Loader2, Bookmark, BookmarkCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { User } from '@/types';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import ReportMenu from './ReportMenu';

interface Props {
  userId: string;
  onClose: () => void;
}

export default function UserProfileModal({ userId, onClose }: Props) {
  const [showReport, setShowReport] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const { data } = await api.get<{ user: User }>(`/users/${userId}`);
      return data.user;
    },
  });

  const toggleSave = useMutation({
    mutationFn: () => saved ? api.delete(`/saved/${userId}`) : api.post('/saved', { user_id: userId }),
    onSuccess: () => {
      setSaved(!saved);
      toast.success(saved ? 'Removed from saved' : 'Saved');
    },
  });

  async function handleBlock() {
    if (!confirm('Block this person? They won\'t appear in your nearby feed and can\'t join rooms with you.')) return;
    setBlocking(true);
    try {
      await api.post('/users/block', { user_id: userId });
      toast.success('User blocked');
      onClose();
    } catch {
      toast.error('Failed to block');
    } finally {
      setBlocking(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-[#141416] border border-[#232328] rounded-t-3xl sm:rounded-2xl p-6 max-h-[80vh] overflow-y-auto">

        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-sm">Profile</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading || !data ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
          </div>
        ) : (
          <>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-[#0a0a0b] text-xl font-bold">
                {data.display_name[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold truncate">{data.display_name}</span>
                  {data.is_active && <div className="live-dot" />}
                </div>
                {data.verified_type && (
                  <div className="mt-0.5"><VerifiedBadge type={data.verified_type} /></div>
                )}
              </div>
            </div>

            {data.bio && (
              <p className="text-sm text-zinc-300 mb-4 leading-relaxed">{data.bio}</p>
            )}

            {data.interests && data.interests.length > 0 && (
              <>
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2">Interests</p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {data.interests.map((i) => (
                    <span key={i} className="px-2 py-1 text-xs rounded-full bg-[#232328] text-zinc-400">
                      {i}
                    </span>
                  ))}
                </div>
              </>
            )}

            <div className="flex gap-2 mb-2">
              <button
                onClick={() => toggleSave.mutate()}
                disabled={toggleSave.isPending}
                className="btn-ghost flex-1 text-xs"
              >
                {saved ? <BookmarkCheck className="w-3 h-3 text-green-400" /> : <Bookmark className="w-3 h-3" />}
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowReport(true)} className="btn-ghost flex-1 text-xs">
                <Flag className="w-3 h-3" /> Report
              </button>
              <button onClick={handleBlock} disabled={blocking} className="btn-danger flex-1 text-xs">
                {blocking ? <Loader2 className="w-3 h-3 animate-spin" /> : <><ShieldX className="w-3 h-3" /> Block</>}
              </button>
            </div>

            <p className="text-center text-[10px] text-zinc-700 mt-4">
              NearNow doesn't store DMs or message history beyond a room's lifetime.
            </p>
          </>
        )}
      </div>

      {showReport && (
        <ReportMenu targetId={userId} onClose={() => setShowReport(false)} />
      )}
    </div>
  );
}
