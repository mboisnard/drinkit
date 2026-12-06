import type { DefineComponent } from 'vue';
import type { PopoverProps } from '@nuxt/ui';
import UButton from '@nuxt/ui/components/Button.vue';
import UPopover from '@nuxt/ui/components/Popover.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Overlays/Popover',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UPopover as unknown as DefineComponent<PopoverProps>,
  parameters: {
    docs: {
      story: { height: '220px' },
      description: {
        component: `Content the user opens beside its trigger, such as the details of a drinking window.

- **\`mode="click"\`**, the default, for content the user reads or acts on; \`hover\` for a preview only.
- **Short content**, which closes on Escape or a click outside.
- **Not for** a label of a few words, which a \`Tooltip\` shows.

[Every prop of the Popover of Nuxt UI](https://ui.nuxt.com/docs/components/popover), with its examples.`,
      },
    },
  },
  // Rendered in the story rather than in a portal, so that the accessibility check reaches it
  args: { portal: false, defaultOpen: true },
  render: (args) => ({
    components: { UButton, UPopover },
    setup: () => ({ args }),
    template: `<UPopover v-bind="args">
      <UButton label="Drinking window" color="neutral" variant="outline" />
      <template #content><p class="w-64 p-4">Ready from 2025 to 2040, at its peak around 2030.</p></template>
    </UPopover>`,
  }),
} satisfies Meta<DefineComponent<PopoverProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
