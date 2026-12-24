import { describe, expect, it } from 'vitest';
import { gaugeBoundsOf, shareOf, trendLineOf, trendOf } from '../../app/config/gauges.ts';

const SERIES = [{ at: '2019', value: 118 }, { at: '2022', value: 160 }, { at: '2026', value: 214 }];

describe('a gauge', () => {
  it('places a value at its share of the way between its bounds', () => {
    // When & Then
    expect(shareOf(16, 4, 20)).toBe(75);
  });

  it('keeps a value out of its bounds inside them', () => {
    // When & Then
    expect([shareOf(-2, 4, 20), shareOf(25, 4, 20)]).toEqual([0, 100]);
  });

  it('places a value in the middle when both bounds are the same', () => {
    // When & Then
    expect(shareOf(7, 7, 7)).toBe(50);
  });
});

describe('a serving gauge', () => {
  it('stretches the bounds of its family to a drink served warm', () => {
    // When
    const { min, max } = gaugeBoundsOf('asian', { min: 45, max: 50 });

    // Then
    expect({ min, max }).toEqual({ min: 4, max: 55 });
    expect(shareOf(45, min, max)).toBeCloseTo(80.39, 2);
  });

  it('keeps the default bounds for a family served neither warm nor very cold', () => {
    // When & Then
    expect(gaugeBoundsOf('wine', { min: 16, max: 18 })).toEqual({ min: 4, max: 20 });
  });

  it('stretches to a range outside the bounds of its family, never clamping it', () => {
    // When & Then
    expect(gaugeBoundsOf('wine', { min: 2, max: 65 })).toEqual({ min: 2, max: 65 });
  });

  it('spans the bounds of its family without a range', () => {
    // When & Then
    expect(gaugeBoundsOf('clear-spirits')).toEqual({ min: -18, max: 20 });
  });
});

describe('a trend', () => {
  it('goes up when the last reading is over the first', () => {
    // When & Then
    expect(trendOf(SERIES)).toBe('up');
  });

  it('goes down when the last reading is under the first', () => {
    // When & Then
    expect(trendOf([{ value: 95 }, { value: 89 }])).toBe('down');
  });

  it('stays flat when the last reading equals the first', () => {
    // When & Then
    expect(trendOf([{ value: 100 }, { value: 100 }])).toBe('flat');
  });

  it('stays flat without two readings to compare', () => {
    // When & Then
    expect([trendOf([]), trendOf([{ value: 100 }])]).toEqual(['flat', 'flat']);
  });

  it('draws its lowest value at the bottom and its highest at the top, from left to right', () => {
    // When
    const { points } = trendLineOf([
      { at: '2026-01-01', value: 100 }, { at: '2026-01-02', value: 150 }, { at: '2026-01-03', value: 200 },
    ]);

    // Then
    expect(points).toBe('0,32 50,16 100,0');
  });

  it('draws the price paid on the scale of the readings', () => {
    // When
    const { paidY } = trendLineOf([{ at: '2023', value: 100 }, { at: '2026', value: 200 }], 50);

    // Then
    expect(paidY).toBe(32);
  });

  it('places each reading at its date, not at its rank', () => {
    // When
    const { points } = trendLineOf([
      { at: '2026-01', value: 100 }, { at: '2026-02', value: 150 }, { at: '2026-12', value: 200 },
    ]);

    // Then
    const xs = points.split(' ').map((point) => Number(point.split(',')[0]));
    expect(xs[1]).toBeCloseTo(9.28, 2);
    expect([xs[0], xs[2]]).toEqual([0, 100]);
  });

  it('places readings of the same date in the middle', () => {
    // When
    const { points } = trendLineOf([{ at: '2026', value: 100 }, { at: '2026', value: 200 }]);

    // Then
    expect(points).toBe('50,32 50,0');
  });
});
