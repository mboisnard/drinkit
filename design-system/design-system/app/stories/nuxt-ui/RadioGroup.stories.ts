import type { DefineComponent } from 'vue';
import type { RadioGroupProps } from '@nuxt/ui';
import URadioGroup from '@nuxt/ui/components/RadioGroup.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/radio-group';

const meta = {
  title: 'Nuxt UI/Forms/RadioGroup',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: URadioGroup as unknown as DefineComponent<RadioGroupProps>,
  parameters: {
    docs: {
      story: { height: '140px' },
      description: {
        component: `One choice among a few options the user should all see, such as the kind of a drink.

- **\`legend\`** names the group, as the label of a field does.
- **\`card\`** when an option needs its description, \`list\` otherwise.
- **Not for** more than five options, which a \`Select\` holds.

[Every prop of the RadioGroup of Nuxt UI](https://ui.nuxt.com/docs/components/radio-group), with its examples.`,
      },
    },
  },
  args: {
    legend: 'Kind',
    defaultValue: 'wine',
    items: [
      { label: 'Wine', value: 'wine' },
      { label: 'Spirit', value: 'spirit' },
      { label: 'Beer', value: 'beer' },
    ],
  },
} satisfies Meta<DefineComponent<RadioGroupProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ URadioGroup }, `
<URadioGroup v-for="variant in ['list', 'card', 'table']" :key="variant" :variant :legend="variant"
  default-value="wine" :items="[
    { label: 'Wine', value: 'wine', description: 'Red, white, rosé or sparkling.' },
    { label: 'Spirit', value: 'spirit', description: 'Whisky, cognac, rum.' },
  ]" />
`, { height: '520px', layout: 'grid max-w-md gap-6' });

export const Colors: Story = {
  ...showcase({ URadioGroup }, `
<URadioGroup v-for="color in colors" :key="color" :color :legend="color" orientation="horizontal"
  default-value="wine" :items="[{ label: 'Wine', value: 'wine' }, { label: 'Spirit', value: 'spirit' }]" />
`, { height: '460px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
