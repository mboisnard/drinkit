import type { DefineComponent } from 'vue';
import type { TableProps } from '@nuxt/ui';
import UTable from '@nuxt/ui/components/Table.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Display/Table',
  // The slots Nuxt UI types for this generic component fit no component type of Vue: its props type stands for it
  component: UTable as unknown as DefineComponent<TableProps>,
  parameters: {
    docs: {
      story: { height: '260px' },
      description: {
        component: `Rows the user compares column by column, such as the bottles of a cellar on desktop.

- **\`columns\`** name each header and format each cell; a figure aligns right.
- **\`loading\`** while the API answers, \`empty\` once it answered nothing.
- **Not for** a phone, where a list of \`Card\`s reads better than columns cut off.

[Every prop of the Table of Nuxt UI](https://ui.nuxt.com/docs/components/table), with its examples.`,
      },
    },
  },
  args: {
    caption: 'Bottles of the cellar',
    columns: [
      { accessorKey: 'wine', header: 'Wine' },
      { accessorKey: 'vintage', header: 'Vintage' },
      { accessorKey: 'quantity', header: 'Quantity' },
    ],
    data: [
      { wine: 'Château Margaux', vintage: 2015, quantity: 6 },
      { wine: 'Domaine Leflaive, Puligny-Montrachet', vintage: 2019, quantity: 3 },
      { wine: 'Domaine Weinbach, Riesling', vintage: 2020, quantity: 12 },
    ],
  },
} satisfies Meta<DefineComponent<TableProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Loading: Story = { args: { data: [], loading: true } };

export const Empty: Story = { args: { data: [], empty: 'No bottle in this cellar yet.' } };

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
