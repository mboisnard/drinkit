<template>
  <div
    class="grid gap-3"
    :class="`dk-fam-${family}`"
  >
    <p class="flex justify-between gap-3 text-sm">
      <span
        :id="labelId"
        class="font-medium"
      >{{ label }}</span>
      <span
        :id="valueId"
        class="text-muted"
      >{{ temperatureText }}</span>
    </p>
    <template v-if="temperature">
      <div
        role="img"
        :aria-labelledby="`${labelId} ${valueId}`"
        class="relative h-2 rounded-full bg-accented"
      >
        <span
          class="absolute inset-y-0 min-w-2 rounded-full bg-(--dk-icon-accent)"
          :style="{ left: `${start}%`, width: `${end - start}%` }"
        />
      </div>
      <p
        class="flex justify-between font-mono text-xs text-muted"
        aria-hidden="true"
      >
        <span>{{ bounds.min }} {{ SERVING_UNIT }}</span>
        <span>{{ bounds.max }} {{ SERVING_UNIT }}</span>
      </p>
    </template>
    <ul
      v-if="glassLabel || decantLabel"
      class="grid gap-2 text-sm"
    >
      <li
        v-if="glassLabel"
        class="flex items-center gap-2"
      >
        <UIcon
          :name="`i-drinkit-${glass ?? family}`"
          class="size-5 shrink-0"
        />
        {{ glassLabel }}
      </li>
      <li
        v-if="decantLabel"
        class="flex items-center gap-2"
      >
        <UIcon
          name="i-drinkit-decanter"
          class="size-5 shrink-0"
        />
        {{ decantLabel }}
      </li>
    </ul>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed, useId } from 'vue';
  import { UIcon } from '#components';
  import { gaugeBoundsOf, SERVING_UNIT, shareOf } from '../../config/gauges.ts';
  import type { DkServingGuideProps } from './types.ts';

  const { family, temperature } = defineProps<DkServingGuideProps>();

  defineSlots<{
    /** A note of service under the advice, such as open it two hours ahead */
    default?: () => unknown;
  }>();

  const labelId = useId();
  const valueId = useId();
  const bounds = computed(() => gaugeBoundsOf(family, temperature));
  const start = computed(() => shareOf(temperature?.min ?? 0, bounds.value.min, bounds.value.max));
  const end = computed(() => shareOf(temperature?.max ?? 0, bounds.value.min, bounds.value.max));
</script>
