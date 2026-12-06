import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { eachTokenColorShows, showcase } from './showcase.ts';
import theme from '#build/ui/button';

const meta = {
  title: 'Nuxt UI/Actions/Button',
  component: UButton,
  parameters: {
    docs: {
      description: {
        component: `The action of a page, a form or a dialog. Its label is a verb, such as « Add a bottle ».

- **One \`primary\` \`solid\` button per screen**, for its main action. The other actions take \`neutral\` with
  \`outline\` or \`ghost\`.
- **\`error\`** for a deletion, which a \`Modal\` confirms first.
- **An icon alone** needs an \`aria-label\`, the text a screen reader reads.
- **Not for** a link inside a text: give the button a \`to\` and it renders a link, styled as a button.

[Every prop of the Button of Nuxt UI](https://ui.nuxt.com/docs/components/button), with its examples.`,
      },
    },
  },
  args: { label: 'Add a bottle', color: 'primary', variant: 'solid', size: 'md' },
} satisfies Meta<typeof UButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UButton }, `
<UButton label="Solid" />
<UButton label="Outline" variant="outline" />
<UButton label="Soft" variant="soft" />
<UButton label="Subtle" variant="subtle" />
<UButton label="Ghost" variant="ghost" />
<UButton label="Link" variant="link" />
`);

export const Colors: Story = {
  ...showcase({ UButton }, `
<div v-for="variant in variants" :key="variant" class="flex flex-wrap gap-3">
  <UButton v-for="color in colors" :key="color" :color :variant :label="color" />
</div>
`, { height: '300px', layout: 'grid gap-3', setup: () => ({ colors: Object.keys(theme.variants.color), variants: Object.keys(theme.variants.variant) }) }),
  play: eachTokenColorShows,
};

export const Sizes: Story = showcase({ UButton }, `
<UButton label="xs" size="xs" />
<UButton label="sm" size="sm" />
<UButton label="md" size="md" />
<UButton label="lg" size="lg" />
<UButton label="xl" size="xl" />
`);

export const WithIcon: Story = showcase({ UButton }, `
<UButton label="Add a bottle" icon="i-lucide-plus" />
<UButton label="Next" trailing-icon="i-lucide-arrow-right" color="neutral" variant="outline" />
<UButton icon="i-lucide-pencil" aria-label="Rename the cellar" color="neutral" variant="ghost" />
`);

export const States: Story = showcase({ UButton }, `
<UButton label="Saving" loading />
<UButton label="Unavailable" disabled />
<UButton label="Delete the cellar" color="error" />
`);

export const ColorsInDark: Story = { ...Colors, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
