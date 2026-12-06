import type { DefineComponent } from 'vue';
import type { StepperProps } from '@nuxt/ui';
import UStepper from '@nuxt/ui/components/Stepper.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/stepper';

const meta = {
  title: 'Nuxt UI/Navigation/Stepper',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UStepper as unknown as DefineComponent<StepperProps>,
  parameters: {
    docs: {
      story: { height: '150px' },
      description: {
        component: `The steps of a task done in order, such as adding a bottle: its label, its wine, its place.

- **Three to five steps**, each titled by what the user does.
- **\`linear\`**, the default, keeps the user from skipping a step that the next one needs.
- **Not for** views of one subject, which \`Tabs\` switch in any order.

[Every prop of the Stepper of Nuxt UI](https://ui.nuxt.com/docs/components/stepper), with its examples.`,
      },
    },
  },
  args: {
    defaultValue: 1,
    class: 'w-[36rem]',
    items: [
      { title: 'Label', description: 'Scan or type it', icon: 'i-lucide-scan-line' },
      { title: 'Wine', description: 'Check what was read', icon: 'i-lucide-wine' },
      { title: 'Place', description: 'Pick its rack', icon: 'i-lucide-map-pin' },
    ],
  },
} satisfies Meta<DefineComponent<StepperProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UStepper }, `
<UStepper v-for="color in colors" :key="color" :color :default-value="1" size="xs" class="w-96"
  :items="[{ title: color, icon: 'i-lucide-scan-line' }, { title: 'Wine', icon: 'i-lucide-wine' }]" />
`, { height: '520px', layout: 'grid gap-4', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
