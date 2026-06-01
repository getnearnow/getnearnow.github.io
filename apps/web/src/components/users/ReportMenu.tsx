import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '@/lib/api';
import { REPORT_CATEGORIES } from '@/lib/constants';

interface Props {
  targetId?: string;
  roomId?: string;
  onClose: () => void;
}

export default function ReportMenu({ targetId, roomId, onClose }: Props) {
  const [category, setCategory] = useState<string>('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!category) return;
    setSubmitting(true);
    try {
      await api.post('/reports', {
        target_id: targetId,
        room_id: roomId,
        category,
        details: details || undefined,
      });
      toast.success('Report submitted. We\'ll review within 24h.');
      onClose();
    } catch {
      toast.error('Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-[#141416] border border-[#232328] rounded-t-3xl sm:rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-sm">Report</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            {REPORT_CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategory(cat.value)}
                className={`w-full text-left px-3 py-2.5 rounded-xl border text-sm transition-all
                  ${category === cat.value
                    ? 'border-red-400/50 bg-red-400/10 text-red-300'
                    : 'border-[#232328] text-zinc-400 hover:border-zinc-700'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <textarea
            className="input resize-none text-sm"
            rows={3}
            placeholder="Additional details (optional)…"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={1000}
          />

          <button type="submit" disabled={!category || submitting} className="btn-danger w-full">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit report'}
          </button>
        </form>
      </div>
    </div>
  );
}
