import UPageHeader from '@nuxt/ui/components/PageHeader.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Display/PageHeader',
  component: UPageHeader,
  parameters: {
    docs: {
      description: {
        component: `The title of a page, its only \`h1\`, with a line that says what the page holds.

- **\`title\`** names the page as the menu does, such as « My cellars ».
- **\`description\`** gives the count or the state of what follows, such as « 3 cellars ».
- **Not for** a section inside the page, whose title is a heading of the content.

[Every prop of the PageHeader of Nuxt UI](https://ui.nuxt.com/docs/components/page-header), with its examples.`,
      },
    },
  },
  args: { title: 'My cellars', description: '3 cellars' },
} satisfies Meta<typeof UPageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithoutDescription: Story = { args: { title: 'Passkeys', description: undefined } };
