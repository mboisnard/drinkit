import UButton from '@nuxt/ui/components/Button.vue';
import UHeader from '@nuxt/ui/components/Header.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Navigation/Header',
  component: UHeader,
  parameters: {
    docs: {
      description: {
        component: `The bar at the top of every page: the name of the app, which leads home, its links and the user.

- **The default slot** holds the links and the settings on a wide screen; the \`body\` slot holds them again in the
  menu a narrow screen opens.
- **The \`right\` slot** holds who is signed in.
- **One per layout**, never inside a page.

[Every prop of the Header of Nuxt UI](https://ui.nuxt.com/docs/components/header), with its examples.`,
      },
    },
  },
} satisfies Meta<typeof UHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedIn: Story = showcase({ UButton, UHeader }, `
<UHeader title="DrinkIt" to="/" class="w-full">
  <UButton to="/passkeys" color="neutral" variant="ghost" label="Passkeys" />
  <template #right>
    <span>Camille</span>
  </template>
  <template #body>
    <UButton to="/passkeys" color="neutral" variant="ghost" label="Passkeys" />
  </template>
</UHeader>
`, { layout: 'w-full', height: '120px' });
