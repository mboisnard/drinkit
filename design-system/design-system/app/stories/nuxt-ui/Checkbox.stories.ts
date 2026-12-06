import type { DefineComponent } from 'vue';
import type { CheckboxProps } from '@nuxt/ui';
import UCheckbox from '@nuxt/ui/components/Checkbox.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/checkbox';

const meta = {
  title: 'Nuxt UI/Forms/Checkbox',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UCheckbox as unknown as DefineComponent<CheckboxProps>,
  parameters: {
    docs: {
      description: {
        component: `An option of a form, which applies once the form is sent.

- **Its label says the option turned on**, such as « Show the finished bottles ».
- **Not for** a setting that applies at once, which is a \`Switch\`.

[Every prop of the Checkbox of Nuxt UI](https://ui.nuxt.com/docs/components/checkbox), with its examples.`,
      },
    },
  },
  args: { label: 'Show the finished bottles' },
} satisfies Meta<DefineComponent<CheckboxProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = showcase({ UCheckbox }, `
<UCheckbox label="Checked" default-value />
<UCheckbox label="Unchecked" />
<UCheckbox label="Indeterminate" default-value="indeterminate" />
<UCheckbox label="Disabled" disabled />
<UCheckbox label="With a description" description="Finished bottles stay in the history." />
`, { height: '200px', layout: 'grid gap-3' });

export const Colors: Story = {
  ...showcase({ UCheckbox }, `
<UCheckbox v-for="color in colors" :key="color" :color :label="color" default-value />
`, { height: '240px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
