import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { jacquesson746, lagavulin16, oldFashioned, pontetCanet, tarasBoulba } from '../../stories/fixture.ts';
import DkScale from './DkScale.vue';

const meta = {
  title: 'DrinkIt/Characteristics and taste/DkScale',
  tags: ['beta'],
  component: DkScale,
  parameters: {
    docs: {
      description: {
        component: `A value placed on the scale of its kind, such as the dosage of a champagne or the peat of a whisky:
a segment per step of \`config/scales\`, filled up to the step of the value.

- **\`step\`** is the mention the label declares, for the dosage and the age: the legal dosage ranges overlap and the age
  behind a mention depends on the appellation, so \`value\` never picks one. Without it, no segment is filled.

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
    step: 'extraBrut',
    label: 'Dosage',
    valueText: 'Extra brut, 2 g/L',
    family: jacquesson746.family,
    class: 'w-72',
  },
} satisfies Meta<typeof DkScale>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Dosage Extra brut, 2 g/L' })).toBeVisible();
  },
};

/** Each kind of scale, its steps read from the configuration */
export const Kinds: Story = {
  parameters: { docs: { story: { height: '420px' } } },
  render: () => ({
    components: { DkScale },
    setup: () => ({
      rows: [
        { kind: 'abv', value: pontetCanet.abv, label: 'Alcohol', valueText: '13.5 %', family: pontetCanet.family },
        { kind: 'dosage', value: jacquesson746.characteristics.dosage, label: 'Dosage', valueText: 'Extra brut, 2 g/L', step: 'extraBrut', family: jacquesson746.family },
        { kind: 'ibu', value: tarasBoulba.characteristics.ibu, label: 'Bitterness', valueText: 'Medium, 35 IBU', family: tarasBoulba.family },
        { kind: 'ebc', value: tarasBoulba.characteristics.ebc, label: 'Color', valueText: 'Blond, 9 EBC', family: tarasBoulba.family },
        { kind: 'peat', value: lagavulin16.characteristics.peat, label: 'Peat', valueText: 'Peated, 35 ppm', family: lagavulin16.family },
        { kind: 'age', value: 6, step: 'xo', label: 'Age', valueText: 'XO, 6 years', family: 'cognac-armagnac' },
        { kind: 'abv', value: oldFashioned.strength, label: 'Strength', valueText: '32 %', family: 'cocktail' },
      ],
    }),
    template: `<div class="grid w-72 gap-5">
      <DkScale v-for="row in rows" :key="row.label" v-bind="row" />
    </div>`,
  }),
};

/** A Brut at 4 g/L stays Brut, though an Extra brut can hold as much: the label decides */
export const DeclaredMention: Story = {
  args: { value: 4, step: 'brut', valueText: 'Brut, 4 g/L' },
  play: async ({ canvasElement }) => {
    const gauge = within(canvasElement).getByRole('img', { name: 'Dosage Brut, 4 g/L' });

    await expect(gauge.getElementsByClassName('bg-(--dk-icon-accent)')).toHaveLength(3);
  },
};

/** Without a value, no segment is filled, and the text says so */
export const NotAvailable: Story = {
  args: { value: undefined, step: undefined, valueText: 'N/A' },
};

/** In a list row: a short gauge before the value, the label for a screen reader only */
export const Compact: Story = {
  args: { size: 'sm', class: undefined },
};

/** Thresholds no source confirms yet, said by the app in the slot */
export const Unverified: Story = {
  args: {
    kind: 'ibu',
    value: tarasBoulba.characteristics.ibu,
    step: undefined,
    label: 'Bitterness',
    valueText: 'Medium, 35 IBU',
    family: tarasBoulba.family,
  },
  render: (args) => ({
    components: { DkScale },
    setup: () => ({ args }),
    template: '<DkScale v-bind="args"><p class="text-xs text-muted">Demonstration thresholds</p></DkScale>',
  }),
};
