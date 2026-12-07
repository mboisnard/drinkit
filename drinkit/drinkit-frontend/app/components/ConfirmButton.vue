<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
  >
    <UButton
      icon="i-lucide-trash-2"
      color="neutral"
      variant="ghost"
      size="lg"
      :label="label"
      :aria-label="accessibleName"
      :disabled="disabled"
    />
    <template #footer>
      <UButton
        color="neutral"
        variant="outline"
        :label="cancelLabel"
        @click="open = false"
      />
      <UButton
        color="error"
        :label="label"
        @click="confirm"
      />
    </template>
  </UModal>
</template>

<script setup lang="ts">
  import { ref } from 'vue';
  import { UButton, UModal } from '#components';

  defineProps<{
    /** The destructive action, on the button and on its confirmation */
    label: string;
    /** The action and what it acts on, such as "Delete Cave de Bordeaux" */
    accessibleName: string;
    /** The question the dialog asks */
    title: string;
    /** What the action loses */
    description: string;
    cancelLabel: string;
    disabled: boolean;
  }>();
  const emit = defineEmits<{ confirm: [] }>();

  const open = ref(false);

  function confirm(): void {
    open.value = false;
    emit('confirm');
  }
</script>
