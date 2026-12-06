import UButton from '@nuxt/ui/components/Button.vue';
import UModal from '@nuxt/ui/components/Modal.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/Modal',
  component: UModal,
  parameters: {
    docs: {
      story: { height: '340px' },
      description: {
        component: `A dialog over the page, which asks a confirmation or holds a short form.

- **Before a destructive action**, such as deleting a cellar: its title asks, its description says what is lost.
- **The destructive button** takes \`error\`, the other one \`neutral\` \`outline\`.
- **Not for** content that could be a page of its own.

[Every prop of the Modal of Nuxt UI](https://ui.nuxt.com/docs/components/modal), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: {
    title: 'Delete the cellar?',
    description: 'Its 42 bottles are deleted with it.',
    portal: false,
    defaultOpen: true,
    overlay: false,
  },
  render: (args) => ({
    components: { UButton, UModal },
    setup: () => ({ args }),
    template: `<UModal v-bind="args">
      <template #footer>
        <UButton color="neutral" variant="outline" label="Cancel" />
        <UButton color="error" label="Delete" />
      </template>
    </UModal>`,
  }),
} satisfies Meta<typeof UModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmation: Story = {};

export const ConfirmationInDark: Story = { ...Confirmation, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
