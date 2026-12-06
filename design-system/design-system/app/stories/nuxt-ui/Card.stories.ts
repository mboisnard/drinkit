import UCard from '@nuxt/ui/components/Card.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Display/Card',
  component: UCard,
  parameters: {
    docs: {
      description: {
        component: `A block of content that belongs together, such as a cellar in a list, with an optional header and footer.

- **\`outline\`**, the default, on the page background; \`soft\` or \`subtle\` to set a block apart.
- **\`solid\`** inverts the colors: keep it for one block that must stand out.
- **A bottle** shows through its \`Dk\` card once it exists, which composes this one.

[Every prop of the Card of Nuxt UI](https://ui.nuxt.com/docs/components/card), with its examples.`,
      },
    },
  },
} satisfies Meta<typeof UCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = showcase({ UCard }, `
<UCard><p class="font-medium">Outline</p><p>Cave du bas, 42 bottles.</p></UCard>
<UCard variant="soft"><p class="font-medium">Soft</p><p>Cave du bas, 42 bottles.</p></UCard>
<UCard variant="subtle"><p class="font-medium">Subtle</p><p>Cave du bas, 42 bottles.</p></UCard>
<UCard variant="solid"><p class="font-medium">Solid</p><p>Cave du bas, 42 bottles.</p></UCard>
`, { height: '480px', layout: 'grid gap-3' });

export const WithHeaderAndFooter: Story = showcase({ UCard }, `
<UCard>
  <template #header><p class="font-medium">Cave du bas</p></template>
  <p>42 bottles, 6 to drink this year.</p>
  <template #footer><p class="text-muted text-sm">Updated today</p></template>
</UCard>
`, { height: '220px' });

export const VariantsInDark: Story = { ...Variants, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
