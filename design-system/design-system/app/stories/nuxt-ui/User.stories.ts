import UUser from '@nuxt/ui/components/User.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Display/User',
  component: UUser,
  parameters: {
    docs: {
      description: {
        component: `A person with their avatar and a line about them, such as a member of a shared cellar.

- **\`description\`** says their role in the cellar or what they did.
- **\`to\`** makes the whole block a link to their page.
- **Not for** the avatar alone, in a group or a header, which an \`Avatar\` shows.

[Every prop of the User of Nuxt UI](https://ui.nuxt.com/docs/components/user), with its examples.`,
      },
    },
  },
  args: { name: 'Camille Martin', description: 'Owner of the cave du bas' },
  // Storybook's types merge the prop avatar with the slot of the same name, which a template keeps apart
  render: (args) => ({
    components: { UUser },
    setup: () => ({ args }),
    template: `<UUser v-bind="args" :avatar="{ alt: 'Camille Martin' }" />`,
  }),
} satisfies Meta<typeof UUser>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = showcase({ UUser }, `
<UUser v-for="size in ['sm', 'md', 'lg']" :key="size" :size name="Camille Martin" description="Owner"
  :avatar="{ alt: 'Camille Martin' }" />
`, { layout: 'grid gap-3', height: '180px' });

export const SizesInDark: Story = { ...Sizes, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
