import ngeohash from 'ngeohash';

const PRECISION = 7;

export function encode(lat: number, lng: number): string {
  return ngeohash.encode(lat, lng, PRECISION);
}

export function decode(hash: string): { lat: number; lng: number } {
  const { latitude, longitude } = ngeohash.decode(hash);
  return { lat: latitude, lng: longitude };
}
