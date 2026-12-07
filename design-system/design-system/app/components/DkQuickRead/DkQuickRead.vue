<template>
  <div class="grid gap-3">
    <div
      v-if="loading"
      class="grid gap-4 md:grid-cols-3"
    >
      <USkeleton
        v-for="line in 3"
        :key="line"
        class="h-14"
      />
    </div>
    <dl
      v-else
      class="grid gap-4 md:grid-cols-3"
    >
      <div
        v-for="[key, answer] in shown"
        :key
        class="grid content-start gap-0.5"
      >
        <dt class="flex items-center gap-1.5 text-xs text-muted">
          <UIcon
            :name="ICONS[key]"
            class="size-4"
          />
          {{ answer.label }}
        </dt>
        <dd class="font-semibold text-highlighted">
          {{ answer.headline }}
        </dd>
        <dd
          v-if="answer.description"
          class="text-sm text-muted"
        >
          {{ answer.description }}
        </dd>
      </div>
    </dl>
    <slot name="ai" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UIcon, USkeleton } from '#components';
  import type { DkQuickReadProps } from './types.ts';

  const { answers, loading } = defineProps<DkQuickReadProps>();

  defineSlots<{
    /** The provenance of answers an AI wrote, a DkAiLabel: nothing when a rule computed them */
    ai?: () => unknown;
  }>();

  const ICONS = { what: 'i-lucide-wine', forYou: 'i-lucide-heart', when: 'i-lucide-calendar' } as const;

  const shown = computed(() => (['what', 'forYou', 'when'] as const)
    .flatMap((key) => (answers[key] ? [[key, answers[key]] as const] : [])));
</script>
