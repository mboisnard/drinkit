import UIcon from '@nuxt/ui/components/Icon.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, waitFor } from 'storybook/test';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

type Theme = 'light' | 'dark';

const TOKENS = tokens.tokens as Record<string, Record<Theme, { value: string }>>;
const FAMILIES = Object.keys(TOKENS).filter((id) => id.startsWith('drink.')).map((id) => id.replace('drink.', ''));
const ICONS = Object.keys(import.meta.glob('../assets/icons/*.svg')).map((path) => path.replace(/.*\/|\.svg$/g, ''));
// No prefix tells an object of the cellar from a drink
const OBJECTS = ['bottle', 'cask', 'cellar', 'corkscrew', 'decanter', 'label-scan', 'rack'];
const OTHER_KINDS = new Set<string>([...FAMILIES, ...OBJECTS]);
const TASTES = /^(?:aroma|food|reaction)-/;

const meta = {
  title: 'Foundations/Icons',
  component: UIcon,
  args: { name: 'i-drinkit-red-wine', class: 'dk-fam-wine size-16' },
} satisfies Meta<typeof UIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

function rgbOf(hex = ''): string {
  return `rgb(${[1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
}

function gallery(icons: readonly string[], tinted = false): Story {
  return {
    render: () => ({
      components: { UIcon },
      setup: () => ({ icons, tinted }),
      template: `<ul class="grid grid-cols-8 gap-6">
        <li v-for="icon in icons" :key="icon" class="flex flex-col items-center gap-2">
          <UIcon :name="'i-drinkit-' + icon" :class="tinted && 'dk-fam-' + icon" class="size-10" />
          <code class="text-xs text-muted">{{ icon }}</code>
        </li>
      </ul>`,
    }),
    // A name the collection misses draws an empty svg, without the class of the collection
    play: async ({ canvasElement }) => {
      await waitFor(async () => {
        await expect(canvasElement.querySelectorAll('.iconify--drinkit')).toHaveLength(icons.length);
      });
    },
  };
}

function eachLiquidTakesItsFamily(theme: Theme): Story['play'] {
  return async ({ canvasElement }) => {
    // The svg mode draws an icon once its data has loaded
    await waitFor(async () => {
      const liquids = FAMILIES.map((family) => canvasElement.querySelector(`.dk-fam-${family} [mask]`));

      await expect(liquids.map((liquid) => liquid && getComputedStyle(liquid).fill))
        .toEqual(FAMILIES.map((family) => rgbOf(TOKENS[`drink.${family}`]?.[theme].value)));
    });
  };
}

export const Families: Story = { ...gallery(FAMILIES, true), play: eachLiquidTakesItsFamily('light') };

// Hidden from the sidebar, where the toolbar switches the theme, but run by the tests
export const FamiliesInDark: Story = { ...Families, tags: ['!dev'], globals: { theme: 'dark' }, play: eachLiquidTakesItsFamily('dark') };

export const Drinks: Story = gallery(ICONS.filter((icon) => !TASTES.test(icon) && !OTHER_KINDS.has(icon)));

export const Aromas: Story = gallery(ICONS.filter((icon) => icon.startsWith('aroma-')));

export const Food: Story = gallery(ICONS.filter((icon) => icon.startsWith('food-')));

export const Reactions: Story = gallery(ICONS.filter((icon) => icon.startsWith('reaction-')));

export const Objects: Story = gallery(OBJECTS);

export const Playground: Story = {};
