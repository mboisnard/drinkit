import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { dinnerPhotos, pontetCanet } from '../../stories/fixture.ts';
import DkGallery from './DkGallery.vue';

const meta = {
  title: 'DrinkIt/Search and media/DkGallery',
  tags: ['beta'],
  component: DkGallery,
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
} satisfies Meta<typeof DkGallery>;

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

    const close = within(canvasElement.ownerDocument.body).getByRole('button', { name: 'Close' });
    // Measured once the dialog has finished scaling in
    await waitFor(async () => {
      await expect(Math.round(close.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      await expect(Math.round(close.getBoundingClientRect().width)).toBeGreaterThanOrEqual(44);
    });
  },
};

/** One row that scrolls, in a section of a page */
export const Strip: Story = {
  args: { layout: 'strip' },
};

/** The first photo alone */
export const Single: Story = {
  args: { layout: 'single', class: 'w-48' },
};

/** No photo yet: the glyph of the drink stands in, and the app says why beside it */
export const Empty: Story = {
  args: { items: [] },
  render: (args) => ({
    components: { DkGallery },
    setup: () => ({ args }),
    template: '<DkGallery v-bind="args"><template #empty><p class="text-sm text-muted">No photo yet</p></template></DkGallery>',
  }),
};

/** On the screen of a phone, 390 pixels wide */
export const OnAPhone: Story = { ...Playground, globals: { viewport: { value: 'mobile', isRotated: false } } };
