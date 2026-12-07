import { describe, expect, it } from 'vitest';
import { segmentOf, segmentsOf } from '../../app/config/scales.ts';

describe('a gauge of a scale', () => {
  it('draws a segment per step of its scale', () => {
    // When & Then
    expect(segmentsOf('dosage')).toBe(7);
  });

  it('draws tenths of its max when its scale has no step', () => {
    // When & Then
    expect(segmentsOf('abv')).toBe(10);
  });

  it('places a value on the step it falls in', () => {
    // When & Then
    expect(segmentOf('dosage', 8)).toBe(2);
  });

  it('places a value on a threshold on the step that starts there', () => {
    // When & Then
    expect(segmentOf('dosage', 6)).toBe(2);
  });

  it('places a value under the first threshold on the first step', () => {
    // When & Then
    expect(segmentOf('ebc', 2)).toBe(0);
  });

  it('places a value past the last threshold on the last step', () => {
    // When & Then
    expect(segmentOf('dosage', 80)).toBe(6);
  });

  it('places a value of a scale without step in the tenth of its max it falls in', () => {
    // When & Then
    expect([segmentOf('abv', 0), segmentOf('abv', 13), segmentOf('abv', 65), segmentOf('abv', 80)]).toEqual([0, 1, 9, 9]);
  });
});
