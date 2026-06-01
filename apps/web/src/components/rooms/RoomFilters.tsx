import { ActivityType, ACTIVITY_EMOJI, ACTIVITY_LABEL, ACTIVITY_TYPES } from '@/types';

interface Props {
  activity: ActivityType | 'all';
  onChange: (activity: ActivityType | 'all') => void;
}

export default function RoomFilters({ activity, onChange }: Props) {
  const items: Array<{ value: ActivityType | 'all'; label: string; emoji: string }> = [
    { value: 'all', label: 'All', emoji: '✨' },
    ...ACTIVITY_TYPES.map((a) => ({ value: a, label: ACTIVITY_LABEL[a], emoji: ACTIVITY_EMOJI[a] })),
  ];

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
      {items.map((item) => (
        <button
          key={item.value}
          onClick={() => onChange(item.value)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-all shrink-0
            ${activity === item.value
              ? 'border-green-400/50 bg-green-400/10 text-green-300'
              : 'border-[#232328] text-zinc-500 hover:border-zinc-700'
            }`}
        >
          <span className="mr-1">{item.emoji}</span>
          {item.label}
        </button>
      ))}
    </div>
  );
}
