import { create } from 'zustand';
import { Coords } from '@/types';
import { encode } from '@/lib/geohash';
import api from '@/lib/api';

interface LocationState {
  coords: Coords | null;
  geohash: string | null;
  isActive: boolean;
  error: string | null;
  watchId: number | null;

  activate: () => Promise<void>;
  deactivate: () => Promise<void>;
  setCoords: (coords: Coords) => void;
}

export const useLocationStore = create<LocationState>()((set, get) => ({
  coords: null,
  geohash: null,
  isActive: false,
  error: null,
  watchId: null,

  activate: async () => {
    if (!navigator.geolocation) {
      set({ error: 'Geolocation is not supported on this device' });
      return;
    }

    return new Promise((resolve) => {
      const watchId = navigator.geolocation.watchPosition(
        async (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          const geohash = encode(coords.lat, coords.lng);
          set({ coords, geohash, isActive: true, error: null });

          // Push to API (fire-and-forget)
          api.put('/location', coords).catch(() => {});
          resolve();
        },
        (err) => {
          set({ error: err.message, isActive: false });
          resolve();
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 10000 }
      );
      set({ watchId });
    });
  },

  deactivate: async () => {
    const { watchId } = get();
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    set({ coords: null, geohash: null, isActive: false, watchId: null });
    await api.delete('/location').catch(() => {});
  },

  setCoords: (coords) => {
    const geohash = encode(coords.lat, coords.lng);
    set({ coords, geohash });
  },
}));
