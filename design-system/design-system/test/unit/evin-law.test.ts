import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { evinLawProblems } from './evin-law.ts';

const LAYER = new URL('../../', import.meta.url);
const CATALOG = new URL('../../translations/', LAYER);

function catalogTexts(): Array<[string, string]> {
  return ['en', 'fr'].flatMap((locale) => Object.entries(
    JSON.parse(readFileSync(new URL(`${locale}.json`, CATALOG), 'utf8')) as Record<string, string>,
  ).map(([key, message]): [string, string] => [`${locale}.json ${key}`, message]));
}

function storyTexts(): Array<[string, string]> {
  return globSync(['app/**/*.{stories.ts,mdx}', 'app/stories/fixture.ts'], { cwd: fileURLToPath(LAYER) })
    .map((file): [string, string] => [file, readFileSync(new URL(file, LAYER), 'utf8')]);
}

describe('the Evin law check', () => {
  it('flags a word the law forbids, in French or in English and in any of its forms', () => {
    // When & Then
    expect(evinLawProblems({ fr: 'Une cuvée parfaite pour se détendre', en: 'The best pairing' }))
      .toEqual(['fr: parfaite', 'fr: se détendre', 'en: best']);
  });

  it('leaves a word that only ends like a forbidden one', () => {
    // When & Then
    expect(evinLawProblems({ fr: 'Un vin imparfait' })).toEqual([]);
  });
});

it('the catalog of the app, the stories, their fixture and the pages of Storybook hold no word the Evin law forbids', () => {
  // When & Then
  expect(evinLawProblems(Object.fromEntries([...catalogTexts(), ...storyTexts()]))).toEqual([]);
});
