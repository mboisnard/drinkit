import UEmpty from '@nuxt/ui/components/Empty.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Feedback/Empty',
  component: UEmpty,
  parameters: {
    docs: {
      description: {
        component: `What a list or a page shows when it holds nothing yet, with the action that fills it.

- **The title says what is missing**, the description what to do, the action does it.
- **A drink icon** of the layer, such as \`i-drinkit-cellar\`, rather than an illustration.

[Every prop of the Empty of Nuxt UI](https://ui.nuxt.com/docs/components/empty), with its examples.`,
      },
    },
  },
} satisfies Meta<typeof UEmpty>;

export default meta;
type Story = StoryObj<typeof meta>;

// Through the template: Storybook mixes the actions prop with the slot of the same name
export const Default: Story = showcase({ UEmpty }, `
<UEmpty
  icon="i-drinkit-cellar"
  title="No cellar yet"
  description="Create a cellar to start adding bottles."
  :actions="[{ label: 'Create a cellar' }]"
/>
`, { height: '300px' });

export const DefaultInDark: Story = { ...Default, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
