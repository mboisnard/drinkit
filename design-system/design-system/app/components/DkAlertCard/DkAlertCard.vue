<template>
  <UAlert
    role="status"
    :description
    :icon="KINDS[kind].icon"
    :color="KINDS[kind].color"
    variant="subtle"
  >
    <template #title>
      <span class="flex items-center gap-2">
        {{ label }}
        <UBadge
          v-if="unreadLabel"
          :label="unreadLabel"
          :color="KINDS[kind].color"
          size="sm"
        />
      </span>
    </template>
    <template
      v-if="$slots.actions"
      #actions
    >
      <slot name="actions" />
    </template>
  </UAlert>
</template>

<script setup lang="ts">
  import { UAlert, UBadge } from '#components';
  import type { AlertKind } from '../../config/vocabulary.ts';
  import type { DkAlertCardProps } from './types.ts';

  defineProps<DkAlertCardProps>();

  defineSlots<{
    /** The actions on the alert, such as a button to the bottle */
    actions?: () => unknown;
  }>();

  const KINDS = {
    drinkSoon: { icon: 'i-lucide-hourglass', color: 'warning' },
    windowEnd: { icon: 'i-lucide-calendar-x', color: 'error' },
    priceUp: { icon: 'i-lucide-trending-up', color: 'success' },
    lastBottle: { icon: 'i-drinkit-bottle', color: 'info' },
  } as const satisfies Record<AlertKind, { icon: string; color: string }>;
</script>
