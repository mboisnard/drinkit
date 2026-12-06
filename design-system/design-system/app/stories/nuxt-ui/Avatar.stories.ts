import UAvatar from '@nuxt/ui/components/Avatar.vue';
import UAvatarGroup from '@nuxt/ui/components/AvatarGroup.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Display/Avatar',
  component: UAvatar,
  parameters: {
    docs: {
      description: {
        component: `The face of a person, or their initials, such as the members who share a cellar.

- **\`alt\`** names the person: it gives the initials when there is no picture, and the text a screen reader reads.
- **\`AvatarGroup\`** stacks the members of a cellar, \`max\` keeping the rest as a count.
- **Not for** the picture of a bottle, which keeps its proportions.

[Every prop of the Avatar of Nuxt UI](https://ui.nuxt.com/docs/components/avatar), with its examples.`,
      },
    },
  },
  args: { alt: 'Camille Martin', size: 'lg' },
} satisfies Meta<typeof UAvatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = showcase({ UAvatar }, `
<UAvatar v-for="size in ['xs', 'sm', 'md', 'lg', 'xl', '2xl']" :key="size" :size alt="Camille Martin" />
`);

export const Group: Story = showcase({ UAvatar, UAvatarGroup }, `
<UAvatarGroup :max="3">
  <UAvatar alt="Camille Martin" />
  <UAvatar alt="Hugo Bernard" />
  <UAvatar alt="Léa Petit" />
  <UAvatar alt="Noé Durand" />
</UAvatarGroup>
`);

export const SizesInDark: Story = { ...Sizes, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
