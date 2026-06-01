import { VibeTag, VIBE_LABELS } from '@/types';

interface Props {
  tag: VibeTag;
  size?: 'sm' | 'xs';
}

const COLORS: Record<VibeTag, string> = {
  chatty: 'bg-green-400/10 text-green-300 border-green-400/20',
  quiet: 'bg-sky-400/10 text-sky-300 border-sky-400/20',
  focused: 'bg-violet-400/10 text-violet-300 border-violet-400/20',
  'loud-ok': 'bg-amber-400/10 text-amber-300 border-amber-400/20',
  'solo-ok': 'bg-zinc-400/10 text-zinc-300 border-zinc-400/20',
  'beginner-friendly': 'bg-pink-400/10 text-pink-300 border-pink-400/20',
};

export default function VibeBadge({ tag, size = 'sm' }: Props) {
  const sizeClass = size === 'xs' ? 'text-[9px] px-1.5 py-0.5' : 'text-[10px] px-2 py-0.5';
  return (
    <span className={`inline-flex rounded-full border ${COLORS[tag]} ${sizeClass} font-medium`}>
      {VIBE_LABELS[tag]}
    </span>
  );
}
