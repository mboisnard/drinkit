<template>
  <div :class="size === 'sm' && 'flex items-center gap-2'">
    <define-star v-slot="{ star }">
      <span class="relative block">
        <UIcon
          name="i-lucide-star"
          class="block size-full"
          :class="value >= star ? 'text-primary [&_path]:fill-current' : 'text-dimmed'"
        />
        <UIcon
          v-if="value >= star - 0.5 && value < star"
          name="i-lucide-star-half"
          class="absolute inset-0 size-full text-primary [&_path]:fill-current"
        />
      </span>
    </define-star>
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
      :items="halves.map((half, index) => ({ value: half, label: valueLabels?.[index] }))"
      :aria-labelledby="labelId"
      orientation="horizontal"
      indicator="hidden"
      :ui="INPUT"
      class="mt-1"
    >
      <template #label="{ item }">
        <reuse-star
          :star="Math.ceil(item.value)"
          class="size-6 shrink-0"
          :class="Number.isInteger(item.value)
            ? '-translate-x-1/2 [clip-path:inset(0_0_0_50%)]'
            : 'translate-x-1/2 [clip-path:inset(0_50%_0_0)]'"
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
      <reuse-star
        v-for="star in stars"
        :key="star"
        :star="star"
        :class="size === 'sm' ? 'size-4' : 'size-5'"
      />
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { useId } from 'vue';
  import { UIcon, URadioGroup } from '#components';
  import { createReusableTemplate } from '@vueuse/core';
  import type { DkRatingProps } from './types.ts';

  const { mode = 'display', size = 'md' } = defineProps<DkRatingProps>();

  /** The rating out of 5, drawn by half stars, rounded down; in input, the user's pick: no star is filled at 0 */
  const value = defineModel<number>('value', { default: 0 });

  defineSlots<{
    /** A line under the stars, such as the number of reviews, or a critic's score quoted with its source */
    default?: () => unknown;
  }>();

  // Each value is a half of a star on a 24 px wide label, the WCAG 2.2 target size.
  // The radio hides with its indicator: the focus shows on a ring around the whole star, centered between its halves
  const INPUT = {
    fieldset: 'flex-nowrap gap-0',
    item: [
      'relative has-focus-visible:outline-0 after:pointer-events-none after:absolute after:top-0 after:size-11 after:rounded-md',
      'odd:[&_label]:justify-end odd:after:left-full odd:after:-translate-x-1/2 even:after:right-full even:after:translate-x-1/2',
      'has-focus-visible:after:ring-2 has-focus-visible:after:ring-primary',
      'has-focus-visible:after:outline-3 has-focus-visible:after:outline-primary/25',
    ].join(' '),
    label: 'flex w-6 py-2.5',
  };
  const [defineStar, reuseStar] = createReusableTemplate<{ star: number }>();
  const stars = [1, 2, 3, 4, 5];
  const halves = stars.flatMap((star) => [star - 0.5, star]);
  const labelId = useId();
  const valueId = useId();
</script>
