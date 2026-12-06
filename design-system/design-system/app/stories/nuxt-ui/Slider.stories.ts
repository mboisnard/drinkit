import type { DefineComponent } from 'vue';
import type { SliderProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import USlider from '@nuxt/ui/components/Slider.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/slider';

const meta = {
  title: 'Nuxt UI/Forms/Slider',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: USlider as unknown as DefineComponent<SliderProps>,
  parameters: {
    docs: {
      description: {
        component: `A value or a range picked along a scale, such as the vintages a filter keeps.

- **Two values** make a range: \`:default-value="[2010, 2020]"\`.
- **\`tooltip\`** shows the value under the thumb, since the scale has no figures.
- **Not for** an exact value the user knows, which an \`InputNumber\` types faster.

[Every prop of the Slider of Nuxt UI](https://ui.nuxt.com/docs/components/slider), with its examples.`,
      },
    },
  },
  args: { defaultValue: [2010, 2020], min: 1990, max: 2026, tooltip: true },
  render: (args) => ({
    components: { UFormField, USlider },
    setup: () => ({ args }),
    template: '<UFormField label="Vintages"><USlider v-bind="args" class="w-80" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<SliderProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UFormField, USlider }, `
<UFormField v-for="color in colors" :key="color" :label="color">
  <USlider :color :default-value="60" class="w-80" />
</UFormField>
`, { height: '340px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
