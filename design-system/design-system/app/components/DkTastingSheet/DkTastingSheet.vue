<template>
  <div
    v-if="loading"
    class="grid gap-4"
  >
    <USkeleton
      v-for="line in 3"
      :key="line"
      class="h-16"
    />
  </div>
  <form
    v-else
    class="grid gap-6"
    @submit.prevent="emit('submit', notes)"
  >
    <slot />
    <fieldset class="grid gap-2">
      <legend class="mb-2 font-medium text-highlighted">
        {{ labels.aromas }}
      </legend>
      <DkTasteTags
        :model-value="notes.aromas"
        kind="aroma"
        mode="picker"
        :items="aromas"
        :label="labels.aromas"
        @update:model-value="notes = { ...notes, aromas: $event }"
      />
    </fieldset>
    <fieldset class="grid gap-2">
      <legend class="mb-2 font-medium text-highlighted">
        {{ labels.reaction }}
      </legend>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="reaction in reactions"
          :key="reaction"
          :label="reactionLabels[reaction]"
          :icon="`i-drinkit-reaction-${reaction}`"
          :aria-pressed="notes.reaction === reaction"
          :color="notes.reaction === reaction ? 'primary' : 'neutral'"
          :variant="notes.reaction === reaction ? 'soft' : 'outline'"
          class="min-h-(--dk-target-min)"
          @click="notes = { ...notes, reaction: notes.reaction === reaction ? undefined : reaction }"
        />
      </div>
    </fieldset>
    <DkRating
      mode="input"
      :value="notes.rating"
      :label="labels.rating"
      :value-text="ratingText"
      :value-labels
      @update:value="notes = { ...notes, rating: $event }"
    />
    <UButton
      type="submit"
      :label="labels.submit"
      class="min-h-(--dk-target-min) justify-self-start"
    />
  </form>
</template>

<script setup lang="ts">
  import { DkRating, DkTasteTags, UButton, USkeleton } from '#components';
  import { reactions } from '../../config/vocabulary.ts';
  import type { DkTastingSheetProps, TastingNotes } from './types.ts';

  defineProps<DkTastingSheetProps>();

  const emit = defineEmits<{
    /** The notes, when the user sends them */
    submit: [notes: TastingNotes];
  }>();

  const notes = defineModel<TastingNotes>({ default: () => ({ aromas: [] }) });

  defineSlots<{
    /** The fieldsets of the kind of drink, such as the eye and the palate of a wine, before the aromas */
    default?: () => unknown;
  }>();
</script>
