import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildTokens } from './build-tokens.ts';
import { type BuiltToken, colorBlindDistanceOf, contrastFailures, THEMES } from './color.ts';

const DIST = new URL('../../dist/', import.meta.url);
const FAMILIES = [
  'agave', 'alcohol-free', 'asian', 'beer', 'cider-perry', 'clear-spirits', 'cocktail', 'cognac-armagnac',
  'liqueur-bitter', 'rose', 'rum', 'sparkling', 'whisky', 'wine',
];
// Five times the OKLab distance at which two colors start to look different
const DISTINCT_COLORS = 0.1;
// A color of the Nuxt UI theme needs each of them
const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
// The semantic variables of Nuxt UI 4, whose names ui.* takes over
const NUXT_UI_VARIABLES = [
  'primary', 'secondary', 'success', 'info', 'warning', 'error', 'text-dimmed', 'text-muted', 'text-toned', 'text',
  'text-highlighted', 'text-inverted', 'bg', 'bg-muted', 'bg-elevated', 'bg-accented', 'bg-inverted', 'border',
  'border-muted', 'border-accented', 'border-inverted', 'radius', 'container', 'header-height',
];

function distFiles(): Record<string, string> {
  return Object.fromEntries(readdirSync(DIST).map((name) => [name, readFileSync(new URL(name, DIST), 'utf8')]));
}

function builtTokens(): Record<string, BuiltToken> {
  return (JSON.parse(distFiles()['tokens.json']) as { tokens: Record<string, BuiltToken> }).tokens;
}

function token(light: string, dark = light, more: Partial<BuiltToken> = {}): BuiltToken {
  return { type: 'color', cssVariable: '--test', light: { value: light }, dark: { value: dark }, ...more };
}

describe('the build', () => {
  it('gives the same files when it runs twice', () => {
    // Given
    const first = distFiles();

    // When
    buildTokens();

    // Then
    expect(distFiles()).toEqual(first);
  });

  it('writes the hex values of the emails from the light values of tokens.json', () => {
    // Given
    const colors = Object.entries(builtTokens()).filter(([, built]) => built.type === 'color');

    // When
    const email = JSON.parse(distFiles()['email.json']) as Record<string, string>;

    // Then
    expect(email).toEqual(Object.fromEntries(colors.map(([id, built]) => [id, built.light.value])));
  });

  it('writes the emails in six-digit hex only', () => {
    // When
    const email = JSON.parse(distFiles()['email.json']) as Record<string, string>;

    // Then
    expect(Object.values(email).filter((value) => !/^#[\da-f]{6}$/.test(value))).toEqual([]);
  });

  it('documents the use of each token', () => {
    // When
    const undocumented = Object.entries(builtTokens())
      .filter(([, built]) => !built.description || !built.useFor || !built.doNotUseFor);

    // Then
    expect(undocumented.map(([id]) => id)).toEqual([]);
  });
});

describe('the themes', () => {
  it('give each color ramp the shades Nuxt UI needs', () => {
    // Given
    const colors = Object.keys(builtTokens()).filter((id) => id.startsWith('color.'));

    // When
    const ramps = new Set(colors.map((id) => id.split('.')[1]));

    // Then
    expect([...ramps].filter((ramp) => SHADES.some((shade) => !colors.includes(`color.${ramp}.${shade}`)))).toEqual([]);
  });

  it('name under ui only the variables of Nuxt UI', () => {
    // When
    const unknown = Object.keys(builtTokens()).filter((id) => id.startsWith('ui.') && !NUXT_UI_VARIABLES.includes(id.slice(3)));

    // Then
    expect(unknown).toEqual([]);
  });

  it('keep in the Tailwind theme only what both themes share', () => {
    // Given
    const theme = /@theme static \{(?<body>[^}]*)\}/.exec(distFiles()['theme.css'])?.groups?.body ?? '';

    // When
    const themed = Object.entries(builtTokens())
      .filter(([, built]) => theme.includes(`${built.cssVariable}:`) && built.light.value !== built.dark.value);

    // Then
    expect(themed.map(([id]) => id)).toEqual([]);
  });

  it('tell the browser the color scheme of each theme', () => {
    // When
    const semantic = distFiles()['semantic.css'];

    // Then
    expect(semantic).toMatch(/:root \{\n {2}color-scheme: light;/);
    expect(semantic).toMatch(/\.dark \{\n {2}color-scheme: dark;/);
  });
});

describe('the contrast test', () => {
  it('fails a text pair under 4.5:1', () => {
    // Given
    const tokens = { 'ui.text-muted': token('#928d86', '#928d86', { pairWith: ['ui.bg'], contrast: 'text' }), 'ui.bg': token('#fbfaf8') };

    // When & Then
    expect(contrastFailures(tokens)).toEqual([
      'ui.text-muted on ui.bg in light: 3.16:1, under 4.5:1',
      'ui.text-muted on ui.bg in dark: 3.16:1, under 4.5:1',
    ]);
  });

  it('fails a non-text pair under 3:1', () => {
    // Given
    const tokens = { 'drink.rose': token('#dc7480', '#fca0a8', { pairWith: ['ui.bg'], contrast: 'non-text' }), 'ui.bg': token('#fbfaf8', '#110e0b') };

    // When & Then
    expect(contrastFailures(tokens)).toEqual(['drink.rose on ui.bg in light: 2.94:1, under 3:1']);
  });

  it('passes every pair the tokens declare in both themes', () => {
    // When & Then
    expect(contrastFailures(builtTokens())).toEqual([]);
  });

  it('knows the kind of every pair a token declares', () => {
    // When
    const withoutKind = Object.entries(builtTokens()).filter(([, built]) => built.pairWith && !built.contrast);

    // Then
    expect(withoutKind.map(([id]) => id)).toEqual([]);
  });

  it('never gives oak-500 to a text', () => {
    // Given
    const oak500 = builtTokens()['color.oak.500'].light.value;

    // When
    const oak500Texts = Object.entries(builtTokens())
      .filter(([, built]) => built.contrast === 'text' && THEMES.some((theme) => built[theme].value === oak500));

    // Then
    expect(oak500Texts.map(([id]) => id)).toEqual([]);
  });
});

describe('the drink families', () => {
  it('are the 14 families, rosé included', () => {
    // When
    const families = Object.keys(builtTokens()).filter((id) => id.startsWith('drink.'));

    // Then
    expect(families.map((id) => id.replace('drink.', ''))).toEqual(FAMILIES);
  });

  it('each have a dark color of their own', () => {
    // When
    const lightInDark = Object.entries(builtTokens())
      .filter(([id, built]) => id.startsWith('drink.') && built.dark.value === built.light.value);

    // Then
    expect(lightInDark.map(([id]) => id)).toEqual([]);
  });

  it('keep rosé apart from wine under each color blindness', () => {
    // Given
    const { 'drink.rose': rose, 'drink.wine': wine } = builtTokens();

    // When
    const distances = THEMES.map((theme) => colorBlindDistanceOf(rose[theme].value, wine[theme].value));

    // Then
    expect(Math.min(...distances)).toBeGreaterThanOrEqual(DISTINCT_COLORS);
  });
});
