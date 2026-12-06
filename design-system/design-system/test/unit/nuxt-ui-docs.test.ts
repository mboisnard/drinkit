import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { nuxtUiArgTypes } from '../../.storybook/nuxt-ui-docs.ts';
import { readNuxtUiMeta } from '../../.storybook/nuxt-ui-props.ts';

const META = readNuxtUiMeta();
const DOCUMENTED = readdirSync(new URL('../../app/stories/nuxt-ui/', import.meta.url))
  .filter((file) => file.endsWith('.stories.ts'))
  .map((file) => file.replace('.stories.ts', ''));

function argTypesOf(component: string) {
  const meta = META[component];
  if (!meta) {
    throw new Error(`No props read for ${component}`);
  }

  return nuxtUiArgTypes(component, meta);
}

describe('the props tables of the components of Nuxt UI', () => {
  it('read the props of each component that has its stories', () => {
    // When & Then
    expect(DOCUMENTED.filter((component) => !META[component])).toEqual([]);
  });

  it('describe each prop, event and slot of the components that have their stories', () => {
    // When
    const undescribed = DOCUMENTED.flatMap((component) => Object.values(argTypesOf(component))
      .filter((entry) => !entry.description)
      .map((entry) => `${component}.${entry.name} (${entry.table.category})`));

    // Then
    expect(undescribed).toEqual([]);
  }, 30_000);

  it('give a prop that takes one of a few values the list of these values', () => {
    // When
    const { color, variant } = argTypesOf('Button');

    // Then
    expect(color?.control).toEqual({ type: 'select', options: expect.arrayContaining(['primary', 'neutral']) as string[] });
    expect(variant?.table.defaultValue).toEqual({ summary: '\'solid\'' });
  });

  it('give a boolean a switch, an icon a text and the classes no control', () => {
    // When
    const { block, icon, ui } = argTypesOf('Button');

    // Then
    expect([block?.control, icon?.control, ui?.control]).toEqual([{ type: 'boolean' }, { type: 'text' }, false]);
  });
});
