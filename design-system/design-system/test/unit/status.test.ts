import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const COMPONENTS = new URL('../../app/components/', import.meta.url);

// The sidebar of Storybook filters the components by these tags
const STATUSES = ['beta', 'stable'];

describe('the status of a Dk component', () => {
  it('is one of beta and stable, among the tags of its stories', () => {
    // Given
    const components = readdirSync(COMPONENTS).filter((name) => name.startsWith('Dk'));

    // When
    const withoutOneStatus = components.filter((name) => {
      const source = readFileSync(new URL(`${name}/${name}.stories.ts`, COMPONENTS), 'utf8');
      return STATUSES.filter((status) => source.includes(`tags: ['${status}']`)).length !== 1;
    });

    // Then
    expect(withoutOneStatus).toEqual([]);
  });
});
