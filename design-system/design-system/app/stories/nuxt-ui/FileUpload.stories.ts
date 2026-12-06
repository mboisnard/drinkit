import type { DefineComponent } from 'vue';
import type { FileUploadProps } from '@nuxt/ui';
import UButton from '@nuxt/ui/components/Button.vue';
import UFileUpload from '@nuxt/ui/components/FileUpload.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { showcase } from './showcase.ts';

const meta = {
  title: 'Nuxt UI/Forms/FileUpload',
  // Storybook's types cannot take a generic component: its props type stands for it
  component: UFileUpload as unknown as DefineComponent<FileUploadProps>,
  parameters: {
    docs: {
      story: { height: '240px' },
      description: {
        component: `A file the user drops or picks, such as the photo of a label.

- **\`accept\`** says the types the backend takes, such as \`image/*\`.
- **\`area\`** when the file is the point of the screen, \`button\` beside other fields.
- **The color** draws the focus ring and the area dragged over.

[Every prop of the FileUpload of Nuxt UI](https://ui.nuxt.com/docs/components/file-upload), with its examples.`,
      },
    },
  },
  args: {
    label: 'Drop the photo of the label',
    description: 'JPEG or PNG, up to 5 MB',
    accept: 'image/*',
    class: 'w-96 min-h-40',
  },
} satisfies Meta<DefineComponent<FileUploadProps>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const AsAButton: Story = showcase({ UButton, UFileUpload }, `
<UFileUpload v-slot="{ open }" accept="image/*">
  <UButton label="Add a photo" icon="i-lucide-camera" color="neutral" variant="outline" @click="open()" />
</UFileUpload>
`, { height: '100px' });

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
