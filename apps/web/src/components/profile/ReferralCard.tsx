import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, Check, Share2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';

export default function ReferralCard() {
  const [copied, setCopied] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      const { data } = await api.get<{ code: string; invited_count: number }>('/referrals/me');
      return data;
    },
  });

  async function copy() {
    if (!data?.code) return;
    const link = `${window.location.origin}/auth?ref=${data.code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Link copied');
    } catch {
      toast.error('Copy failed');
    }
  }

  async function share() {
    if (!data?.code) return;
    const link = `${window.location.origin}/auth?ref=${data.code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'NearNow',
          text: 'Find people nearby, IRL — hyperlocal networking in 60 seconds.',
          url: link,
        });
      } catch {
        // user cancelled
      }
    } else {
      copy();
    }
  }

  if (isLoading || !data) return null;

  return (
    <section className="card p-4">
      <h2 className="text-xs text-zinc-400 uppercase tracking-widest mb-1">Invite</h2>
      <p className="text-xs text-zinc-600 mb-3">
        Sharing your city's NearNow grows the network. {data.invited_count > 0 && <span className="text-green-400">· {data.invited_count} joined via you</span>}
      </p>

      <div className="flex items-center gap-2 bg-[#0a0a0b] border border-[#232328] rounded-xl px-3 py-2.5 mb-3">
        <span className="font-mono font-bold text-green-400 tracking-[0.2em] flex-1">{data.code}</span>
        <button onClick={copy} className="text-zinc-500 hover:text-zinc-200">
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <button onClick={share} className="btn-ghost w-full text-sm">
        <Share2 className="w-4 h-4" /> Share invite link
      </button>
    </section>
  );
}
