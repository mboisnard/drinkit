import UButton from '@nuxt/ui/components/Button.vue';
import UTooltip from '@nuxt/ui/components/Tooltip.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/Tooltip',
  component: UTooltip,
  parameters: {
    docs: {
      story: { height: '180px' },
      description: {
        component: `A label of a few words on hover or focus, such as what an icon button does, with its shortcut.

- **An addition**, never the only place of an information: a touch screen has no hover.
- **\`kbds\`** shows the keyboard shortcut of the action, from the \`lg\` breakpoint, where a keyboard is likely.
- **Not for** content the user reads or acts on, which a \`Popover\` holds.

[Every prop of the Tooltip of Nuxt UI](https://ui.nuxt.com/docs/components/tooltip), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: { text: 'Add a bottle', kbds: ['meta', 'B'], portal: false, defaultOpen: true },
  // The toolbar of a cellar, whose icon buttons say what they do on hover: the one of the args stays open
  render: (args) => ({
    components: { UButton, UTooltip },
    setup: () => ({ args }),
    template: `<div class="flex justify-center gap-1 pt-2">
      <UTooltip text="Search"><UButton icon="i-lucide-search" aria-label="Search" color="neutral" variant="ghost" /></UTooltip>
      <UTooltip v-bind="args"><UButton icon="i-lucide-plus" aria-label="Add a bottle" color="neutral" variant="ghost" /></UTooltip>
      <UTooltip text="Filter"><UButton icon="i-lucide-filter" aria-label="Filter" color="neutral" variant="ghost" /></UTooltip>
    </div>`,
  }),
} satisfies Meta<typeof UTooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** On a name cut by the width of its column, the tooltip gives it whole */
export const OnATruncatedName: Story = {
  args: { text: 'Domaine Leflaive, Puligny-Montrachet 1er Cru Les Pucelles', kbds: [] },
  render: (args) => ({
    components: { UButton, UTooltip },
    setup: () => ({ args }),
    template: `<div class="flex justify-center pt-2">
      <UTooltip v-bind="args"><UButton :label="args.text" variant="link" color="neutral" class="w-48" /></UTooltip>
    </div>`,
  }),
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
