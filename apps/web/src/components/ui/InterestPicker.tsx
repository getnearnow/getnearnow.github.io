import { INTERESTS } from '@/lib/constants';

interface Props {
  selected: string[];
  onChange: (next: string[]) => void;
  max?: number;
}

export default function InterestPicker({ selected, onChange, max = 8 }: Props) {
  function toggle(interest: string) {
    if (selected.includes(interest)) onChange(selected.filter((i) => i !== interest));
    else if (selected.length < max) onChange([...selected, interest]);
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {INTERESTS.map((interest) => {
        const isOn = selected.includes(interest);
        const disabled = !isOn && selected.length >= max;
        return (
          <button
            key={interest}
            type="button"
            onClick={() => toggle(interest)}
            disabled={disabled}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
              ${isOn
                ? 'border-green-400/50 bg-green-400/10 text-green-300'
                : 'border-[#232328] text-zinc-500 hover:border-zinc-700 disabled:opacity-40'
              }`}
          >
            {interest}
          </button>
        );
      })}
    </div>
  );
}
