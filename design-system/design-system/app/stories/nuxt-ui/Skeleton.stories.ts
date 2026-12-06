import USkeleton from '@nuxt/ui/components/Skeleton.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Feedback/Skeleton',
  component: USkeleton,
  parameters: {
    docs: {
      description: {
        component: `The shape of content that loads, such as a list of bottles while the API answers.

- **The shape of what comes**, so that the page does not jump once it arrives.
- **Shown after a short wait**, about 300 ms: a fast answer shows no skeleton at all.
- **Not for** a task with an end, which a \`Progress\` measures.

[Every prop of the Skeleton of Nuxt UI](https://ui.nuxt.com/docs/components/skeleton), with its examples.`,
      },
    },
  },
  args: { class: 'h-4 w-64' },
} satisfies Meta<typeof USkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ABottleInAList: Story = showcase({ USkeleton }, `
<USkeleton class="size-12 rounded-full" />
<div class="grid gap-2">
  <USkeleton class="h-4 w-64" />
  <USkeleton class="h-4 w-40" />
</div>
`);

export const ABottleInAListInDark: Story = {
  ...ABottleInAList,
  tags: ['!dev', '!autodocs'],
  globals: { theme: 'dark' },
};
