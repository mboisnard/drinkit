import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

interface ColorToken {
  type: string;
  cssVariable: string;
  useFor?: string;
  doNotUseFor?: string;
}

const TOKENS: Record<string, ColorToken> = tokens.tokens;
const COLORS = Object.entries(TOKENS)
  .filter(([name, token]) => /^(?:ui|dk)\./.test(name) && token.type === 'color')
  .map(([name, token]) => ({ name, ...token }))
  .sort((first, second) => Number(first.name.startsWith('dk.')) - Number(second.name.startsWith('dk.')));

const meta = {
  title: 'Foundations/Colors',
  parameters: {
    docs: {
      // Its only story, so in the page rather than in a frame of a fixed height
      story: { inline: true },
      description: {
        component: `The semantic colors of \`@drinkit/design-tokens\`, which the components and the pages read. Nuxt UI reads
the \`ui.*\` ones under its own names, the layer maps the \`dk.*\` ones. A page never names a shade of a ramp, such as
\`bg-primary-500\`: the lint refuses it. The toolbar switches the values between light and dark.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Semantic: Story = {
  render: () => ({
    setup: () => ({ colors: COLORS }),
    template: `<table class="w-full text-sm">
      <thead class="text-left text-muted">
        <tr><th class="py-2">Token</th><th>Use for</th><th>Not for</th></tr>
      </thead>
      <tbody>
        <tr v-for="color in colors" :key="color.name" class="border-t border-default align-top">
          <td class="py-2 pr-4">
            <span class="flex items-center gap-2">
              <span aria-hidden="true" class="size-6 shrink-0 rounded-sm ring ring-default" :style="{ background: 'var(' + color.cssVariable + ')' }" />
              <code>{{ color.name }}</code>
            </span>
          </td>
          <td class="py-2 pr-4">{{ color.useFor }}</td>
          <td class="py-2 text-muted">{{ color.doNotUseFor }}</td>
        </tr>
      </tbody>
    </table>`,
  }),
};
