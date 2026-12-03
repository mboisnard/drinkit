import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };
import { drinkFamilies, reactions } from '../../app/config/vocabulary.ts';

describe('the vocabulary of the design system', () => {
  it('names the drink families of the tokens', () => {
    // When
    const families = Object.keys(tokens.tokens).filter((id) => id.startsWith('drink.')).map((id) => id.replace('drink.', ''));

    // Then
    expect(drinkFamilies.toSorted()).toEqual(families.toSorted());
  });

  it('draws each reaction with its icon', () => {
    // When
    const missing = reactions.filter((reaction) => !existsSync(new URL(`../../app/assets/icons/reaction-${reaction}.svg`, import.meta.url)));

    // Then
    expect(missing).toEqual([]);
  });
});
