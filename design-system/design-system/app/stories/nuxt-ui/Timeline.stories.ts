import type { DefineComponent } from 'vue';
import type { TimelineProps } from '@nuxt/ui';
import UTimeline from '@nuxt/ui/components/Timeline.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/timeline';

const meta = {
  title: 'Nuxt UI/Display/Timeline',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UTimeline as unknown as DefineComponent<TimelineProps>,
  parameters: {
    docs: {
      story: { height: '330px' },
      description: {
        component: `The events of an item in time, such as the life of a bottle from its purchase to its tasting.

- **\`default-value\`** marks the last event done: the ones before it take the color.
- **Each event** has its date, its title and an icon that says its kind.
- **Not for** steps the user goes through, which a \`Stepper\` shows.

[Every prop of the Timeline of Nuxt UI](https://ui.nuxt.com/docs/components/timeline), with its examples.`,
      },
    },
  },
  args: {
    defaultValue: 1,
    class: 'w-96',
    items: [
      { date: 'March 2021', title: 'Bought', description: 'At the estate, 6 bottles.', icon: 'i-lucide-shopping-bag' },
      { date: 'June 2023', title: 'Moved', description: 'To the cave du bas, rack B.', icon: 'i-lucide-arrow-left-right' },
      { date: '2030', title: 'At its peak', description: 'As its drinking window says.', icon: 'i-lucide-calendar' },
    ],
  },
} satisfies Meta<DefineComponent<TimelineProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UTimeline }, `
<UTimeline v-for="color in colors" :key="color" :color :default-value="1" orientation="horizontal" size="xs"
  :items="[{ title: color }, { title: 'Moved' }, { title: 'Tasted' }]" class="w-96" />
`, { height: '560px', layout: 'grid gap-4', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
