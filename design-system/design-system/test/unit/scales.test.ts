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
    expect(segmentOf('ibu', 35)).toBe(1);
  });

  it('places a value on a threshold on the step that starts there', () => {
    // When & Then
    expect(segmentOf('ibu', 40)).toBe(2);
  });

  it('places a value under the first threshold on the first step', () => {
    // When & Then
    expect(segmentOf('ebc', 2)).toBe(0);
  });

  it('places a value past the last threshold on the last step', () => {
    // When & Then
    expect(segmentOf('ibu', 90)).toBe(3);
  });

  it('places a value of a scale without step in the tenth of its max it falls in', () => {
    // When & Then
    expect([segmentOf('abv', 0), segmentOf('abv', 13), segmentOf('abv', 65), segmentOf('abv', 80)]).toEqual([0, 1, 9, 9]);
  });

  it('fills no segment without a value', () => {
    // When & Then
    expect([segmentOf('ibu', undefined), segmentOf('abv', undefined)]).toEqual([-1, -1]);
  });

  it('fills the dosage mention the label declares, whatever its sugar', () => {
    // When & Then
    expect(segmentOf('dosage', 4, 'brut')).toBe(2);
  });

  it('fills the age mention the label declares, whatever its years', () => {
    // When & Then
    expect(segmentOf('age', 6, 'xo')).toBe(3);
  });

  it('never picks a mention from a figure', () => {
    // When & Then
    expect([segmentOf('dosage', 4), segmentOf('age', 6)]).toEqual([-1, -1]);
  });

  it('fills no segment for a mention of another scale', () => {
    // When & Then
    expect(segmentOf('age', 6, 'brut')).toBe(-1);
  });

  it('reaches black from 59 EBC, as the BJCP colors', () => {
    // When & Then
    expect(segmentOf('ebc', 70)).toBe(4);
  });
});
