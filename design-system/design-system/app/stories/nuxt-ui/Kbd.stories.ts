import UKbd from '@nuxt/ui/components/Kbd.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/kbd';

const meta = {
  title: 'Nuxt UI/Display/Kbd',
  component: UKbd,
  parameters: {
    docs: {
      description: {
        component: `A key of the keyboard, such as the shortcut of the search.

- **\`value\`** takes a key or a name such as \`meta\`, which shows ⌘ on a Mac and Ctrl elsewhere.
- **\`outline\`**, the default, beside a text; inside a \`Tooltip\` or a menu, they show by themselves.
- **Not for** a code the user types, which is a \`<code>\`.

[Every prop of the Kbd of Nuxt UI](https://ui.nuxt.com/docs/components/kbd), with its examples.`,
      },
    },
  },
  args: { value: 'K' },
} satisfies Meta<typeof UKbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  ...showcase({ UKbd }, `
<div v-for="variant in variants" :key="variant" class="flex flex-wrap gap-3">
  <UKbd v-for="color in colors" :key="color" :color :variant :value="color" />
</div>
`, {
    height: '180px',
    layout: 'grid gap-3',
    setup: () => ({ colors: Object.keys(theme.variants.color), variants: Object.keys(theme.variants.variant) }),
  }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
