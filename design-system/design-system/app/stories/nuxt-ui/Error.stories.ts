import UError from '@nuxt/ui/components/Error.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';

const meta = {
  title: 'Nuxt UI/Feedback/Error',
  component: UError,
  parameters: {
    docs: {
      story: { height: '420px' },
      description: {
        component: `The page shown in place of one that failed: its status, what happened, and the way back home.

- **\`error\`** takes the status, the title of the app's catalog and the detail of the ProblemDetail the backend answered.
- **\`redirect\`** leads home, in the language of the user.
- **Only in \`error.vue\`**: an error a page can explain stays in that page, in an \`Alert\`.

[Every prop of the Error of Nuxt UI](https://ui.nuxt.com/docs/components/error), with its examples.`,
      },
    },
  },
  args: {
    error: { status: 404, statusText: 'Page not found', message: 'This cellar does not exist or was deleted.' },
    redirect: '/',
  },
} satisfies Meta<typeof UError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = {};

export const ServerError: Story = {
  args: { error: { status: 500, statusText: 'Something went wrong', message: 'Try again in a moment.' } },
};
