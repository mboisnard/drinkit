import type { DefineComponent } from 'vue';
import UButton from '@nuxt/ui/components/Button.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import { alerts } from '../../stories/fixture.ts';
import DkAlertCard from './DkAlertCard.vue';
import type { DkAlertCardProps } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const alertCard = DkAlertCard as unknown as DefineComponent<DkAlertCardProps>;

const TEXTS = {
  drinkSoon: { label: 'Le Bourg 2014 is to drink soon', description: 'Its window ends in 2028.' },
  windowEnd: { label: 'The window of the Bandol rosé 2023 ends this year', description: 'Three bottles left.' },
  priceUp: { label: 'The quote of Pontet-Canet 2016 went up', description: '214 €, up 81 % since purchase.' },
  lastBottle: { label: 'One bottle of Lagavulin 16 years left', description: 'Add it to your wishlist?' },
};

const meta = {
  title: 'DrinkIt/Cooking and alerts/DkAlertCard',
  component: alertCard,
  parameters: {
    docs: {
      story: { height: '160px' },
      description: {
        component: `An alert of the app about a bottle: to drink soon, the end of its window, a quote going up or the
last bottle. Its kind gives its icon and its color, the app gives its words.

- **\`unreadLabel\`** marks an alert not read yet with a word, never a dot alone.
- **The \`actions\` slot** holds what to do about it, such as a button to the bottle.
- **Not for** what happened after an action, which is a toast, nor the settings of the alerts.`,
      },
    },
  },
  args: { kind: 'drinkSoon', ...TEXTS.drinkSoon, unreadLabel: 'New', class: 'w-96' },
} satisfies Meta<typeof alertCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => ({
    components: { DkAlertCard: alertCard, UButton },
    setup: () => ({ args }),
    template: `<DkAlertCard v-bind="args">
      <template #actions><UButton label="See the bottle" size="xs" color="neutral" variant="outline" /></template>
    </DkAlertCard>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('status')).toHaveTextContent('Le Bourg 2014 is to drink soon');
    await expect(canvas.getByText('New')).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** Each kind of alert, read and not read */
export const Kinds: Story = {
  parameters: { docs: { story: { height: '420px' } } },
  render: () => ({
    components: { DkAlertCard: alertCard },
    setup: () => ({ alerts, texts: TEXTS }),
    template: `<div class="grid w-96 gap-3">
      <DkAlertCard
        v-for="alert in alerts"
        :key="alert.kind"
        :kind="alert.kind"
        v-bind="texts[alert.kind]"
        :unread-label="alert.unread ? 'New' : undefined"
      />
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('status')).toHaveLength(alerts.length);
  },
};

export const KindsInDark: Story = { ...Kinds, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
