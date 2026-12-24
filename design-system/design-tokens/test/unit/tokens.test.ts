import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  type BuiltToken, colorBlindDistanceOf, contrastFailures, contrastOf, luminanceOf, THEMES, tintOf,
} from './color.ts';

const DIST = new URL('../../dist/', import.meta.url);
const SOURCES = new URL('../../tokens/', import.meta.url);
const EMAIL_THEME = new URL('../../email/theme.mjml', import.meta.url);
// The soft variant of Nuxt UI writes text-<color> on bg-<color>/10
const SOFT_TINT = 0.1;
const FAMILIES = [
  'agave', 'alcohol-free', 'asian', 'beer', 'cider-perry', 'clear-spirits', 'cocktail', 'cognac-armagnac',
  'liqueur-bitter', 'rose', 'rum', 'sparkling', 'whisky', 'wine',
];
const TOPICS = ['cognac', 'night', 'olive', 'plum', 'rosewood', 'verdigris'];
const PAGE_BACKGROUNDS = ['ui.bg', 'ui.bg-muted', 'ui.bg-elevated'];
// Five times the OKLab distance at which two colors start to look different
const DISTINCT_COLORS = 0.1;
// A color of the Nuxt UI theme needs each of them
const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
// The colors of Nuxt UI 4: one left out keeps the default of Nuxt UI, a Tailwind blue or green
const NUXT_UI_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'error'];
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

function sourceTokens(): unknown[] {
  return readdirSync(SOURCES).filter((name) => name.endsWith('.tokens.json'))
    .map((name) => JSON.parse(readFileSync(new URL(name, SOURCES), 'utf8')) as unknown);
}

function deprecationsIn(nodes: unknown[]): unknown[] {
  return nodes.flatMap((node) => {
    if (!node || typeof node !== 'object') {
      return [];
    }

    const { $deprecated: deprecated, ...children } = node as Record<string, unknown>;
    return [...(deprecated === undefined ? [] : [deprecated]), ...deprecationsIn(Object.values(children))];
  });
}

function token(light: string, dark = light, more: Partial<BuiltToken> = {}): BuiltToken {
  return { type: 'color', cssVariable: '--test', light: { value: light }, dark: { value: dark }, ...more };
}

