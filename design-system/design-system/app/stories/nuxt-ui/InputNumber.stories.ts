import type { DefineComponent } from 'vue';
import type { InputNumberProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInputNumber from '@nuxt/ui/components/InputNumber.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/input-number';

const meta = {
  title: 'Nuxt UI/Forms/InputNumber',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UInputNumber as unknown as DefineComponent<InputNumberProps>,
  parameters: {
    docs: {
      description: {
        component: `A number with its bounds, such as a vintage or the quantity of a bottle.

- **Always inside a \`FormField\`**, which gives it its label.
- **\`min\`, \`max\` and \`step\`** say what the backend accepts, such as a vintage from 1900 to this year.
- **Not for** a price, which formats its currency through \`format-options\`, nor a code such as a postcode.

[Every prop of the InputNumber of Nuxt UI](https://ui.nuxt.com/docs/components/input-number), with its examples.`,
      },
    },
  },
  args: { defaultValue: 6, min: 1, max: 999 },
  render: (args) => ({
    components: { UFormField, UInputNumber },
    setup: () => ({ args }),
    template: '<UFormField label="Quantity"><UInputNumber v-bind="args" class="w-40" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<InputNumberProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Orientations: Story = showcase({ UInputNumber }, `
<UInputNumber :default-value="2018" :min="1900" :max="2026" aria-label="Vintage" class="w-40" />
<UInputNumber :default-value="6" :min="1" aria-label="Quantity" orientation="vertical" class="w-40" />
`, { height: '130px' });

export const Colors: Story = {
  ...showcase({ UInputNumber }, `
<UInputNumber v-for="color in colors" :key="color" :color :aria-label="color" :placeholder="color" highlight
  class="w-40" />
`, { height: '400px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
