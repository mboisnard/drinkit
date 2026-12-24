import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };
import { drinkFamilies, drinkTypes } from '../../app/config/vocabulary.ts';
import { iconProblems } from './icon-grid.ts';

const ICONS = new URL('../../app/assets/icons/', import.meta.url);
const TINTS = readFileSync(new URL('../../app/assets/css/drink-icons.css', import.meta.url), 'utf8');
const TOKENS = tokens.tokens as Record<string, { cssVariable: string }>;
// What a page sets to change an icon: the family tint, the liquid and the surface line of .dk-line
const ICON_HOOKS = ['--dk-icon-accent', '--dk-icon-liquid', '--dk-icon-surface'];

function lucideIcon(body: string, root = 'viewBox="0 0 24 24"'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" ${root} fill="none" stroke="currentColor" stroke-width="2" `
    + `stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

function icons(): Record<string, string> {
  return Object.fromEntries(readdirSync(ICONS).filter((name) => name.endsWith('.svg'))
    .map((name) => [name.replace('.svg', ''), readFileSync(new URL(name, ICONS), 'utf8')]));
}

describe('the grid check', () => {
  it('flags an icon drawn on another grid than 24', () => {
    // Given
    const icon = lucideIcon('<path d="M4 4h24"/>', 'viewBox="0 0 32 32"');

    // When & Then
    expect(iconProblems(icon)).toEqual(['its viewBox is 0 0 32 32, not 0 0 24 24']);
  });

  it('flags a stroke that is not 2 px once its scale applied', () => {
    // Given
    const icon = lucideIcon('<path d="M4 4h16" stroke-width="1.5"/><g transform="scale(0.76)"><path d="M4 8h16"/></g>');

    // When & Then
    expect(iconProblems(icon)).toEqual(['a path draws a 1.5 px stroke, not 2', 'a path draws a 1.52 px stroke, not 2']);
  });

  it('flags a style attribute, which the CSP of the app refuses', () => {
    // Given
    const icon = lucideIcon('<path d="M4 4h16" style="stroke:red"/>');

    // When & Then
    expect(iconProblems(icon)).toEqual(['a path has a style attribute, which the CSP refuses']);
  });
});

describe('the drink icons', () => {
  it('stay on the 24 grid at a 2 px stroke, as Lucide draws', () => {
    // When
    const problems = Object.entries(icons()).flatMap(([name, svg]) => iconProblems(svg).map((problem) => `${name}: ${problem}`));

    // Then
    expect(problems).toEqual([]);
  });

  it('give each drink type a drawing of its own', () => {
    // Given
    const drawings = drinkTypes.map((type) => [type, icons()[type]?.replace(/(?<=id="|url\(#)m-[\w-]+/g, 'm')] as const);

    // When
    const alike = [...Map.groupBy(drawings, ([, drawing]) => drawing).values()]
      .filter((group) => group.length > 1).map((group) => group.map(([name]) => name));

    // Then
    expect(alike).toEqual([]);
  });

  it('give each drink family its glass and its tint', () => {
    // When
    const missing = drinkFamilies.filter((family) => !(family in icons())
      || !new RegExp(String.raw`\.dk-fam-${family}\s*\{[^}]*--dk-icon-accent:\s*var\(--drink-${family}\)`).test(TINTS));

    // Then
    expect(missing).toEqual([]);
  });

  it('read no variable other than a token or a hook of the icons', () => {
    // Given
    const known = new Set([...Object.values(TOKENS).map((token) => token.cssVariable), ...ICON_HOOKS]);

    // When
    const unknown = Object.entries(icons()).flatMap(([name, svg]) => [...svg.matchAll(/var\((?<variable>--[\w-]+)/g)]
      .map((match) => match.groups?.variable ?? '').filter((variable) => !known.has(variable))
      .map((variable) => `${name}: ${variable}`));

    // Then
    expect(unknown).toEqual([]);
  });
});
