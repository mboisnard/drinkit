import UFormField from '@nuxt/ui/components/FormField.vue';
import UInput from '@nuxt/ui/components/Input.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Forms/FormField',
  component: UFormField,
  parameters: {
    docs: {
      story: { height: '170px' },
      description: {
        component: `The frame of every field of a form: its label, a description, a hint, a help and its error.

- **The label names the value**, such as « Cellar name », never a question.
- **The error** is the one the backend answers, set by \`UForm\` or by the page.
- **\`required\`** marks the label, so the form needs no « optional » on each other field.

[Every prop of the FormField of Nuxt UI](https://ui.nuxt.com/docs/components/form-field), with its examples.`,
      },
    },
  },
  args: { label: 'Cellar name', description: 'Shown on each bottle of the cellar.', help: 'Up to 50 characters.' },
  render: (args) => ({
    components: { UFormField, UInput },
    setup: () => ({ args }),
    template: '<UFormField v-bind="args"><UInput placeholder="Cave du bas" /></UFormField>',
  }),
} satisfies Meta<typeof UFormField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Required: Story = { args: { required: true } };

export const WithError: Story = { args: { required: true, error: 'Give the cellar a name.' } };

export const WithErrorInDark: Story = { ...WithError, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
