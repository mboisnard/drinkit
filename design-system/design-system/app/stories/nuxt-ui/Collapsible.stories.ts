import UButton from '@nuxt/ui/components/Button.vue';
import UCollapsible from '@nuxt/ui/components/Collapsible.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Display/Collapsible',
  component: UCollapsible,
  parameters: {
    docs: {
      story: { height: '180px' },
      description: {
        component: `One block the user shows or hides, such as the full notes of a tasting under its summary.

- **Its trigger** is a button that says what it opens, with a chevron that turns.
- **Closed by default**, unless the user came for its content.
- **Not for** several sections, which an \`Accordion\` holds.

[Every prop of the Collapsible of Nuxt UI](https://ui.nuxt.com/docs/components/collapsible), with its examples.`,
      },
    },
  },
  args: { defaultOpen: true, class: 'w-80' },
  render: (args) => ({
    components: { UButton, UCollapsible },
    setup: () => ({ args }),
    template: `<UCollapsible v-bind="args">
      <UButton label="Tasting notes" trailing-icon="i-lucide-chevron-down" color="neutral" variant="ghost" block />
      <template #content><p class="p-2">Ripe cherry, leather, a long and fresh finish.</p></template>
    </UCollapsible>`,
  }),
} satisfies Meta<typeof UCollapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
