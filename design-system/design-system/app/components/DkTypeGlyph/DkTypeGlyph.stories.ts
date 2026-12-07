import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { drinkFamilies } from '../../config/vocabulary.ts';
import DkTypeGlyph from './DkTypeGlyph.vue';
import type { DkTypeGlyphProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const typeGlyph = DkTypeGlyph as unknown as DefineComponent<DkTypeGlyphProps>;

const meta = {
  title: 'DrinkIt/Identity/DkTypeGlyph',
  component: typeGlyph,
  parameters: {
    docs: {
      description: {
        component: `The tile of a drink: the glass of its family, its liquid in the color of the family, and the mark of
its type, such as a champagne among the sparkling wines.

- **Beside its name**, in a list row, a card or the header of a bottle: it stays decorative.
- **Alone**, as the fallback of a missing photo: \`label\` names it.
- **Not for** an aroma, a food or a reaction, drawn by their icons, nor for a status, which a color never says alone.`,
      },
    },
  },
  args: { family: 'sparkling', type: 'champagne', label: 'Champagne' },
} satisfies Meta<typeof typeGlyph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Without a type, the glass of the family; without a label, hidden from a screen reader, its name beside it */
export const Families: Story = {
  parameters: { docs: { story: { height: '240px' } } },
  render: () => ({
    components: { DkTypeGlyph: typeGlyph },
    setup: () => ({ drinkFamilies }),
    template: `<ul class="grid grid-cols-7 gap-4">
      <li v-for="family in drinkFamilies" :key="family" class="flex flex-col items-center gap-1">
        <DkTypeGlyph :family />
        <code class="text-xs text-muted">{{ family }}</code>
      </li>
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByRole('img')).toHaveLength(0);
  },
};

export const FamiliesInDark: Story = { ...Families, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Sizes: Story = {
  render: (args) => ({
    components: { DkTypeGlyph: typeGlyph },
    setup: () => ({ args }),
    template: `<div class="flex items-end gap-4">
      <DkTypeGlyph v-for="size in ['sm', 'md', 'lg']" :key="size" v-bind="args" :size />
    </div>`,
  }),
};

export const SizesInDark: Story = { ...Sizes, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
