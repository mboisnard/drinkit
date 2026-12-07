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
            :class="WAYS[way].class"
          >
            <UIcon
              :name="WAYS[way].icon"
              class="size-4"
            />
            {{ gapText }}
          </span>
        </dd>
      </div>
    </dl>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UIcon } from '#components';
  import type { DkPriceProps } from './types.ts';

  const { paid, quote } = defineProps<DkPriceProps>();

  defineSlots<{
    /** Under the amounts: the gap in words with the source and date of the quote, or the action that estimates it */
    default?: () => unknown;
  }>();

  const WAYS = {
    up: { icon: 'i-lucide-trending-up', class: 'text-(--dk-gain)' },
    down: { icon: 'i-lucide-trending-down', class: 'text-(--dk-loss)' },
    flat: { icon: 'i-lucide-arrow-right', class: 'text-muted' },
  };

  const way = computed(() => {
    if (quote === undefined) {
      return undefined;
    }

    return quote > paid ? 'up' : quote < paid ? 'down' : 'flat';
  });
</script>
