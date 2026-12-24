import { describe, expect, it } from 'vitest';
import { clustersOf, pinGapOf, ringOf, spreadOf } from '../../app/components/DkRegionMap/region-map.ts';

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

describe('pinGapOf', () => {
  it('keeps two pins a target apart on the screen, in the units of a map drawn narrower than them', () => {
    // When
    const gap = pinGapOf({ target: 44, drawn: 28, width: 320, viewWidth: 640 });

    // Then
    expect(gap).toBe(88);
  });

  it('never goes under the drawn pin, on a wide map or one not measured yet', () => {
    // When
    const gaps = [1280, 0].map((width) => pinGapOf({ target: 44, drawn: 28, width, viewWidth: 640 }));

    // Then
    expect(gaps).toStrictEqual([28, 28]);
  });
});

describe('spreadOf', () => {
  it('lays the places of a group on a circle around it, each a pin of its own, the gap apart', () => {
    // Given
    const places = [{ id: 'one', x: 100, y: 100, count: 1 }, { id: 'other', x: 100, y: 100, count: 2 }];

    // When
    const spread = spreadOf({ x: 100, y: 100, count: 3, members: places }, 32, { width: 640, height: 400 });

    // Then
    expect(spread.map(({ members }) => members)).toStrictEqual([[places[0]], [places[1]]]);
    expect(spread.map(({ count }) => count)).toStrictEqual([1, 2]);
    expect(Math.hypot((spread[0]?.x ?? 0) - (spread[1]?.x ?? 0), (spread[0]?.y ?? 0) - (spread[1]?.y ?? 0)))
      .toBeCloseTo(32);
  });

  it('keeps every pin of a crowded group whole inside the map, even one near its edge', () => {
    // Given
    const places = Array.from({ length: 20 }, (_, index) => ({ id: String(index), x: 620, y: 30, count: 1 }));

    // When
    const spread = spreadOf({ x: 620, y: 30, count: 20, members: places }, 80, { width: 640, height: 400 });

    // Then
    expect(spread.filter(({ x, y }) => x < 40 || x > 600 || y < 40 || y > 360)).toStrictEqual([]);
  });

  it('leaves a pin of one place where it is', () => {
    // Given
    const pin = { x: 10, y: 20, count: 1, members: [{ id: 'one', x: 10, y: 20, count: 1 }] };

    // When
    const spread = spreadOf(pin, 32, { width: 640, height: 400 });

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
