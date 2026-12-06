import type { DefineComponent } from 'vue';
import type { TabsProps } from '@nuxt/ui';
import UTabs from '@nuxt/ui/components/Tabs.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/tabs';

const meta = {
  title: 'Nuxt UI/Navigation/Tabs',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UTabs as unknown as DefineComponent<TabsProps>,
  parameters: {
    docs: {
      story: { height: '150px' },
      description: {
        component: `Views of one subject, one shown at a time, such as the bottles, the tastings and the moves of a cellar.

- **\`pill\`** for views of a screen, \`link\` under a title or in a card.
- **Two to five tabs**, each named by a noun.
- **Not for** steps the user goes through in order, which a \`Stepper\` shows.

[Every prop of the Tabs of Nuxt UI](https://ui.nuxt.com/docs/components/tabs), with its examples.`,
      },
    },
  },
  args: {
    class: 'w-96',
    items: [
      { label: 'Bottles', icon: 'i-lucide-wine', content: '128 bottles in this cellar.' },
      { label: 'Tastings', icon: 'i-lucide-notebook-pen', content: '12 tastings noted.' },
      { label: 'Moves', icon: 'i-lucide-arrow-left-right', content: '3 bottles moved this month.' },
    ],
  },
} satisfies Meta<DefineComponent<TabsProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UTabs }, `
<UTabs :items="[{ label: 'Bottles' }, { label: 'Tastings' }]" :content="false" class="w-80" />
<UTabs :items="[{ label: 'Bottles' }, { label: 'Tastings' }]" :content="false" variant="link" class="w-80" />
`, { layout: 'grid gap-6', height: '130px' });

export const Colors: Story = {
  ...showcase({ UTabs }, `
<UTabs v-for="color in colors" :key="color" :color :items="[{ label: color }, { label: 'Tastings' }]" :content="false"
  class="w-80" />
`, { height: '420px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
