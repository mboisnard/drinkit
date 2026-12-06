import type { DefineComponent } from 'vue';
import type { InputDateProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInputDate from '@nuxt/ui/components/InputDate.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/input-date';

const meta = {
  title: 'Nuxt UI/Forms/InputDate',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UInputDate as unknown as DefineComponent<InputDateProps>,
  parameters: {
    docs: {
      description: {
        component: `A date typed segment by segment, such as the day a bottle was bought.

- **Always inside a \`FormField\`**, which gives it its label.
- **Its value is a \`CalendarDate\`** of \`@internationalized/date\`, which the locale of the app formats.
- **Not for** a year alone, such as a vintage, which is an \`InputNumber\`.

[Every prop of the InputDate of Nuxt UI](https://ui.nuxt.com/docs/components/input-date), with its examples.`,
      },
    },
  },
  render: (args) => ({
    components: { UFormField, UInputDate },
    setup: () => ({ args }),
    template: '<UFormField label="Bought on"><UInputDate v-bind="args" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<InputDateProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UFormField, UInputDate }, `
<UFormField v-for="color in colors" :key="color" :label="color">
  <UInputDate :color highlight />
</UFormField>
`, { height: '560px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
