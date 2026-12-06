import UToast from '@nuxt/ui/components/Toast.vue';
import UToaster from '@nuxt/ui/components/Toaster.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/toast';

const meta = {
  title: 'Nuxt UI/Feedback/Toast',
  component: UToast,
  parameters: {
    docs: {
      description: {
        component: `The short outcome of an action, which goes away by itself, such as « Bottle added ».

- **Called, never written in a template**: \`useToast().add({ title, color })\` from \`#imports\`, and the
  \`UToaster\` of the layout shows it.
- **An Undo action** rather than a confirmation, for an action that can be reversed.
- **Not for** an error the user must act on: an \`Alert\` keeps it in the page.

The stories below keep each toast open, with no progress bar.

[Every prop of the Toast of Nuxt UI](https://ui.nuxt.com/docs/components/toast), with its examples.`,
      },
    },
  },
} satisfies Meta<typeof UToast>;

export default meta;
type Story = StoryObj<typeof meta>;

// The toaster gives each toast its provider, in the flow of the story rather than in a portal, where the accessibility
// check reaches it. Kept open, a toast would give its progress bar the value NaN
function inToaster(toasts: string): string {
  return `
<UToaster :portal="false" :duration="Infinity" :ui="{ viewport: 'static flex w-96 flex-col gap-3' }">
  ${toasts.trim()}
</UToaster>`;
}

export const WithAction: Story = showcase({ UToast, UToaster }, inToaster(`
<UToast title="Bottle added" description="Château Margaux 2015 is in the cellar." icon="i-lucide-check" color="success"
  :actions="[{ label: 'Undo', color: 'neutral', variant: 'outline' }]" :progress="false" class="relative shrink-0" />
`), { height: '160px' });

export const Colors: Story = {
  ...showcase({ UToast, UToaster }, inToaster(`
<UToast v-for="color in colors" :key="color" :color :title="color" description="Bottle added to the cellar." icon="i-lucide-info"
  :progress="false" class="relative shrink-0" />
`), { height: '620px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color) }) }),
  play: eachTokenColorShows,
};

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