describe('the build', () => {
  it('writes the hex values of the emails from the light values of tokens.json', () => {
    // Given
    const colors = Object.entries(builtTokens()).filter(([, built]) => built.type === 'color');

    // When
    const email = JSON.parse(distFiles()['email.json']) as Record<string, string>;

    // Then
    expect(email).toEqual(Object.fromEntries(colors.map(([id, built]) => [id, built.light.value])));
  });

  it('keeps the email theme the backend copies in step with the tokens', () => {
    // When
    const committed = existsSync(EMAIL_THEME) ? readFileSync(EMAIL_THEME, 'utf8') : '';

    // Then
    expect(committed, 'email/theme.mjml is stale: run pnpm --filter @drinkit/design-tokens email').toBe(distFiles()['theme.mjml']);
  });

  it('names the token that replaces each deprecated one', () => {
    // When
    const unnamed = deprecationsIn(sourceTokens()).filter((reason) => {
      const replacement = typeof reason === 'string' ? /\{(?<id>[^}]+)\}/.exec(reason)?.groups?.id : undefined;
      return !replacement || !(replacement in builtTokens());
    });

    // Then
    expect(unnamed).toEqual([]);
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

  it('give a value to each color of Nuxt UI, so that none keeps its default', () => {
    // When
    const missing = NUXT_UI_COLORS.filter((color) => !(`ui.${color}` in builtTokens()));

    // Then
    expect(missing).toEqual([]);
  });

  it('alias a primitive for each color outside the primitives and the data tokens', () => {
    // When
    const raw = Object.entries(builtTokens())
      .filter(([id, built]) => built.type === 'color' && !/^(?:color|drink|icon|topic)\./.test(id))
      .filter(([, built]) => THEMES.some((theme) => !built[theme].aliasOf));

    // Then
    expect(raw.map(([id]) => id)).toEqual([]);
  });

  it('keep each ramp from its lightest shade to its darkest', () => {
    // Given
    const shades = Object.entries(builtTokens()).filter(([id]) => id.startsWith('color.'));
    const ramps = Map.groupBy(shades, ([id]) => id.split('.')[1]);

    // When
    const unordered = [...ramps.values()].flatMap((ramp) => ramp
      .toSorted(([a], [b]) => Number(a.split('.')[2]) - Number(b.split('.')[2]))
      .map(([id, built]) => ({ id, luminance: luminanceOf(built.light.value) }))
      .filter(({ luminance }, index, sorted) => index > 0 && luminance > sorted[index - 1].luminance)
      .map(({ id }) => id));

    // Then
    expect(unordered).toEqual([]);
  });

  it('declare their variables outside any cascade layer, so that they win over the layers of Nuxt UI', () => {
    // When
    const semantic = distFiles()['semantic.css'];

    // Then
    expect(semantic).not.toContain('@layer');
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

  it('knows the contrast of each color outside the primitives', () => {
    // When
    const unknown = Object.entries(builtTokens())
      .filter(([id, built]) => built.type === 'color' && !id.startsWith('color.') && !built.contrast);

    // Then
    expect(unknown.map(([id]) => id)).toEqual([]);
  });

  it('checks each text and non-text color against at least one background', () => {
    // When
    const unpaired = Object.entries(builtTokens())
      .filter(([, built]) => built.contrast && built.contrast !== 'none' && !built.pairWith?.length);

    // Then
    expect(unpaired.map(([id]) => id)).toEqual([]);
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

  it('knows which soft tints of Nuxt UI fall under 4.5:1', () => {
    // Given
    const tokens = builtTokens();

    // When
    const failures = THEMES.flatMap((theme) => NUXT_UI_COLORS.filter((color) => {
      const text = tokens[`ui.${color}`][theme].value;
      return contrastOf(text, tintOf(text, tokens['ui.bg'][theme].value, SOFT_TINT)) < 4.5;
    }).map((color) => `ui.${color} in ${theme}`));

    // Then
    // The layer of the design system maps the tonal variants of these colors to their dk.*-soft pair
    expect(failures).toEqual(['ui.primary in light', 'ui.secondary in light']);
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

  it('ask for their name or icon beside them while two of them look alike under a color blindness', () => {
    // Given
    const families = Object.entries(builtTokens()).filter(([id]) => id.startsWith('drink.'));
    const alike = families.some(([a, x]) => families.some(([b, y]) => a < b
      && THEMES.some((theme) => colorBlindDistanceOf(x[theme].value, y[theme].value) < DISTINCT_COLORS)));

    // When
    const colorAlone = families.filter(([, built]) => alike && !built.doNotUseFor?.includes('the only cue'));

    // Then
    expect(colorAlone.map(([id]) => id)).toEqual([]);
  });
});

describe('the topics', () => {
  it('are six hues, each with a soft tile and an ink', () => {
    // When
    const topics = Object.keys(builtTokens()).filter((id) => id.startsWith('topic.'));

    // Then
    expect(topics.toSorted()).toEqual(TOPICS.flatMap((topic) => [`topic.${topic}.ink`, `topic.${topic}.soft`]));
  });

  it('each have a dark value of their own', () => {
    // When
    const lightInDark = Object.entries(builtTokens())
      .filter(([id, built]) => id.startsWith('topic.') && built.dark.value === built.light.value);

    // Then
    expect(lightInDark.map(([id]) => id)).toEqual([]);
  });

  it('keep each ink readable as a text on its soft tile and on the page backgrounds', () => {
    // Given
    const tokens = builtTokens();

    // When
    const unchecked = TOPICS.filter((topic) => {
      const { contrast, pairWith } = tokens[`topic.${topic}.ink`];
      return contrast !== 'text' || [`topic.${topic}.soft`, ...PAGE_BACKGROUNDS].some((bg) => !pairWith?.includes(bg));
    });

    // Then
    expect(unchecked).toEqual([]);
  });

  it('ask for their name or icon beside them', () => {
    // When
    const colorAlone = Object.entries(builtTokens())
      .filter(([id, built]) => id.startsWith('topic.') && !built.doNotUseFor?.includes('the only cue'));

    // Then
    expect(colorAlone.map(([id]) => id)).toEqual([]);
  });
});
