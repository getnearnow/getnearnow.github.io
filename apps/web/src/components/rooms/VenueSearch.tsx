import { useState, useEffect } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { useLocationStore } from '@/store/location';

interface Venue {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  address: string | null;
}

interface Props {
  onPick: (venue: Venue) => void;
}

const CATEGORY_EMOJI: Record<string, string> = {
  cafe: '☕',
  coworking: '💻',
  campus: '🎓',
  park: '🌳',
  library: '📚',
  restaurant: '🍽️',
  other: '📍',
};

export default function VenueSearch({ onPick }: Props) {
  const setCoords = useLocationStore((s) => s.setCoords);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(() => {
      api.get<{ venues: Venue[] }>('/venues/search', { params: { q } })
        .then(({ data }) => setResults(data.venues))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  function handlePick(v: Venue) {
    setCoords({ lat: v.lat, lng: v.lng });
    onPick(v);
    setQ('');
    setResults([]);
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-2 bg-[#141416] border border-[#232328] rounded-xl px-3 py-2.5">
        <Search className="w-4 h-4 text-zinc-500 shrink-0" />
        <input
          type="text"
          className="bg-transparent outline-none text-sm flex-1 placeholder-zinc-600"
          placeholder="Find a venue (e.g. Third Wave, Manyata, DSCE)…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {loading && <Loader2 className="w-3 h-3 animate-spin text-zinc-500" />}
      </div>

      {results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 card max-h-60 overflow-y-auto z-20 page-enter">
          {results.map((v) => (
            <button
              key={v.id}
              onClick={() => handlePick(v)}
              className="w-full text-left px-3 py-2.5 hover:bg-[#1a1a1d] transition-colors flex items-center gap-3 border-b border-[#232328] last:border-0"
            >
              <span className="text-base">{CATEGORY_EMOJI[v.category] ?? '📍'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{v.name}</p>
                {v.address && <p className="text-[10px] text-zinc-600 truncate">{v.address}</p>}
              </div>
              <MapPin className="w-3 h-3 text-zinc-700 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
