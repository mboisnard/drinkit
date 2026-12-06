import USeparator from '@nuxt/ui/components/Separator.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/separator';

const meta = {
  title: 'Nuxt UI/Display/Separator',
  component: USeparator,
  parameters: {
    docs: {
      description: {
        component: `A line between two groups of content, such as « or » between two ways to sign in.

- **\`neutral\`**, the default: a separator sets apart, it draws no attention.
- **\`label\`** names the break when it helps, such as « or ».
- **Not for** the outline of a block, which a \`Card\` draws.

[Every prop of the Separator of Nuxt UI](https://ui.nuxt.com/docs/components/separator), with its examples.`,
      },
    },
  },
  args: { label: 'or', class: 'w-80' },
} satisfies Meta<typeof USeparator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ USeparator }, `
<USeparator v-for="color in colors" :key="color" :color :label="color" class="w-80" />
`, { height: '300px', layout: 'grid gap-4', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
