import type { DefineComponent } from 'vue';
import type { CommandPaletteProps } from '@nuxt/ui';
import UCommandPalette from '@nuxt/ui/components/CommandPalette.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/CommandPalette',
  // The slots Nuxt UI types for this generic component fit no component type of Vue: its props type stands for it
  component: UCommandPalette as unknown as DefineComponent<CommandPaletteProps>,
  parameters: {
    docs: {
      story: { height: '340px' },
      description: {
        component: `A search across the app and its actions, opened from anywhere with ⌘K, such as finding a bottle.

- **In a \`Modal\`**, opened by a shortcut that \`defineShortcuts\` binds and a search button of the header.
- **Groups** set the bottles apart from the cellars and the actions; a group of the API takes \`ignore-filter\`.
- **Not for** a filter of the list in sight, which an \`Input\` above it holds.

[Every prop of the CommandPalette of Nuxt UI](https://ui.nuxt.com/docs/components/command-palette), with its examples.`,
      },
    },
  },
  args: {
    placeholder: 'Search a bottle, a cellar, an action',
    class: 'h-72 w-[28rem] rounded-md border border-default',
    groups: [
      {
        id: 'bottles',
        label: 'Bottles',
        items: [
          { label: 'Château Margaux 2015', suffix: 'Cave du bas', icon: 'i-lucide-wine' },
          { label: 'Domaine Leflaive 2019', suffix: 'Cave du haut', icon: 'i-lucide-wine' },
        ],
      },
      {
        id: 'actions',
        label: 'Actions',
        items: [{ label: 'Add a bottle', icon: 'i-lucide-plus', kbds: ['meta', 'B'] }],
      },
    ],
  },
} satisfies Meta<DefineComponent<CommandPaletteProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
