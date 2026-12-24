<template>
  <UButton
    v-if="way === 'prompt'"
    icon="i-lucide-download"
    color="neutral"
    variant="ghost"
    :label="t('layout.install')"
    @click="emit('install')"
  />
  <UModal
    v-else-if="way === 'share-menu'"
    :title="t('layout.install')"
    :description="t('layout.installDescription')"
  >
    <UButton
      icon="i-lucide-download"
      color="neutral"
      variant="ghost"
      :label="t('layout.install')"
    />
    <template #body>
      <ol class="grid list-decimal gap-2 ps-6">
        <li>{{ t('layout.installStepShare') }}</li>
        <li>{{ t('layout.installStepAdd') }}</li>
        <li>{{ t('layout.installStepConfirm') }}</li>
      </ol>
    </template>
  </UModal>
</template>

<script setup lang="ts">
  import { UButton, UModal } from '#components';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import type { InstallationWay } from '@drinkit/pwa-starter/use-installation';

  defineProps<{
    /** How the browser installs the app: nothing shows without one */
    way: InstallationWay | undefined;
  }>();
  const emit = defineEmits<{ install: [] }>();

  const { t } = useTranslate();
</script>
