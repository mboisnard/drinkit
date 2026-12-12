import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { tokensMatching } from './tokens.ts';

const DURATIONS = tokensMatching(/^motion\./);

const meta = {
  title: 'Foundations/Motion',
  parameters: {
    docs: {
      description: {
        component: `The durations and the curves of \`@drinkit/design-tokens\`: \`motion.press\` for a tap, \`motion.hover\`
for a pointer, \`motion.page\` and \`motion.sheet\` for what enters, with \`ease.enter\` as it comes and \`ease.exit\`
as it goes. Under \`prefers-reduced-motion\`, a transition keeps its opacity and drops its transform: each component
that moves says so in its style. A pointer over a row plays its duration.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Durations: Story = {
  render: () => ({
    setup: () => ({ durations: DURATIONS }),
    template: `<ul class="grid gap-3 text-sm">
      <li v-for="duration in durations" :key="duration.name" class="group flex items-center gap-4">
        <code class="w-32">{{ duration.name }}</code>
        <span class="w-16 text-muted">{{ duration.light?.value }}</span>
        <span aria-hidden="true" class="size-6 rounded-full bg-primary group-hover:translate-x-24 motion-reduce:transition-none" :style="{ transition: 'transform var(' + duration.cssVariable + ') var(--ease-enter)' }" />
      </li>
    </ul>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(DURATIONS.length);
  },
};
