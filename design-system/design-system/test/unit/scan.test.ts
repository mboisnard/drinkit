import { describe, expect, it } from 'vitest';
import { certaintyOf } from '../../app/config/scan.ts';

describe('the certainty of a field read on a label', () => {
  it('is read from 90 %', () => {
    // When & Then
    expect(certaintyOf(0.9)).toBe('read');
  });

  it('is to verify from 60 % to under 90 %', () => {
    // When & Then
    expect([certaintyOf(0.6), certaintyOf(0.89)]).toEqual(['toVerify', 'toVerify']);
  });

  it('is unread under 60 %, never guessed', () => {
    // When & Then
    expect(certaintyOf(0.59)).toBe('unread');
  });
});
