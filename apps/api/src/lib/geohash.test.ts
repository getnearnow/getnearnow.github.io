import { describe, it, expect } from 'vitest';
import { encode, decode, distanceKm } from './geohash';

describe('geohash', () => {
  it('encodes a Bengaluru coordinate to length-7 hash', () => {
    const hash = encode(12.9352, 77.6245);
    expect(hash).toHaveLength(7);
    expect(hash).toMatch(/^[0-9a-z]+$/);
  });

  it('decodes back to within ~150m of source', () => {
    const lat = 12.9352;
    const lng = 77.6245;
    const { lat: dLat, lng: dLng } = decode(encode(lat, lng));
    expect(distanceKm(lat, lng, dLat, dLng)).toBeLessThan(0.15);
  });

  it('returns 0 distance for identical coords', () => {
    expect(distanceKm(12.97, 77.59, 12.97, 77.59)).toBe(0);
  });

  it('computes positive distance for distinct coords', () => {
    // Cubbon Park to Koramangala ~5km
    const d = distanceKm(12.9763, 77.5929, 12.9352, 77.6245);
    expect(d).toBeGreaterThan(3);
    expect(d).toBeLessThan(8);
  });
});
