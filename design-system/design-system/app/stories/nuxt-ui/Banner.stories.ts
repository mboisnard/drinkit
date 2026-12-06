import UBanner from '@nuxt/ui/components/Banner.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/banner';

const meta = {
  title: 'Nuxt UI/Feedback/Banner',
  component: UBanner,
  parameters: {
    docs: {
      description: {
        component: `A message across the top of the app, about the app itself, such as a maintenance to come.

- **One at a time**, above the header; \`close\` with an \`id\` remembers that the user closed it.
- **\`warning\`** for what will stop the user, \`info\` for news.
- **Not for** a message about a page, which an \`Alert\` keeps in it.

[Every prop of the Banner of Nuxt UI](https://ui.nuxt.com/docs/components/banner), with its examples.`,
      },
    },
  },
  args: {
    title: 'DrinkIt will be unavailable on Sunday from 2 to 3 am.',
    icon: 'i-lucide-construction',
    color: 'warning',
    close: true,
    id: 'story-maintenance',
  },
} satisfies Meta<typeof UBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UBanner }, `
<UBanner v-for="color in colors" :key="color" :id="'story-' + color" :color :title="color" icon="i-lucide-info" />
`, { height: '420px', layout: 'grid gap-2', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
