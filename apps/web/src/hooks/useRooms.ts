import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { Room, ActivityType } from '@/types';
import { useLocationStore } from '@/store/location';

export function useNearbyRooms() {
  const coords = useLocationStore((s) => s.coords);

  return useQuery<Room[]>({
    queryKey: ['rooms', 'nearby', coords?.lat, coords?.lng],
    queryFn: async () => {
      if (!coords) return [];
      const { data } = await api.get('/rooms/nearby', {
        params: { lat: coords.lat, lng: coords.lng, radius_km: 2 },
      });
      return data.rooms;
    },
    enabled: !!coords,
    refetchInterval: 30_000,
    staleTime: 15_000,
  });
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: ['room', id],
    queryFn: async () => {
      const { data } = await api.get(`/rooms/${id}`);
      return data as { room: Room; is_member: boolean; is_onway: boolean; member_count: number };
    },
    refetchInterval: 20_000,
  });
}

export function useOnway(roomId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (next: boolean) =>
      next ? api.post(`/rooms/${roomId}/onway`) : api.delete(`/rooms/${roomId}/onway`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['room', roomId] }),
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      activity: ActivityType;
      description?: string;
      icebreaker?: string;
      vibe_tags?: string[];
      lat: number;
      lng: number;
      max_capacity: number;
      ttl_minutes: number;
    }) => {
      const { data } = await api.post('/rooms', payload);
      return data.room as Room;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useJoinRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) => api.post(`/rooms/${roomId}/join`),
    onSuccess: (_d, roomId) => queryClient.invalidateQueries({ queryKey: ['room', roomId] }),
  });
}

export function useLeaveRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roomId: string) => api.delete(`/rooms/${roomId}/leave`),
    onSuccess: (_d, roomId) => {
      queryClient.invalidateQueries({ queryKey: ['room', roomId] });
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });
}
