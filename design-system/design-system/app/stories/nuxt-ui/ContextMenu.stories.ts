import type { DefineComponent } from 'vue';
import type { ContextMenuProps } from '@nuxt/ui';
import UContextMenu from '@nuxt/ui/components/ContextMenu.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fireEvent, within } from 'storybook/test';

const meta = {
  title: 'Nuxt UI/Overlays/ContextMenu',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UContextMenu as unknown as DefineComponent<ContextMenuProps>,
  parameters: {
    docs: {
      story: { height: '240px' },
      description: {
        component: `The actions on an item, on a right click or a long press, such as those of a bottle in a rack.

- **A shortcut** for the actions a \`DropdownMenu\` or a button also offers: a user who never right-clicks loses
  nothing.
- **Groups**, one array each, set the destructive action apart, last and in \`error\`.
- **Not for** an action found nowhere else.

[Every prop of the ContextMenu of Nuxt UI](https://ui.nuxt.com/docs/components/context-menu), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: {
    portal: false,
    modal: false,
    items: [
      [{ label: 'Note a tasting', icon: 'i-lucide-notebook-pen' }, { label: 'Move', icon: 'i-lucide-arrow-left-right' }],
      [{ label: 'Delete', icon: 'i-lucide-trash', color: 'error' }],
    ],
  },
  render: (args) => ({
    components: { UContextMenu },
    setup: () => ({ args }),
    template: `<UContextMenu v-bind="args">
      <div class="grid h-24 w-72 place-items-center rounded-md border border-dashed border-default">
        Right-click the bottle
      </div>
    </UContextMenu>`,
  }),
} satisfies Meta<DefineComponent<ContextMenuProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await fireEvent.contextMenu(canvas.getByText('Right-click the bottle'));

    await expect(await canvas.findByRole('menuitem', { name: 'Delete' })).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
