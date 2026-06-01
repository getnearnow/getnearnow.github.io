import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, Bookmark, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import VerifiedBadge from '@/components/profile/VerifiedBadge';
import UserProfileModal from '@/components/users/UserProfileModal';

interface SavedEntry {
  saved_id: string;
  note: string | null;
  saved_at: string;
  users: { id: string; display_name: string; avatar_url: string | null; verified_type: string | null; bio: string | null } | null;
}

export default function SavedPeoplePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [viewing, setViewing] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['saved'],
    queryFn: async () => {
      const { data } = await api.get<{ saved: SavedEntry[] }>('/saved');
      return data.saved;
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/saved/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saved'] });
      toast.success('Removed');
    },
  });

  return (
    <div className="min-h-screen max-w-lg mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <button onClick={() => navigate('/profile')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Saved</span>
        </button>
      </header>

      <div className="px-4 py-6">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>
        ) : !data?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Bookmark className="w-8 h-8 text-zinc-700 mb-3" />
            <p className="text-sm text-zinc-500 mb-1">No one saved yet</p>
            <p className="text-xs text-zinc-700 max-w-xs">
              When you meet someone interesting in a room, tap save to keep them around. They won't be notified — this is just for you.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((entry) => (
              <div key={entry.saved_id} className="card p-3 flex items-center gap-3">
                <button onClick={() => setViewing(entry.saved_id)} className="flex-1 flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold text-zinc-400">
                    {entry.users?.display_name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate">{entry.users?.display_name ?? 'Deleted user'}</p>
                      {entry.users?.verified_type && <VerifiedBadge type={entry.users.verified_type} compact />}
                    </div>
                    {entry.note && <p className="text-xs text-zinc-600 truncate">{entry.note}</p>}
                  </div>
                </button>
                <button onClick={() => remove.mutate(entry.saved_id)} className="text-zinc-600 hover:text-zinc-400 p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {viewing && <UserProfileModal userId={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
