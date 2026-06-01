import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

interface Streak {
  current_count: number;
  best_count: number;
  last_active_date: string | null;
}

export function useStreak() {
  return useQuery<Streak>({
    queryKey: ['streak'],
    queryFn: async () => {
      const { data } = await api.get('/streaks/me');
      return data;
    },
    staleTime: 60_000,
  });
}
