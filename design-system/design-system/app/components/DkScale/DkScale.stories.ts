import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { jacquesson746, lagavulin16, laubadeXo, oldFashioned, pontetCanet, tarasBoulba } from '../../stories/fixture.ts';
import DkScale from './DkScale.vue';
import type { DkScaleProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const scale = DkScale as unknown as DefineComponent<DkScaleProps>;

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkScale',
  component: scale,
  parameters: {
    docs: {
      description: {
        component: `A value placed on the scale of its kind, such as the dosage of a champagne or the peat of a whisky:
a segment per step of \`config/scales\`, filled up to the step of the value.

- **\`valueText\`** says the value in words, its step and its figure: the gauge is an image named by \`label\` and it.
- **A scale with \`verified: false\`** has thresholds no source confirms: the default slot says so under the gauge.
- **\`size="sm"\`** in a list row, the label then read by a screen reader only.
- **Not for** a rating, out of 5, nor for a share of a whole.`,
      },
    },
  },
  args: {
    kind: 'dosage',
    value: jacquesson746.characteristics.dosage,
    label: 'Dosage',
    valueText: 'Extra brut, 2 g/L',
    family: jacquesson746.family,
    class: 'w-72',
  },
} satisfies Meta<typeof scale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Dosage Extra brut, 2 g/L' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Each kind of scale, its steps read from the configuration */
export const Kinds: Story = {
  parameters: { docs: { story: { height: '420px' } } },
  render: () => ({
    components: { DkScale: scale },
    setup: () => ({
      rows: [
        { kind: 'abv', value: pontetCanet.abv, label: 'Alcohol', valueText: '13.5 %', family: pontetCanet.family },
        { kind: 'dosage', value: jacquesson746.characteristics.dosage, label: 'Dosage', valueText: 'Extra brut, 2 g/L', family: jacquesson746.family },
        { kind: 'ibu', value: tarasBoulba.characteristics.ibu, label: 'Bitterness', valueText: 'Medium, 35 IBU', family: tarasBoulba.family },
        { kind: 'ebc', value: tarasBoulba.characteristics.ebc, label: 'Color', valueText: 'Blond, 9 EBC', family: tarasBoulba.family },
        { kind: 'peat', value: lagavulin16.characteristics.peat, label: 'Peat', valueText: 'Peated, 35 ppm', family: lagavulin16.family },
        { kind: 'age', value: laubadeXo.characteristics.age, label: 'Age', valueText: 'XO', family: laubadeXo.family },
        { kind: 'drinkStrength', value: oldFashioned.strength, label: 'Strength', valueText: 'Strong', family: 'cocktail' },
      ],
    }),
    template: `<div class="grid w-72 gap-5">
      <DkScale v-for="row in rows" :key="row.kind" v-bind="row" />
    </div>`,
  }),
};

export const KindsInDark: Story = { ...Kinds, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Without a value, no segment is filled, and the text says so */
export const NotAvailable: Story = {
  args: { value: undefined, valueText: 'N/A' },
};

export const NotAvailableInDark: Story = { ...NotAvailable, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a list row: a short gauge before the value, the label for a screen reader only */
export const Compact: Story = {
  args: { size: 'sm', class: undefined },
};

export const CompactInDark: Story = { ...Compact, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Thresholds no source confirms yet, said by the app in the slot */
export const Unverified: Story = {
  render: (args) => ({
    components: { DkScale: scale },
    setup: () => ({ args }),
    template: '<DkScale v-bind="args"><p class="text-xs text-muted">Demonstration thresholds</p></DkScale>',
  }),
};

export const UnverifiedInDark: Story = { ...Unverified, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
