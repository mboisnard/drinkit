<template>
  <UAlert
    v-if="status === 'error'"
    role="alert"
    :title="summary"
    icon="i-lucide-triangle-alert"
    color="error"
    variant="subtle"
  >
    <template #actions>
      <slot name="fallback" />
    </template>
  </UAlert>
  <div
    v-else
    class="grid gap-4"
  >
    <p
      role="status"
      class="text-sm text-muted"
      :class="status === 'ready' && 'sr-only'"
    >
      {{ summary }}
    </p>
    <template v-if="status === 'reading'">
      <USkeleton
        v-for="line in 4"
        :key="line"
        class="h-9"
      />
    </template>
    <template v-else>
      <div class="flex items-center gap-2">
        <p class="font-semibold text-highlighted">
          {{ label }}
        </p>
        <slot name="ai" />
      </div>
      <UFormField
        v-for="row in rows"
        :key="row.id"
        :label="row.label"
      >
        <template #hint>
          <span
            v-if="row.certainty === 'read'"
            class="flex items-center gap-1"
          >
            <UIcon name="i-lucide-check" />{{ readLabel }}
          </span>
          <DkAiLabel
            v-else-if="!row.done"
            mention="toVerify"
            :label="toVerifyLabel"
          />
        </template>
        <div class="flex gap-2">
          <UInput
            :model-value="row.value"
            class="flex-1"
            :ui="{ base: 'min-h-(--dk-target-min)' }"
            @update:model-value="edits[row.id] = String($event)"
          />
          <UButton
            v-if="row.certainty === 'toVerify' && row.filled && !row.done"
            :label="confirmLabel"
            color="neutral"
            variant="outline"
            class="min-h-(--dk-target-min)"
            @click="confirmed.add(row.id)"
          />
        </div>
      </UFormField>
      <UButton
        :label="submitLabel"
        :disabled="!ready"
        block
        class="min-h-(--dk-target-min)"
        @click="emit('submit', Object.fromEntries(rows.map((row) => [row.id, row.value])))"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, reactive } from 'vue';
  import { DkAiLabel, UAlert, UButton, UFormField, UIcon, UInput, USkeleton } from '#components';
  import { certaintyOf } from '../../config/scan.ts';
  import type { DkScanResultProps } from './types.ts';

  const { fields, status = 'ready' } = defineProps<DkScanResultProps>();

  const emit = defineEmits<{
    /** Every field read, checked or typed in: the values to add, by field */
    submit: [values: Record<string, string>];
  }>();

  defineSlots<{
    /** Beside what was read, the AI chip that explains the reading */
    ai?: () => unknown;
    /** When nothing could be read, the ways out, such as typing it in or sending the photo for verification */
    fallback?: () => unknown;
  }>();

  const edits = reactive<Record<string, string>>({});
  const confirmed = reactive(new Set<string>());

  // An unread field starts empty: a value the device was unsure of is never shown as a guess. Never done on its own: a
  // field to verify waits for the user, an unread one for a value, and neither is empty
  const rows = computed(() => fields.map((field) => {
    const certainty = certaintyOf(field.confidence);
    const value = edits[field.id] ?? (certainty === 'unread' ? '' : field.value ?? '');
    const filled = value.trim() !== '';
    const done = certainty === 'toVerify'
      ? filled && (confirmed.has(field.id) || field.id in edits)
      : certainty === 'read' || filled;

    return { ...field, certainty, value, filled, done };
  }));

  const ready = computed(() => rows.value.every((row) => row.done));
</script>
