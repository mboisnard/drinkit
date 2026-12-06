import UButton from '@nuxt/ui/components/Button.vue';
import UDrawer from '@nuxt/ui/components/Drawer.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/Drawer',
  component: UDrawer,
  parameters: {
    docs: {
      story: { height: '320px' },
      description: {
        component: `A sheet from the bottom of a phone, which the user drags down to close, such as the actions on a bottle.

- **On a phone**, in place of a \`Modal\` or a \`Slideover\`: the thumb reaches it.
- **Its handle** says it can be dragged; \`dismissible\` false keeps it open until the user chooses.
- **Not for** desktop, where a \`Modal\` or a \`Slideover\` answers the same need.

[Every prop of the Drawer of Nuxt UI](https://ui.nuxt.com/docs/components/drawer), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: {
    title: 'Château Margaux 2015',
    description: 'Cave du bas, rack B, row 3.',
    portal: false,
    defaultOpen: true,
    overlay: false,
  },
  render: (args) => ({
    components: { UButton, UDrawer },
    setup: () => ({ args }),
    template: `<UDrawer v-bind="args">
      <template #body>
        <div class="grid gap-2">
          <UButton label="Note a tasting" icon="i-lucide-notebook-pen" color="neutral" variant="ghost" block />
          <UButton label="Move the bottle" icon="i-lucide-arrow-left-right" color="neutral" variant="ghost" block />
        </div>
      </template>
    </UDrawer>`,
  }),
} satisfies Meta<typeof UDrawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Actions: Story = {};

export const ActionsInDark: Story = { ...Actions, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
