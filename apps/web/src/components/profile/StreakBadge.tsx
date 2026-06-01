import { Flame } from 'lucide-react';

interface Props {
  count: number;
  best?: number;
  compact?: boolean;
}

export default function StreakBadge({ count, best, compact }: Props) {
  if (count === 0) return null;

  const color = count >= 30 ? 'text-orange-400' : count >= 7 ? 'text-amber-400' : 'text-zinc-400';

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium ${color}`}>
        <Flame className="w-3 h-3" />
        {count}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-[#141416] border border-[#232328]">
      <Flame className={`w-5 h-5 ${color}`} />
      <div>
        <p className="text-sm font-semibold">{count}-day streak</p>
        {best !== undefined && best > count && (
          <p className="text-[10px] text-zinc-500">Best: {best} days</p>
        )}
      </div>
    </div>
  );
}
