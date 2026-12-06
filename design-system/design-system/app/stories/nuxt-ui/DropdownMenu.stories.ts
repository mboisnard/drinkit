import type { DefineComponent } from 'vue';
import type { DropdownMenuProps } from '@nuxt/ui';
import UButton from '@nuxt/ui/components/Button.vue';
import UDropdownMenu from '@nuxt/ui/components/DropdownMenu.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/DropdownMenu',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UDropdownMenu as unknown as DefineComponent<DropdownMenuProps>,
  parameters: {
    docs: {
      story: { height: '260px' },
      description: {
        component: `The secondary actions on an item, behind a button, such as those of a bottle in a list.

- **Its trigger** is a \`neutral\` \`ghost\` button, often an ellipsis with its \`aria-label\`.
- **Groups**, one array each, set the destructive action apart, last and in \`error\`.
- **Not for** the main action of a screen, which stays in sight as a \`Button\`.

[Every prop of the DropdownMenu of Nuxt UI](https://ui.nuxt.com/docs/components/dropdown-menu), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: {
    portal: false,
    defaultOpen: true,
    modal: false,
    items: [
      [
        { label: 'Note a tasting', icon: 'i-lucide-notebook-pen' },
        { label: 'Move', icon: 'i-lucide-arrow-left-right', kbds: ['M'] },
      ],
      [{ label: 'Delete', icon: 'i-lucide-trash', color: 'error' }],
    ],
  },
  render: (args) => ({
    components: { UButton, UDropdownMenu },
    setup: () => ({ args }),
    template: `<UDropdownMenu v-bind="args">
      <UButton icon="i-lucide-ellipsis" aria-label="Actions on the bottle" color="neutral" variant="ghost" />
    </UDropdownMenu>`,
  }),
} satisfies Meta<DefineComponent<DropdownMenuProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
