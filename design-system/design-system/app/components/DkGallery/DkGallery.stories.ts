import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { dinnerPhotos, pontetCanet } from '../../stories/fixture.ts';
import DkGallery from './DkGallery.vue';
import type { DkGalleryProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const gallery = DkGallery as unknown as DefineComponent<DkGalleryProps>;

const meta = {
  title: 'DrinkIt/Search and media/DkGallery',
  component: gallery,
  parameters: {
    docs: {
      story: { height: '300px' },
      description: {
        component: `The photos of a bottle or of a moment, each opened full screen in a dialog, and the glyph of the
drink when there is none.

- **\`alt\`** of each photo says what it shows, and names the button that opens it.
- **\`layout\`**: \`grid\` on a page of photos, \`strip\` in a section of a page, \`single\` for one photo.
- **Not for** taking or sending a photo, which waits for the file storage of the app.`,
      },
    },
  },
  args: { items: dinnerPhotos, family: pontetCanet.family, type: pontetCanet.type, label: 'Photos of the dinner', class: 'w-80' },
} satisfies Meta<typeof gallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Camille pouring the Pontet-Canet' }));

    // The dialog shows once it has opened, in a portal
    await waitFor(async () => {
      await expect(within(canvasElement.ownerDocument.body).getByRole('dialog', { name: 'Photos of the dinner' }))
        .toBeVisible();
    });
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** One row that scrolls, in a section of a page */
export const Strip: Story = {
  args: { layout: 'strip' },
};

export const StripInDark: Story = { ...Strip, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The first photo alone */
export const Single: Story = {
  args: { layout: 'single', class: 'w-48' },
};

export const SingleInDark: Story = { ...Single, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** No photo yet: the glyph of the drink stands in, and the app says why beside it */
export const Empty: Story = {
  args: { items: [] },
  render: (args) => ({
    components: { DkGallery: gallery },
    setup: () => ({ args }),
    template: '<DkGallery v-bind="args"><template #empty><p class="text-sm text-muted">No photo yet</p></template></DkGallery>',
  }),
};

export const EmptyInDark: Story = { ...Empty, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
