import { reactive } from 'vue';
import type { DefineComponent } from 'vue';
import type { FormError, FormProps } from '@nuxt/ui';
import UButton from '@nuxt/ui/components/Button.vue';
import UForm from '@nuxt/ui/components/Form.vue';
import UFormField from '@nuxt/ui/components/FormField.vue';
import UInput from '@nuxt/ui/components/Input.vue';
import UInputNumber from '@nuxt/ui/components/InputNumber.vue';
import USelect from '@nuxt/ui/components/Select.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

interface Bottle {
  name: string;
  vintage?: number;
  format: string;
}

function validate(bottle: Partial<Bottle>): FormError[] {
  return bottle.name ? [] : [{ name: 'name', message: 'Name the bottle.' }];
}

const meta = {
  title: 'Nuxt UI/Forms/Form',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UForm as unknown as DefineComponent<FormProps<Partial<Bottle>>>,
  parameters: {
    docs: {
      story: { height: '330px' },
      description: {
        component: `The form that holds the fields, validates them and shows each error on its \`FormField\`.

- **\`state\`** holds the values, \`validate\` or \`schema\` the rules: a \`FormField\` with the same \`name\` shows
  the error.
- **The errors of the backend** go through \`setErrors\` on the form, on the field the API names.
- **One \`primary\` button** of \`type="submit"\` sends it.

[Every prop of the Form of Nuxt UI](https://ui.nuxt.com/docs/components/form), with its examples.`,
      },
    },
  },
  render: () => ({
    components: { UButton, UForm, UFormField, UInput, UInputNumber, USelect },
    setup: () => ({ state: reactive<Partial<Bottle>>({ format: 'Bottle' }), validate }),
    template: `<UForm :state :validate class="grid w-80 gap-4">
      <UFormField label="Name" name="name" required><UInput v-model="state.name" class="w-full" /></UFormField>
      <UFormField label="Vintage" name="vintage"><UInputNumber v-model="state.vintage" :min="1900" /></UFormField>
      <UFormField label="Format" name="format">
        <USelect v-model="state.format" :items="['Half bottle', 'Bottle', 'Magnum']" class="w-full" />
      </UFormField>
      <UButton type="submit" label="Add the bottle" class="justify-self-start" />
    </UForm>`,
  }),
} satisfies Meta<DefineComponent<FormProps<Partial<Bottle>>>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
