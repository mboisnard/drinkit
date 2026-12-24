<template>
  <div class="grid gap-2">
    <dl class="grid grid-cols-2 gap-4">
      <div>
        <dt class="text-sm text-muted">
          {{ paidLabel }}
        </dt>
        <dd class="font-mono text-lg">
          {{ paidText }}
        </dd>
      </div>
      <div>
        <dt class="text-sm text-muted">
          {{ quoteLabel }}
        </dt>
        <dd class="flex flex-wrap items-baseline gap-x-2">
          <span class="font-mono text-lg">{{ quoteText }}</span>
          <span
            v-if="way && gapText"
            class="inline-flex items-center gap-0.5 self-center text-sm font-medium"
            :class="trendStyles[way].class"
          >
            <UIcon
              :name="trendStyles[way].icon"
              class="size-4"
            />
            {{ gapText }}
          </span>
        </dd>
        <dd
          v-if="quoteBasis"
          class="text-xs text-muted"
        >
          {{ quoteBasis }}
        </dd>
      </div>
    </dl>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UIcon } from '#components';
  import { trendOf, trendStyles } from '../../config/gauges.ts';
  import type { DkPriceProps } from './types.ts';

  const { quote, previousQuote } = defineProps<DkPriceProps>();

  defineSlots<{
    /** Under the amounts: the change of the quote in words, its source and date, or the action that estimates it */
    default?: () => unknown;
  }>();

  const way = computed(() => quote === undefined || previousQuote === undefined
    ? undefined
    : trendOf([{ value: previousQuote }, { value: quote }]));
</script>
