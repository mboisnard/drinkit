import { describe, expect, it } from 'vitest';
import { clustersOf, ringOf, spreadOf } from '../../app/components/DkRegionMap/region-map.ts';

describe('clustersOf', () => {
  it('groups the places closer than the radius, at the first of them, with the sum of their counts', () => {
    // Given
    const places = [
      { id: 'pauillac', x: 100, y: 100, count: 3 },
      { id: 'margaux', x: 110, y: 105, count: 2 },
      { id: 'meursault', x: 300, y: 80, count: 12 },
    ];

    // When
    const clusters = clustersOf(places, 24);

    // Then
    expect(clusters).toStrictEqual([
      { x: 100, y: 100, count: 5, members: [places[0], places[1]] },
      { x: 300, y: 80, count: 12, members: [places[2]] },
    ]);
  });

  it('keeps apart the places at the radius or farther', () => {
    // Given
    const places = [{ id: 'one', x: 0, y: 0, count: 1 }, { id: 'other', x: 24, y: 0, count: 1 }];

    // When
    const clusters = clustersOf(places, 24);

    // Then
    expect(clusters).toHaveLength(2);
  });
});

describe('spreadOf', () => {
  it('lays the places of a group on a circle around it, each a pin of its own, the gap apart', () => {
    // Given
    const places = [{ id: 'one', x: 100, y: 100, count: 1 }, { id: 'other', x: 100, y: 100, count: 2 }];

    // When
    const spread = spreadOf({ x: 100, y: 100, count: 3, members: places }, 32);

    // Then
    expect(spread.map(({ members }) => members)).toStrictEqual([[places[0]], [places[1]]]);
    expect(spread.map(({ count }) => count)).toStrictEqual([1, 2]);
    expect(Math.hypot((spread[0]?.x ?? 0) - (spread[1]?.x ?? 0), (spread[0]?.y ?? 0) - (spread[1]?.y ?? 0)))
      .toBeCloseTo(32);
  });

  it('leaves a pin of one place where it is', () => {
    // Given
    const pin = { x: 10, y: 20, count: 1, members: [{ id: 'one', x: 10, y: 20, count: 1 }] };

    // When
    const spread = spreadOf(pin, 32);

    // Then
    expect(spread).toStrictEqual([pin]);
  });
});

describe('ringOf', () => {
  it('cuts the ring into the share of each family, one after the other', () => {
    // When
    const ring = ringOf([
      { family: 'wine', count: 2 },
      { family: 'sparkling', count: 1 },
      { family: 'wine', count: 1 },
    ], 60);

    // Then
    expect(ring).toStrictEqual([
      { family: 'wine', length: 45, offset: 0 },
      { family: 'sparkling', length: 15, offset: 45 },
    ]);
  });
});
