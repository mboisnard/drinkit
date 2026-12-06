import UButton from '@nuxt/ui/components/Button.vue';
import USlideover from '@nuxt/ui/components/Slideover.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/Slideover',
  component: USlideover,
  parameters: {
    docs: {
      story: { height: '380px' },
      description: {
        component: `A panel from the side of the screen, which keeps the page in sight, such as the filters of a list.

- **On desktop**, for a detail or a form the user fills while looking at the list.
- **On a phone**, a \`Drawer\` from the bottom answers the same need.
- **Not for** a confirmation, which a \`Modal\` asks.

[Every prop of the Slideover of Nuxt UI](https://ui.nuxt.com/docs/components/slideover), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: {
    title: 'Filters',
    description: '128 bottles match.',
    portal: false,
    defaultOpen: true,
    overlay: false,
  },
  render: (args) => ({
    components: { UButton, USlideover },
    setup: () => ({ args }),
    template: `<USlideover v-bind="args">
      <template #body><p>Families, vintages and regions.</p></template>
      <template #footer><UButton label="Show the bottles" /></template>
    </USlideover>`,
  }),
} satisfies Meta<typeof USlideover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filters: Story = {};

export const FiltersInDark: Story = { ...Filters, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
