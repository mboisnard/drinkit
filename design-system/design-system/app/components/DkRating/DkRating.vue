<template>
  <div :class="size === 'sm' && 'flex items-center gap-2'">
    <p
      class="flex items-baseline justify-between gap-3 text-sm"
      :class="size === 'sm' && 'order-last'"
    >
      <span
        :id="labelId"
        class="font-medium"
        :class="size === 'sm' && 'sr-only'"
      >{{ label }}</span>
      <span
        :id="valueId"
        class="font-mono"
        :class="size === 'md' && 'text-muted'"
      >{{ valueText }}</span>
    </p>
    <URadioGroup
      v-if="mode === 'input'"
      v-model="value"
      :items="stars.map((star) => ({ value: star, label: starLabels?.[star - 1] }))"
      :aria-labelledby="labelId"
      orientation="horizontal"
      indicator="hidden"
      :ui="INPUT"
      class="mt-1"
    >
      <template #label="{ item }">
        <UIcon
          name="i-lucide-star"
          class="size-6"
          :class="item.value <= value ? 'text-primary [&_path]:fill-current' : 'text-dimmed'"
        />
        <span class="sr-only">{{ item.label }}</span>
      </template>
    </URadioGroup>
    <div
      v-else
      role="img"
      :aria-labelledby="`${labelId} ${valueId}`"
      class="flex gap-0.5"
      :class="size === 'md' && 'mt-1'"
    >
      <span
        v-for="star in stars"
        :key="star"
        class="relative"
        :class="size === 'sm' ? 'size-4' : 'size-5'"
      >
        <UIcon
          name="i-lucide-star"
          class="size-full"
          :class="value >= star ? 'text-primary [&_path]:fill-current' : 'text-dimmed'"
        />
        <UIcon
          v-if="value >= star - 0.5 && value < star"
          name="i-lucide-star-half"
          class="absolute inset-0 size-full text-primary [&_path]:fill-current"
        />
      </span>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useId } from 'vue';
  import { UIcon, URadioGroup } from '#components';
  import type { DkRatingProps } from './types.ts';

  const { mode = 'display', size = 'md' } = defineProps<DkRatingProps>();

  /** The rating out of 5, drawn by half stars, rounded down; in input, the user's pick: no star is filled at 0 */
  const value = defineModel<number>('value', { default: 0 });

  defineSlots<{
    /** A line under the stars, such as the number of reviews, or a critic's score quoted with its source */
    default?: () => unknown;
  }>();

  // The radio of a star hides with its indicator: its item shows the focus instead
  const INPUT = { fieldset: 'gap-0', item: 'rounded-md has-focus-visible:ring-2 has-focus-visible:ring-primary', label: 'p-2.5' };
  const stars = [1, 2, 3, 4, 5];
  const labelId = useId();
  const valueId = useId();
</script>
