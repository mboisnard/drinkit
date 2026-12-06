import ULink from '@nuxt/ui/components/Link.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Navigation/Link',
  component: ULink,
  parameters: {
    docs: {
      description: {
        component: `A link inside a text or a list, such as the estate of a bottle.

- **\`to\`** for a page of the app, which the router opens; \`target="_blank"\` only for another site.
- **\`raw\`** drops its classes, to style a whole card as a link.
- **Not for** an action, which a \`Button\` holds, even shown as a link with \`variant="link"\`.

[Every prop of the Link of Nuxt UI](https://ui.nuxt.com/docs/components/link), with its examples.`,
      },
    },
  },
  args: { to: '/cellars' },
  render: (args) => ({
    components: { ULink },
    setup: () => ({ args }),
    template: '<p>128 bottles. <ULink v-bind="args">See the cellars</ULink></p>',
  }),
} satisfies Meta<typeof ULink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = showcase({ ULink }, `
<ULink to="/cellars">Inactive</ULink>
<ULink to="/cellars" active>Active</ULink>
<ULink to="/cellars" disabled>Disabled</ULink>
`, { layout: 'flex gap-6' });

export const StatesInDark: Story = { ...States, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
