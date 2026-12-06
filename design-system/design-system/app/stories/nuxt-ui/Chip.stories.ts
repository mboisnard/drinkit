import UButton from '@nuxt/ui/components/Button.vue';
import UChip from '@nuxt/ui/components/Chip.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/chip';

const meta = {
  title: 'Nuxt UI/Display/Chip',
  component: UChip,
  parameters: {
    docs: {
      description: {
        component: `A dot or a count on the corner of an element, such as the bottles to drink soon on the cellars icon.

- **\`text\`** for a count, kept short; no text for a dot that only says « something new ».
- **The element it marks** says the rest in its \`aria-label\`, since the dot alone reads nothing.
- **Not for** a status beside a word, which a \`Badge\` says.

[Every prop of the Chip of Nuxt UI](https://ui.nuxt.com/docs/components/chip), with its examples.`,
      },
    },
  },
  args: { text: 3, size: '3xl' },
  render: (args) => ({
    components: { UButton, UChip },
    setup: () => ({ args }),
    template: `<UChip v-bind="args">
      <UButton icon="i-lucide-warehouse" aria-label="Cellars, 3 bottles to drink soon" color="neutral" variant="soft" />
    </UChip>`,
  }),
} satisfies Meta<typeof UChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UButton, UChip }, `
<UChip v-for="color in colors" :key="color" :color size="lg">
  <UButton :label="color" color="neutral" variant="outline" />
</UChip>
`, { setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
