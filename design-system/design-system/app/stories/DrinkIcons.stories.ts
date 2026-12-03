import UIcon from '@nuxt/ui/components/Icon.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, waitFor } from 'storybook/test';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

type Theme = 'light' | 'dark';

const TOKENS = tokens.tokens as Record<string, Record<Theme, { value: string }>>;
const FAMILIES = Object.keys(TOKENS).filter((id) => id.startsWith('drink.')).map((id) => id.replace('drink.', ''));

const meta = {
  title: 'Foundations/Drink icons',
  component: UIcon,
  args: { name: 'i-drinkit-red-wine', class: 'dk-fam-wine size-16' },
} satisfies Meta<typeof UIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

function rgbOf(hex = ''): string {
  return `rgb(${[1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)).join(', ')})`;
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

const families: Story = {
  render: () => ({
    components: { UIcon },
    setup: () => ({ families: FAMILIES }),
    template: `<ul class="grid grid-cols-7 gap-6">
      <li v-for="family in families" :key="family" class="flex flex-col items-center gap-2">
        <UIcon :name="'i-drinkit-' + family" :class="'dk-fam-' + family" class="size-12" />
        <code class="text-xs text-muted">{{ family }}</code>
      </li>
    </ul>`,
  }),
};

export const Default: Story = {};

export const Families: Story = { ...families, play: eachLiquidTakesItsFamily('light') };

export const FamiliesInDark: Story = { ...families, globals: { theme: 'dark' }, play: eachLiquidTakesItsFamily('dark') };
