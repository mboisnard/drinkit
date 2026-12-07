<template>
  <UCard
    v-if="count >= 1"
    variant="subtle"
    :ui="{ body: 'flex items-center gap-3' }"
  >
    <UIcon
      name="i-drinkit-cocktail"
      class="size-8 shrink-0"
    />
    <div class="grid flex-1">
      <p class="font-medium text-highlighted">
        {{ label }}
      </p>
      <p
        v-if="description"
        class="text-sm text-muted"
      >
        {{ description }}
      </p>
    </div>
    <slot name="action" />
  </UCard>
</template>

<script setup lang="ts">
  import { UCard, UIcon } from '#components';
  import type { DkUnlockHintProps } from './types.ts';

  const { count } = defineProps<DkUnlockHintProps>();

  defineSlots<{
    /** The link to those cocktails, such as See them */
    action?: () => unknown;
  }>();
</script>
