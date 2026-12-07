<template>
  <ul v-if="cellars.length > 0">
    <li
      v-for="cellar in cellars"
      :key="cellar.id"
    >
      <DkListRow>
        <template #title>
          {{ cellar.name }}
        </template>
        <template #meta>
          {{ cellar.location.city }}
        </template>
        <template #action>
          <ConfirmButton
            :label="t('cellars.delete')"
            :accessible-name="t('cellars.deleteLabel', { cellarName: cellar.name })"
            :title="t('cellars.deleteTitle', { cellarName: cellar.name })"
            :description="t('cellars.deleteDescription')"
            :cancel-label="t('cellars.cancel')"
            :disabled="deleting"
            @confirm="emit('delete', cellar.id)"
          />
        </template>
      </DkListRow>
    </li>
  </ul>
  <UEmpty
    v-else
    icon="i-lucide-warehouse"
    :title="t('cellars.empty')"
  />
</template>

<script setup lang="ts">
  import { DkListRow, UEmpty } from '#components';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import ConfirmButton from './ConfirmButton.vue';
  import type { CellarResponse } from '#api';

  defineProps<{ cellars: CellarResponse[]; deleting: boolean }>();
  const emit = defineEmits<{ delete: [cellarId: string] }>();

  const { t } = useTranslate();
</script>
