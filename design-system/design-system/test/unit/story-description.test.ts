import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const APP = fileURLToPath(new URL('../../app', import.meta.url));
const stories = readdirSync(APP, { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.stories.ts'));
function read(file: string) {
  return readFileSync(join(APP, file), 'utf8');
}

// The components manifest reads the docblock of `meta`, never `parameters.docs.description.component`
describe('the description of a story', () => {
  it('sits in the docblock above the meta of each Dk component', () => {
    // Given
    const dk = stories.filter((file) => file.startsWith('components'));

    // When
    const withoutDocblock = dk.filter((file) => !/\*\/\nconst meta\b/.test(read(file)));

    // Then
    expect(dk).not.toHaveLength(0);
    expect(withoutDocblock).toEqual([]);
  });

  it('is never set in the parameters', () => {
    // When & Then
    expect(stories.filter((file) => /description:\s*\{\s*component:/.test(read(file)))).toEqual([]);
  });
});
