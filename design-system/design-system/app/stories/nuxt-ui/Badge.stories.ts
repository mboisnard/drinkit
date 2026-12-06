import UBadge from '@nuxt/ui/components/Badge.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/badge';

const meta = {
  title: 'Nuxt UI/Display/Badge',
  component: UBadge,
  parameters: {
    docs: {
      description: {
        component: `A short status or attribute beside what it qualifies, such as a format or the state of a bottle.

- **A word of the domain** with its own color and icon goes through its \`Dk\` component, such as the phase of a
  drinking window, which the vocabulary of the layer binds to a color.
- **\`soft\` or \`subtle\`** in a dense list, \`solid\` for the one status that must catch the eye.
- **Not for** an action, which is a \`Button\`, nor a sentence, which is an \`Alert\`.

[Every prop of the Badge of Nuxt UI](https://ui.nuxt.com/docs/components/badge), with its examples.`,
      },
    },
  },
  args: { label: 'Magnum', color: 'neutral', variant: 'soft', size: 'md' },
} satisfies Meta<typeof UBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UBadge }, `
<UBadge label="Solid" />
<UBadge label="Outline" variant="outline" />
<UBadge label="Soft" variant="soft" />
<UBadge label="Subtle" variant="subtle" />
`);

export const Colors: Story = {
  ...showcase({ UBadge }, `
<div v-for="variant in variants" :key="variant" class="flex flex-wrap gap-3">
  <UBadge v-for="color in colors" :key="color" :color :variant :label="color" />
</div>
`, { height: '300px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color), variants: Object.keys(theme.variants.variant) }) }),
  play: eachTokenColorShows,
};

export const Sizes: Story = showcase({ UBadge }, `
<UBadge label="xs" size="xs" />
<UBadge label="sm" size="sm" />
<UBadge label="md" size="md" />
<UBadge label="lg" size="lg" />
<UBadge label="xl" size="xl" />
`);

export const WithIcon: Story = showcase({ UBadge }, `
<UBadge label="Opened" icon="i-lucide-wine" color="info" variant="soft" />
<UBadge label="Sealed" icon="i-lucide-lock" color="neutral" variant="outline" />
`);

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
