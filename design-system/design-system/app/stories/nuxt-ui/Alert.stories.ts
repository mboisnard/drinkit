import UAlert from '@nuxt/ui/components/Alert.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/alert';

const meta = {
  title: 'Nuxt UI/Feedback/Alert',
  component: UAlert,
  parameters: {
    docs: {
      description: {
        component: `A message that stays in the page, beside the content it is about.

- **\`error\`** for what failed and must be fixed, such as the error of a form the backend refused.
- **\`warning\`** for a risk, **\`info\`** for a hint, **\`success\`** after a change the page now shows.
- **Not for** the outcome of an action that leaves the page as it is: a \`Toast\` says it and goes away.

[Every prop of the Alert of Nuxt UI](https://ui.nuxt.com/docs/components/alert), with its examples.`,
      },
    },
  },
  args: {
    title: 'The cellar is full',
    description: 'Move a bottle to another rack before adding one.',
    icon: 'i-lucide-triangle-alert',
    color: 'warning',
    variant: 'soft',
  },
} satisfies Meta<typeof UAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UAlert }, `
<UAlert title="Solid" description="A message in the page." icon="i-lucide-info" />
<UAlert title="Outline" description="A message in the page." icon="i-lucide-info" variant="outline" />
<UAlert title="Soft" description="A message in the page." icon="i-lucide-info" variant="soft" />
<UAlert title="Subtle" description="A message in the page." icon="i-lucide-info" variant="subtle" />
`, { height: '420px', layout: 'grid gap-3' });

export const Colors: Story = {
  ...showcase({ UAlert }, `
<template v-for="color in colors" :key="color">
  <UAlert v-for="variant in variants" :key="variant" :color :variant :title="color" :description="variant" />
</template>
`, {
    height: '640px',
    layout: 'grid grid-cols-4 gap-3',
    setup: () => ({ colors: Object.keys(theme.variants.color), variants: Object.keys(theme.variants.variant) }),
  }),
  play: eachTokenColorShows,
};

export const WithActions: Story = showcase({ UAlert }, `
<UAlert
  title="The bottle could not be saved"
  description="The vintage must be a year, such as 2018."
  icon="i-lucide-circle-x"
  color="error"
  variant="subtle"
  :actions="[{ label: 'Try again', color: 'error', variant: 'outline' }]"
  close
/>
`, { height: '150px', layout: 'grid gap-3' });

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
