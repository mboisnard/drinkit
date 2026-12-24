<template>
  <div class="grid gap-2">
    <UInputNumber
      v-model="model"
      :min
      :max
      :aria-label="label"
      color="neutral"
      variant="outline"
      size="lg"
      class="w-40"
    >
      <template #decrement>
        <UButton
          icon="i-lucide-minus"
          :aria-label="removeLabel"
          color="neutral"
          variant="link"
          :class="TARGET"
        />
      </template>
      <template #increment>
        <UButton
          icon="i-lucide-plus"
          :aria-label="addLabel"
          color="neutral"
          variant="link"
          :class="TARGET"
        />
      </template>
    </UInputNumber>
    <span
      aria-live="polite"
      class="sr-only"
    >{{ valueText }}</span>
    <p
      role="status"
      class="flex items-center gap-2 text-sm empty:hidden"
    >
      <template v-if="removedFrom !== undefined">
        {{ removedText }}
        <UButton
          :label="undoLabel"
          variant="link"
          class="min-h-(--dk-target-min) min-w-(--dk-target-min) justify-center p-0"
          @click="undo"
        />
      </template>
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue';
  import { UButton, UInputNumber } from '#components';
  import type { DkStockStepperProps } from './types.ts';

  const { min = 0, max = 99 } = defineProps<DkStockStepperProps>();

  /** How many bottles there are */
  const model = defineModel<number>({ required: true });

  defineSlots<{
    /** A hint under the stepper, such as that this is the last bottle */
    default?: () => unknown;
  }>();

  const TARGET = 'size-(--dk-target-min) justify-center';

  // The quantity before the last removal, which the undo button puts back
  const removedFrom = ref<number>();

  watch(model, (value, previous) => {
    removedFrom.value = value < previous ? previous : undefined;
  });

  function undo(): void {
    if (removedFrom.value !== undefined) {
      model.value = removedFrom.value;
    }
  }
</script>
