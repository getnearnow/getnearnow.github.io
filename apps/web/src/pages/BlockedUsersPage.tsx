import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ShieldX, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

interface BlockedEntry {
  blocked_id: string;
  created_at: string;
  users: { display_name: string; avatar_url: string | null } | null;
}

export default function BlockedUsersPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['blocked'],
    queryFn: async () => {
      const { data } = await api.get<{ blocked: BlockedEntry[] }>('/users/blocked/list');
      return data.blocked;
    },
  });

  const unblock = useMutation({
    mutationFn: (id: string) => api.delete(`/users/block/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blocked'] });
      toast.success('Unblocked');
    },
  });

  return (
    <div className="min-h-screen max-w-lg mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <button onClick={() => navigate('/settings')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Blocked users</span>
        </button>
      </header>

      <div className="px-4 py-6">
        {isLoading ? (
          <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>
        ) : !data?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <ShieldX className="w-8 h-8 text-zinc-700 mb-3" />
            <p className="text-sm text-zinc-500">No blocked users</p>
            <p className="text-xs text-zinc-700 mt-1">When you block someone, they appear here.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((entry) => (
              <div key={entry.blocked_id} className="card p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-semibold text-zinc-400">
                    {entry.users?.display_name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{entry.users?.display_name ?? 'Deleted user'}</p>
                    <p className="text-[10px] text-zinc-600">
                      Blocked {new Date(entry.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => unblock.mutate(entry.blocked_id)}
                  disabled={unblock.isPending}
                  className="text-xs text-zinc-500 hover:text-zinc-300"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
