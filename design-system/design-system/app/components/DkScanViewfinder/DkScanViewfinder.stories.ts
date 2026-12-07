import type { DefineComponent } from 'vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fn, userEvent, within } from 'storybook/test';
import DkScanViewfinder from './DkScanViewfinder.vue';
import type { DkScanViewfinderProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const scanViewfinder = DkScanViewfinder as unknown as DefineComponent<DkScanViewfinderProps>;

const onWithoutCamera = fn();

const meta = {
  title: 'DrinkIt/Scan and AI/DkScanViewfinder',
  component: scanViewfinder,
  parameters: {
    docs: {
      story: { height: '720px' },
      description: {
        component: `The viewfinder of a scan: a frame shaped by its mode, a tip, the switch between a label, a wine list
and a barcode, the torch and the round button that takes the photo. The app draws the camera in the default slot and
handles the photo: the viewfinder never touches the camera.

- **Dark whatever the theme**, as a camera view.
- **\`withoutCameraLabel\`** is always offered, the way in when the camera is refused or missing.
- **The \`hint\` slot** is announced as it changes, such as « Label detected » with \`detected\`.
- **Not for** typing a bottle in, which is a form, nor an import of a file, which is a screen.`,
      },
    },
  },
  args: {
    modeLabels: { label: 'Label', menu: 'Wine list', barcode: 'Barcode' },
    captureLabel: 'Take a photo',
    withoutCameraLabel: 'Add without the camera',
    torchLabel: 'Torch',
    class: 'max-w-sm',
  },
  render: (args) => ({
    components: { DkScanViewfinder: scanViewfinder },
    setup: () => ({ args, onWithoutCamera }),
    template: `<DkScanViewfinder v-bind="args" @without-camera="onWithoutCamera">
      <template #hint>{{ args.detected ? 'Label detected' : 'Center the label in the frame' }}</template>
    </DkScanViewfinder>`,
  }),
} satisfies Meta<typeof scanViewfinder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Take a photo' })).toBeVisible();
    await expect(canvas.getByRole('tab', { name: 'Label' })).toHaveAttribute('aria-selected', 'true');

    await userEvent.click(canvas.getByRole('button', { name: 'Add without the camera' }));
    await expect(onWithoutCamera).toHaveBeenCalled();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A label in the frame: the frame lights up and the tip says so */
export const Detected: Story = {
  args: { detected: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Label detected')).toBeVisible();
  },
};

export const DetectedInDark: Story = { ...Detected, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** The frame takes the shape of what is read: a wide band for a barcode */
export const Modes: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('tab', { name: 'Barcode' }));
    await expect(canvas.getByRole('tab', { name: 'Barcode' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const ModesInDark: Story = { ...Modes, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A device without a torch: no switch */
export const WithoutTorch: Story = {
  args: { torchLabel: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole('switch')).toBeNull();
  },
};

export const WithoutTorchInDark: Story = { ...WithoutTorch, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
