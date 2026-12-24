import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, waitFor } from 'storybook/test';
import appIcon from '../assets/brand/icon-512.png?url';
import maskableIcon from '../assets/brand/icon-maskable-512.png?url';
import loaderDark from '../assets/brand/loader-dark.svg?url';
import loader from '../assets/brand/loader.svg?url';
import logoDark from '../assets/brand/logo-dark.svg?url';
import logo from '../assets/brand/logo.svg?url';
import symbol from '../assets/brand/symbol.svg?url';

/**
 * The cellar of drinks: six bottles seen from below, stacked in a rack, each the color of a family, the cognac of the
 * brand on top. One drawing that adapts to its size, each variant an SVG of `app/assets/brand/`, which the docs site
 * serves too.
 *
 * - **Construction.** A grid of 48 and an equilateral triangle: 13.4 between two bottles, a radius of 6.6, so 0.2 of
 *   light between them. The punt of a bottle has a radius of 2, in the color of the background.
 * - **Palette.** The vivid one of the tiles, fixed in the files: the logo keeps its colors whatever the family tokens
 *   become, a light set on a light background and a dark set on a dark one, which the toolbar switches.
 * - **Not for** a drink family in a page, which takes its token and its icon, nor a button: the logo names DrinkIt.
 */
const meta = {
  title: 'Foundations/Logo',
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// A wrong path draws an empty image: each one must load
function eachImageLoads(count: number): Story['play'] {
  return async ({ canvasElement }) => {
    await waitFor(async () => {
      const images = [...canvasElement.querySelectorAll('img')];

      await expect(images.filter((image) => image.complete && image.naturalWidth > 0)).toHaveLength(count);
    });
  };
}

/** The header and the hero: the bottles and the name, light or dark after the background they sit on */
export const Logo: Story = {
  render: () => ({
    setup: () => ({ logo, logoDark }),
    template: `<div class="flex justify-center bg-default p-10">
      <img :src="$colorMode.value === 'dark' ? logoDark : logo" alt="DrinkIt" class="h-12">
    </div>`,
  }),
  play: eachImageLoads(1),
};

/** The favicon and any place under 20 px: the bottles alone, larger, and only the cognac keeps its punt */
export const Symbol: Story = {
  render: () => ({
    setup: () => ({ symbol, sizes: [16, 24, 32, 64] }),
    template: `<div class="flex items-end gap-8">
      <figure v-for="size in sizes" :key="size" class="flex flex-col items-center gap-2">
        <img :src="symbol" alt="DrinkIt" :width="size" :height="size">
        <figcaption class="text-xs text-muted">{{ size }} px</figcaption>
      </figure>
    </div>`,
  }),
  play: eachImageLoads(4),
};

/** The icon of the installed app, and the one a phone cuts to its own shape: the mark keeps clear of the edges */
export const AppIcon: Story = {
  render: () => ({
    setup: () => ({ appIcon, maskableIcon }),
    template: `<div class="flex items-center gap-8">
      <img :src="appIcon" alt="DrinkIt" class="size-24">
      <img :src="maskableIcon" alt="DrinkIt, cut to a circle" class="size-24 rounded-full">
    </div>`,
  }),
  play: eachImageLoads(2),
};

/**
 * The loader of the app: the ten places of the rack stay drawn, the bottles land one by one, from the bottom up, the
 * cognac last. The cellar stays full a moment, then empties in the same order: 3.2 s a cycle, a bottle every 140 ms,
 * in CSS alone. With reduced motion, the cellar stays full and still.
 */
export const Loader: Story = {
  render: () => ({
    setup: () => ({ loader, loaderDark }),
    template: `<div class="flex items-center justify-center gap-6 bg-default p-10">
      <img v-for="size in ['size-24', 'size-6']" :key="size" :src="$colorMode.value === 'dark' ? loaderDark : loader"
        alt="Loading" :class="size">
    </div>`,
  }),
  play: eachImageLoads(2),
};
