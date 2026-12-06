import type { DefineComponent } from 'vue';
import type { CheckboxGroupProps } from '@nuxt/ui';
import UCheckboxGroup from '@nuxt/ui/components/CheckboxGroup.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/checkbox-group';

const meta = {
  title: 'Nuxt UI/Forms/CheckboxGroup',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UCheckboxGroup as unknown as DefineComponent<CheckboxGroupProps>,
  parameters: {
    docs: {
      story: { height: '160px' },
      description: {
        component: `Several choices among a few options the user should all see, such as the families a filter keeps.

- **\`legend\`** names the group, as the label of a field does.
- **\`card\`** when an option needs its description, \`list\` otherwise.
- **Not for** a long list, which an \`InputMenu\` or a \`SelectMenu\` with \`multiple\` holds.

[Every prop of the CheckboxGroup of Nuxt UI](https://ui.nuxt.com/docs/components/checkbox-group), with its examples.`,
      },
    },
  },
  args: {
    legend: 'Families',
    defaultValue: ['red', 'white'],
    items: [
      { label: 'Red', value: 'red' },
      { label: 'White', value: 'white' },
      { label: 'Rosé', value: 'rose' },
      { label: 'Sparkling', value: 'sparkling' },
    ],
  },
} satisfies Meta<DefineComponent<CheckboxGroupProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UCheckboxGroup }, `
<UCheckboxGroup v-for="variant in ['list', 'card', 'table']" :key="variant" :variant :legend="variant"
  :default-value="['red']" :items="[
    { label: 'Red', value: 'red', description: '128 bottles' },
    { label: 'White', value: 'white', description: '42 bottles' },
  ]" />
`, { height: '520px', layout: 'grid max-w-md gap-6' });

export const Colors: Story = {
  ...showcase({ UCheckboxGroup }, `
<UCheckboxGroup v-for="color in colors" :key="color" :color :legend="color" orientation="horizontal"
  :default-value="['red']" :items="[{ label: 'Red', value: 'red' }, { label: 'White', value: 'white' }]" />
`, { height: '460px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
