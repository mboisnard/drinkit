import type { Component } from 'vue';
import { expect, waitFor, within } from 'storybook/test';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

const COLOR = /^ui\.(?!bg|border|text|container|radius)(.+)$/;

// neutral has no token of its own: it reads the text and surface tokens
const TOKEN_COLORS = [...Object.keys(tokens.tokens).flatMap((name) => COLOR.exec(name)?.[1] ?? []), 'neutral'];

interface ShowcaseOptions {
  setup?: () => object;
  /** The theme of the component, whose colors and variants the template reads as `colors` and `variants` */
  theme?: { variants: { color: object; variant?: object } };
  /** The classes that lay the elements out: in a row by default */
  layout?: string;
  /** The height of its frame in a page of documentation, which does not follow its content */
  height?: string;
}

/** A story drawn from a template, whose documentation shows that template as its code */
export function showcase(components: Record<string, Component>, template: string, options: ShowcaseOptions = {}) {
  const { setup = () => ({}), theme, layout = 'flex flex-wrap items-center gap-3', height } = options;
  const themed = theme && {
    colors: Object.keys(theme.variants.color),
    variants: Object.keys(theme.variants.variant ?? {}),
  };

  return {
    render: () => ({
      components,
      setup: () => ({ ...themed, ...setup() }),
      template: `<div class="${layout}">${template}</div>`,
    }),
    parameters: { docs: { source: { code: template.trim(), language: 'html' }, story: height ? { height } : {} } },
  };
}

/** A story names each element after its color: every color the tokens give Nuxt UI must show */
export async function eachTokenColorShows({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement);

  // A toast shows once its provider has mounted
  await waitFor(async () => {
    for (const color of TOKEN_COLORS) {
      await expect([...canvas.queryAllByText(color), ...canvas.queryAllByLabelText(color)], color).not.toHaveLength(0);
    }
  });
}
