import type { DefineComponent } from 'vue';
import type { BreadcrumbProps } from '@nuxt/ui';
import UBreadcrumb from '@nuxt/ui/components/Breadcrumb.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Navigation/Breadcrumb',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UBreadcrumb as unknown as DefineComponent<BreadcrumbProps>,
  parameters: {
    docs: {
      description: {
        component: `Where a page sits, from the cellar down to the bottle, each level a link back up.

- **The last item** is the current page: it takes no \`to\`.
- **On mobile**, keep the parent alone, since the path no longer fits.
- **Not for** the views of one page, which \`Tabs\` switch.

[Every prop of the Breadcrumb of Nuxt UI](https://ui.nuxt.com/docs/components/breadcrumb), with its examples.`,
      },
    },
  },
  args: {
    items: [
      { label: 'Cellars', icon: 'i-lucide-warehouse', to: '/cellars' },
      { label: 'Cave du bas', to: '/cellars/1' },
      { label: 'Château Margaux 2015' },
    ],
  },
} satisfies Meta<DefineComponent<BreadcrumbProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
