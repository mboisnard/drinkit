import type { DefineComponent } from 'vue';
import type { SelectProps } from '@nuxt/ui';
import UFormField from '@nuxt/ui/components/FormField.vue';
import USelect from '@nuxt/ui/components/Select.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/select';

const meta = {
  title: 'Nuxt UI/Forms/Select',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: USelect as unknown as DefineComponent<SelectProps>,
  parameters: {
    docs: {
      description: {
        component: `A choice among a short list of known values, such as the format of a bottle or a cellar.

- **Always inside a \`FormField\`**, which gives it its label.
- **Not for** a free text, which is an \`Input\`, nor for two options, which a \`Switch\` or a \`Checkbox\` says.

[Every prop of the Select of Nuxt UI](https://ui.nuxt.com/docs/components/select), with its examples.`,
      },
    },
  },
  args: { items: ['Half bottle', 'Bottle', 'Magnum'], defaultValue: 'Bottle' },
  render: (args) => ({
    components: { UFormField, USelect },
    setup: () => ({ args }),
    template: '<UFormField label="Format"><USelect v-bind="args" class="w-48" /></UFormField>',
  }),
} satisfies Meta<DefineComponent<SelectProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ USelect }, `
<USelect v-for="color in colors" :key="color" :color :aria-label="color" :items="['Bottle', 'Magnum']"
  default-value="Bottle" highlight class="w-48" />
`, { height: '360px', layout: 'grid max-w-sm gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
