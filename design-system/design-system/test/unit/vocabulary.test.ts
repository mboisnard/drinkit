import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };
import { drinkFamilies, drinkingWindowPhaseOf, drinkingWindowPhases, drinkTypes, reactions } from '../../app/config/vocabulary.ts';

const SEMANTIC = readFileSync(new URL(import.meta.resolve('@drinkit/design-tokens/semantic.css')), 'utf8');

describe('the vocabulary of the design system', () => {
  it('names the drink families of the tokens', () => {
    // When
    const families = Object.keys(tokens.tokens).filter((id) => id.startsWith('drink.')).map((id) => id.replace('drink.', ''));

    // Then
    expect(drinkFamilies.toSorted()).toEqual(families.toSorted());
  });

  it('colors the word of each drinking phase as its status token', () => {
    // When
    const colors = Object.keys(drinkingWindowPhases)
      .map((phase) => new RegExp(String.raw`--dk-status-${phase}: var\(--ui-(?<color>[\w-]+)\)`).exec(SEMANTIC)?.groups?.color);

    // Then
    // Nuxt UI has no --ui-neutral variable: its neutral is written with the text ramp
    expect(Object.values(drinkingWindowPhases).map((phase) => phase.color === 'neutral' ? 'text-muted' : phase.color))
      .toEqual(colors);
  });

  it('names the base spirits and aromatized wine of the classic cocktails', () => {
    // When & Then
    expect(drinkTypes).toEqual(expect.arrayContaining(['cachaca', 'genever', 'pisco', 'rye', 'vermouth']));
  });

  it('names the main beer families of the BJCP 2021 guidelines', () => {
    // When & Then
    expect(drinkTypes).toEqual(expect.arrayContaining(['amber-ale', 'blonde-beer', 'ipa', 'lager', 'sour', 'stout', 'wheat-beer']));
  });

  it('draws each reaction with its icon', () => {
    // When
    const missing = reactions.filter((reaction) => !existsSync(new URL(`../../app/assets/icons/reaction-${reaction}.svg`, import.meta.url)));

    // Then
    expect(missing).toEqual([]);
  });

  it('draws each drink type with its icon', () => {
    // When
    const missing = drinkTypes.filter((type) => !existsSync(new URL(`../../app/assets/icons/${type}.svg`, import.meta.url)));

    // Then
    expect(missing).toEqual([]);
  });
});

describe('the phase of a drinking window', () => {
  const window = { from: 2026, peakFrom: 2031, peakTo: 2040, to: 2045 };

  it('keeps a bottle before its window opens', () => {
    // When & Then
    expect(drinkingWindowPhaseOf(window, 2025)).toBe('keep');
  });

  it('drinks a bottle from the year its window opens', () => {
    // When & Then
    expect(drinkingWindowPhaseOf(window, 2026)).toBe('drink');
  });

  it('holds a bottle at its peak through the years of its peak', () => {
    // When & Then
    expect([drinkingWindowPhaseOf(window, 2031), drinkingWindowPhaseOf(window, 2040)]).toEqual(['peak', 'peak']);
  });

  it('drinks a bottle soon past its peak', () => {
    // When & Then
    expect(drinkingWindowPhaseOf(window, 2041)).toBe('drink-soon');
  });

  it('still drinks a bottle soon in the last year of its window', () => {
    // When & Then
    expect(drinkingWindowPhaseOf(window, 2045)).toBe('drink-soon');
  });

  it('puts a bottle past its window the year after it ends', () => {
    // When & Then
    expect(drinkingWindowPhaseOf(window, 2046)).toBe('past-window');
  });
});
