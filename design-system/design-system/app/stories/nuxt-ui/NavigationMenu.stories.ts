import type { DefineComponent } from 'vue';
import type { NavigationMenuProps } from '@nuxt/ui';
import UNavigationMenu from '@nuxt/ui/components/NavigationMenu.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const ITEMS = [
  { label: 'Cellars', icon: 'i-lucide-warehouse', active: true },
  { label: 'Tastings', icon: 'i-lucide-notebook-pen' },
  { label: 'Wishlist', icon: 'i-lucide-heart', badge: 4 },
];

const meta = {
  title: 'Nuxt UI/Navigation/NavigationMenu',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UNavigationMenu as unknown as DefineComponent<NavigationMenuProps>,
  parameters: {
    docs: {
      description: {
        component: `The sections of the app, in its header on desktop or its sidebar.

- **Each item** takes a \`to\`: the router marks the current section \`active\`.
- **\`horizontal\`** in a header, \`vertical\` in a sidebar or the menu of a phone.
- **Not for** the actions of a page, which are buttons.

[Every prop of the NavigationMenu of Nuxt UI](https://ui.nuxt.com/docs/components/navigation-menu), with its examples.`,
      },
    },
  },
  args: { items: ITEMS },
} satisfies Meta<DefineComponent<NavigationMenuProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UNavigationMenu }, `
<UNavigationMenu :items aria-label="Pill" />
<UNavigationMenu :items variant="link" aria-label="Link" />
`, { layout: 'grid gap-4', height: '130px', setup: () => ({ items: ITEMS }) });

export const Vertical: Story = showcase({ UNavigationMenu }, `
<UNavigationMenu :items orientation="vertical" class="w-56" />
`, { height: '160px', setup: () => ({ items: ITEMS }) });

export const VariantsInDark: Story = { ...Variants, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
