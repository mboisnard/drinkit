import UIcon from '@nuxt/ui/components/Icon.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { tokensMatching } from './tokens.ts';

const COLORS = tokensMatching(/^(?:ui|dk)\./)
  .filter((token) => token.type === 'color')
  .sort((first, second) => Number(first.name.startsWith('dk.')) - Number(second.name.startsWith('dk.')));

const TOPICS = tokensMatching(/^topic\..+\.ink$/).map((token) => token.name.split('.')[1]);

/**
 * The semantic colors of `@drinkit/design-tokens`, which the components and the pages read. Nuxt UI reads
 * the `ui.*` ones under its own names, the layer maps the `dk.*` ones. A page never names a shade of a ramp, such as
 * `bg-primary-500`: the lint refuses it. The toolbar switches the values between light and dark.
 *
 * The `topic.*` ones are data colors: one hue names a section or a topic, on its tile, icon and eyebrow, always beside
 * its icon and its label, never a drink family, a state or an action.
 */
const meta = {
  title: 'Foundations/Colors',
  parameters: {
    docs: {
      // Its only story, so in the page rather than in a frame of a fixed height
      story: { inline: true },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Semantic: Story = {
  render: () => ({
    components: { UIcon },
    setup: () => ({ colors: COLORS, topics: TOPICS }),
    template: `<div><ul class="mb-8 flex flex-wrap gap-6">
      <li v-for="topic in topics" :key="topic" class="flex items-center gap-2">
        <span
          class="inline-flex size-10 items-center justify-center rounded-lg"
          :style="{ background: 'var(--topic-' + topic + '-soft)', color: 'var(--topic-' + topic + '-ink)' }"
        >
          <UIcon name="i-lucide-tag" class="size-5" />
        </span>
        <code class="font-semibold" :style="{ color: 'var(--topic-' + topic + '-ink)' }">topic.{{ topic }}</code>
      </li>
    </ul>
    <table class="w-full text-sm">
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
    </table></div>`,
  }),
};
