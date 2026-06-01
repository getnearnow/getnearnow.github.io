import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Loader2, AlertOctagon } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

interface Report {
  id: string;
  reporter: { display_name: string; email: string } | null;
  target: { display_name: string; email: string } | null;
  room_id: string | null;
  category: string;
  details: string | null;
  status: string;
  created_at: string;
}

interface Stats {
  total_users: number;
  active_users: number;
  open_reports: number;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const { data } = await api.get<Stats>('/admin/stats');
      return data;
    },
  });

  const reports = useQuery({
    queryKey: ['admin', 'reports'],
    queryFn: async () => {
      const { data } = await api.get<{ reports: Report[] }>('/admin/reports');
      return data.reports;
    },
  });

  const updateReport = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/admin/reports/${id}`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      toast.success('Report updated');
    },
  });

  if (stats.isError) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <AlertOctagon className="w-8 h-8 text-red-400 mb-2" />
      <p className="text-sm text-zinc-400">Admin access required.</p>
      <button onClick={() => navigate('/home')} className="btn-ghost mt-4">Back home</button>
    </div>
  );

  return (
    <div className="min-h-screen max-w-3xl mx-auto">
      <header className="px-4 pt-4 pb-3 border-b border-[#232328] sticky top-0 bg-[#0a0a0b]/95 backdrop-blur z-10">
        <button onClick={() => navigate('/home')} className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 -ml-1">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Admin</span>
        </button>
      </header>

      <div className="px-4 py-6 space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="card p-3 text-center">
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Users</p>
            <p className="text-2xl font-bold mt-1">{stats.data?.total_users ?? '—'}</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Active</p>
            <p className="text-2xl font-bold mt-1 text-green-400">{stats.data?.active_users ?? '—'}</p>
          </div>
          <div className="card p-3 text-center">
            <p className="text-xs text-zinc-500 uppercase tracking-widest">Open</p>
            <p className="text-2xl font-bold mt-1 text-amber-400">{stats.data?.open_reports ?? '—'}</p>
          </div>
        </div>

        {/* Reports */}
        <section>
          <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-3">Open reports</h2>
          {reports.isLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-zinc-500" /></div>
          ) : !reports.data?.length ? (
            <p className="text-xs text-zinc-600 text-center py-8">No open reports 🌱</p>
          ) : (
            <div className="space-y-2">
              {reports.data.map((r) => (
                <div key={r.id} className="card p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="px-1.5 py-0.5 rounded bg-amber-400/10 text-amber-400 font-medium">{r.category}</span>
                        <span className="text-zinc-600">{new Date(r.created_at).toLocaleString()}</span>
                      </div>
                      <p className="text-xs mt-2">
                        <span className="text-zinc-500">Reporter:</span> {r.reporter?.display_name ?? '?'} <span className="text-zinc-700">·</span>
                        <span className="text-zinc-500"> Target:</span> {r.target?.display_name ?? r.room_id ?? '—'}
                      </p>
                      {r.details && <p className="text-xs text-zinc-400 mt-1">"{r.details}"</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => updateReport.mutate({ id: r.id, status: 'reviewing' })}
                      className="text-[10px] px-2 py-1 rounded bg-[#232328] text-zinc-300 hover:bg-zinc-700"
                    >
                      Reviewing
                    </button>
                    <button
                      onClick={() => updateReport.mutate({ id: r.id, status: 'resolved' })}
                      className="text-[10px] px-2 py-1 rounded bg-green-400/10 text-green-400 hover:bg-green-400/20"
                    >
                      Resolved
                    </button>
                    <button
                      onClick={() => updateReport.mutate({ id: r.id, status: 'dismissed' })}
                      className="text-[10px] px-2 py-1 rounded bg-zinc-700/40 text-zinc-400 hover:bg-zinc-700"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
