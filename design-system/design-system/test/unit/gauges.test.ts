import { describe, expect, it } from 'vitest';
import { shareOf, trendLineOf, trendOf } from '../../app/config/gauges.ts';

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

describe('a trend', () => {
  it('goes up when the last reading is over the price paid', () => {
    // When & Then
    expect(trendOf(SERIES, 118)).toBe('up');
  });

  it('goes down when the last reading is under the price paid', () => {
    // When & Then
    expect(trendOf([{ at: '2023', value: 95 }, { at: '2026', value: 89 }], 95)).toBe('down');
  });

  it('compares with its first reading without a price paid', () => {
    // When & Then
    expect(trendOf([{ at: '2023', value: 95 }, { at: '2026', value: 89 }])).toBe('down');
  });

  it('draws its lowest value at the bottom and its highest at the top, from left to right', () => {
    // When
    const { points } = trendLineOf(SERIES);

    // Then
    expect(points).toBe('0,32 50,18 100,0');
  });

  it('draws the price paid on the scale of the readings', () => {
    // When
    const { paidY } = trendLineOf([{ at: '2023', value: 100 }, { at: '2026', value: 200 }], 50);

    // Then
    expect(paidY).toBe(32);
  });
});
