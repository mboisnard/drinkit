import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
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
  args: { kind: 'dosage', value: 2, label: 'Dosage', valueText: 'Extra brut, 2 g/L', family: 'sparkling', class: 'w-72' },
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
    template: `<div class="grid w-72 gap-5">
      <DkScale kind="abv" :value="13.5" label="Alcohol" value-text="13.5 %" family="wine" />
      <DkScale kind="dosage" :value="40" label="Dosage" value-text="Demi-sec, 40 g/L" family="sparkling" />
      <DkScale kind="ibu" :value="45" label="Bitterness" value-text="Bitter, 45 IBU" family="beer" />
      <DkScale kind="ebc" :value="30" label="Color" value-text="Amber, 30 EBC" family="beer" />
      <DkScale kind="peat" :value="35" label="Peat" value-text="Peated, 35 ppm" family="whisky" />
      <DkScale kind="age" :value="10" label="Age" value-text="XO" family="cognac-armagnac" />
      <DkScale kind="drinkStrength" :value="18" label="Strength" value-text="Medium" family="cocktail" />
    </div>`,
  }),
};

export const KindsInDark: Story = { ...Kinds, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Without a value, no segment is filled, and the text says so */
export const NotAvailable: Story = {
  args: { value: undefined, valueText: 'N/A' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Dosage N/A' })).toBeVisible();
  },
};

export const NotAvailableInDark: Story = { ...NotAvailable, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** In a list row: a short gauge before the value, the label for a screen reader only */
export const Compact: Story = {
  args: { size: 'sm', class: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Dosage Extra brut, 2 g/L' })).toBeVisible();
  },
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
