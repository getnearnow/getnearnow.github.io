import { describe, it, expect } from 'vitest';
import { encode, decode } from './geohash';

describe('client geohash', () => {
  it('encodes to length 7', () => {
    expect(encode(12.9352, 77.6245)).toHaveLength(7);
  });

  it('roundtrips approximately', () => {
    const { lat, lng } = decode(encode(12.97, 77.59));
    expect(lat).toBeCloseTo(12.97, 1);
    expect(lng).toBeCloseTo(77.59, 1);
  });
});
