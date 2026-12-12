import UContainer from '@nuxt/ui/components/Container.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Display/Container',
  component: UContainer,
  parameters: {
    docs: {
      description: {
        component: `The column of a page: its content centred, as wide as \`ui.container\` at most, with the margins of the screen.

- **One per page**, around its header and its content, so that every page lines up with the header.
- **Not for** a card or a form, whose width comes from its own classes, such as \`max-w-sm\`.

[Every prop of the Container of Nuxt UI](https://ui.nuxt.com/docs/components/container), with its examples.`,
      },
    },
  },
} satisfies Meta<typeof UContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = showcase({ UContainer }, `
<UContainer class="w-full">
  <p class="rounded-md border border-default bg-elevated p-4">The content of the page</p>
</UContainer>
`, { layout: 'w-full' });
