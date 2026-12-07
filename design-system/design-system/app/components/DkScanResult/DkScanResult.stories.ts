import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { LabelScan } from '../../stories/fixture.ts';
import { huetLeMontBlurredScan, huetLeMontScan, pontetCanetScan, huetLeMont, pontetCanet } from '../../stories/fixture.ts';
import DkScanResult from './DkScanResult.vue';
import type { DkScanResultProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const scanResult = DkScanResult as unknown as DefineComponent<DkScanResultProps>;

const FIELD_NAMES = { producer: 'Producer', vintage: 'Vintage', appellation: 'Appellation', format: 'Format' };

// The names of the fields, which the app gives from its catalog
function fieldsOf(scan: LabelScan): DkScanResultProps['fields'] {
  return scan.fields.map((field) => ({ ...field, label: FIELD_NAMES[field.id] }));
}

const onSubmit = fn();

const meta = {
  title: 'DrinkIt/Scan and AI/DkScanResult',
  component: scanResult,
  parameters: {
    docs: {
      story: { height: '460px' },
      description: {
        component: `The label a scan read, field by field, before anything goes into the cellar: the device proposes,
the user decides.

- **A field read from 90 %** says so; **from 60 %** it is marked « to verify » through \`DkAiLabel\` until the user
  keeps or corrects it; **under 60 %** it stays empty, never guessed. \`certaintyOf\` of \`config/scan\` sets the
  thresholds.
- **The add button** stays disabled until every field is read, checked or typed in: a reading is never confirmed on
  its own.
- **\`summary\`** is announced as the state changes, such as « Result ready, 1 field to verify ».
- **Not for** an import of a file, nor a photographed wine list, which are screens of their own.`,
      },
    },
  },
  args: {
    fields: fieldsOf(huetLeMontScan),
    label: `${huetLeMont.producer}, ${huetLeMont.name}`,
    summary: 'Result ready, 1 field to verify: vintage',
    readLabel: 'Read',
    toVerifyLabel: 'To verify',
    confirmLabel: 'It is right',
    submitLabel: 'Add to my cellar',
    class: 'max-w-sm',
  },
  render: (args) => ({
    components: { DkScanResult: scanResult, UButton },
    setup: () => ({ args, onSubmit }),
    template: `<DkScanResult v-bind="args" @submit="onSubmit">
      <template #fallback>
        <UButton label="Type it in" color="neutral" variant="outline" />
        <UButton label="Send for verification" color="neutral" variant="ghost" />
      </template>
    </DkScanResult>`,
  }),
} satisfies Meta<typeof scanResult>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A vintage read with a low confidence: the user keeps it, or corrects it, before adding the bottle */
export const ToVerify: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const add = canvas.getByRole('button', { name: 'Add to my cellar' });

    await expect(canvas.getByText('To verify')).toBeVisible();
    await expect(add).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: 'It is right' }));
    await expect(canvas.queryByText('To verify')).toBeNull();

    await userEvent.click(add);
    await expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ vintage: String(huetLeMont.vintage) }));
  },
};

export const ToVerifyInDark: Story = { ...ToVerify, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A vintage to verify, cleared: an empty value is never added, nor confirmed */
export const ToVerifyCleared: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.clear(canvas.getByRole('textbox', { name: 'Vintage' }));

    await expect(canvas.getByText('To verify')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'It is right' })).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Add to my cellar' })).toBeDisabled();
  },
};

export const ToVerifyClearedInDark: Story = { ...ToVerifyCleared, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Every field read from 90 %: the bottle can be added at once */
export const Read: Story = {
  args: {
    fields: fieldsOf(pontetCanetScan),
    label: `${pontetCanet.name} ${String(pontetCanet.vintage)}`,
    summary: 'Result ready',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getAllByText('Read')).toHaveLength(4);
    await expect(canvas.getByRole('button', { name: 'Add to my cellar' })).toBeEnabled();
  },
};

export const ReadInDark: Story = { ...Read, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A vintage under 60 %: the field stays empty until the user types it in */
export const Unread: Story = {
  args: { fields: fieldsOf(huetLeMontBlurredScan), summary: 'Result ready, 1 field to fill in: vintage' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const vintage = canvas.getByRole('textbox', { name: 'Vintage' });

    await expect(vintage).toHaveValue('');
    await expect(canvas.getByRole('button', { name: 'Add to my cellar' })).toBeDisabled();

    await userEvent.type(vintage, '2019');
    await expect(canvas.getByRole('button', { name: 'Add to my cellar' })).toBeEnabled();
  },
};

export const UnreadInDark: Story = { ...Unread, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Reading: Story = {
  args: { status: 'reading', summary: 'Reading the label…' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Reading the label…');
  },
};

export const ReadingInDark: Story = { ...Reading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Nothing could be read: the ways out instead */
export const Failed: Story = {
  args: { status: 'error', summary: 'The label could not be read' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('alert')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Type it in' })).toBeVisible();
  },
};

export const FailedInDark: Story = { ...Failed, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
