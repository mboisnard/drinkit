<template>
  <UAlert
    role="alert"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="problem"
  />
</template>

<script setup lang="ts">
  import { UAlert } from '#components';

  defineProps<{ problem: string }>();
</script>
