import UPagination from '@nuxt/ui/components/Pagination.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Navigation/Pagination',
  component: UPagination,
  parameters: {
    docs: {
      description: {
        component: `The pages of a long list, such as the bottles of a large cellar.

- **\`total\`** and \`items-per-page\` come from the API, \`page\` from the URL, so that a page can be shared.
- **\`show-edges\`** keeps the first and the last page in sight.
- **Not for** a feed the user scrolls, which loads the next page as it goes.

[Every prop of the Pagination of Nuxt UI](https://ui.nuxt.com/docs/components/pagination), with its examples.`,
      },
    },
  },
  args: { total: 128, itemsPerPage: 12, defaultPage: 4, showEdges: true },
} satisfies Meta<typeof UPagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = showcase({ UPagination }, `
<UPagination :total="128" :items-per-page="12" :default-page="4" aria-label="Outline" />
<UPagination :total="128" :items-per-page="12" :default-page="4" variant="ghost" active-variant="soft" aria-label="Ghost" />
`, { layout: 'grid gap-4', height: '130px' });

export const VariantsInDark: Story = { ...Variants, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
