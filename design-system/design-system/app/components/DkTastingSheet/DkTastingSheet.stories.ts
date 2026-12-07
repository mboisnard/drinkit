import { ref } from 'vue';
import type { DefineComponent } from 'vue';
import USlider from '@nuxt/ui/components/Slider.vue';
import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, userEvent, within } from 'storybook/test';
import type { Reaction } from '../../config/vocabulary.ts';
import { aromaGroupOf, pontetCanet } from '../../stories/fixture.ts';
import DkTastingSheet from './DkTastingSheet.vue';
import type { DkTastingSheetProps, TastingNotes } from './types.ts';

// The type-aware lint reads no .vue file: its props type stands for the component
const tastingSheet = DkTastingSheet as unknown as DefineComponent<DkTastingSheetProps>;

const REACTIONS: Record<Reaction, string> = {
  cheers: 'Cheers', favorite: 'Favorite', again: 'Again', surprise: 'Surprise', memory: 'Memory',
};

const meta = {
  title: 'DrinkIt/Cooking and alerts/DkTastingSheet',
  component: tastingSheet,
  parameters: {
    docs: {
      story: { height: '520px' },
      description: {
        component: `The notes of a bottle the user just drank: its aromas, a reaction and a rating out of 5, every field
optional, in \`v-model\`, sent by \`submit\`.

- **The default slot** adds the fieldsets of the kind of drink, such as the eye and the palate of a wine.
- **Aromas are picked** with a \`DkTasteTags\`, the rating with a \`DkRating\` in input.
- **The draft is the app's**: it keeps it while offline or after a failed send.
- **Not for** a public review, whose moderation DrinkIt does not hold.`,
      },
    },
  },
  args: {
    aromas: pontetCanet.aromas.map((aroma) => ({ value: aroma, label: aroma, group: aromaGroupOf[aroma] })),
    labels: { aromas: 'Nose', reaction: 'How was it?', rating: 'My rating', submit: 'Save my notes' },
    reactionLabels: REACTIONS,
    ratingText: 'N/A',
    starLabels: ['1 star', '2 stars', '3 stars', '4 stars', '5 stars'],
    class: 'w-96',
  },
  render: (args) => ({
    components: { DkTastingSheet: tastingSheet },
    setup: () => ({ args, notes: ref<TastingNotes>({ aromas: [] }) }),
    template: `<DkTastingSheet v-bind="args" v-model="notes" :rating-text="notes.rating ? notes.rating + ' / 5' : 'N/A'" />`,
  }),
} satisfies Meta<typeof tastingSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every field starts empty: the user may send the notes as they are */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cheers = canvas.getByRole('button', { name: 'Cheers' });

    await userEvent.click(cheers);
    await expect(cheers).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('radio', { name: '4 stars' }));
    await expect(canvas.getByText('4 / 5')).toBeVisible();
  },
};

export const PlaygroundInDark: Story = { ...Playground, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

/** A wine adds its palate before the aromas */
export const WithPalate: Story = {
  parameters: { docs: { story: { height: '620px' } } },
  render: (args) => ({
    components: { DkTastingSheet: tastingSheet, USlider },
    setup: () => ({ args, notes: ref<TastingNotes>({ aromas: ['cedar'] }), body: ref(70) }),
    template: `<DkTastingSheet v-bind="args" v-model="notes">
      <fieldset class="grid gap-2">
        <legend class="mb-2 font-medium text-highlighted">Palate</legend>
        <label for="body" class="flex justify-between text-sm">Body <span class="text-muted">Full</span></label>
        <USlider id="body" v-model="body" aria-label="Body" />
      </fieldset>
    </DkTastingSheet>`,
  }),
};

export const WithPalateInDark: Story = { ...WithPalate, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };

export const Loading: Story = { args: { loading: true } };

export const LoadingInDark: Story = { ...Loading, tags: ['!dev', '!autodocs'], globals: { theme: 'dark' } };
