<template>
  <UBadge
    v-if="mention === 'toVerify'"
    :label
    icon="i-lucide-eye"
    color="warning"
    variant="subtle"
  />
  <span
    v-else
    class="inline-flex items-center gap-1 text-sm text-muted"
  >
    <template v-if="mention === 'provenance'">{{ label }}</template>
    <UPopover>
      <UButton
        v-if="mention === 'provenance'"
        :label="action"
        variant="link"
        :class="TARGET"
        class="p-0 underline"
      />
      <UButton
        v-else
        :label
        size="xs"
        color="neutral"
        variant="outline"
        :class="TARGET"
        class="rounded-full font-mono"
      />
      <template #content><slot /></template>
    </UPopover>
  </span>
</template>

<script setup lang="ts">
  import { UBadge, UButton, UPopover } from '#components';
  import type { DkAiLabelProps } from './types.ts';

  const { mention, label, action } = defineProps<DkAiLabelProps>();

  defineSlots<{
    /** The explanation the chip or the provenance link opens: what the AI read, and that nobody checked it */
    default: () => unknown;
  }>();

  // Drawn small, touched at the size of a finger: the target, centered, takes the minimum size of the tokens
  const TARGET = 'relative after:absolute after:top-1/2 after:left-1/2 after:size-(--dk-target-min) after:-translate-1/2';
</script>
