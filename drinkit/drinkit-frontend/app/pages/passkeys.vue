<template>
  <UContainer
    as="main"
    class="grid max-w-2xl gap-4 pb-8"
  >
    <UPageHeader :title="t('passkeys.title')" />
    <ul v-if="passkeys?.length">
      <li
        v-for="passkey in passkeys"
        :key="passkey.id"
      >
        <DkListRow>
          <template #title>
            {{ passkey.label }}
          </template>
          <template #meta>
            {{ t('passkeys.item', { created: dateOf(passkey.created), lastUsed: dateOf(passkey.lastUsed) }) }}
          </template>
          <template #action>
            <ConfirmButton
              :label="t('passkeys.remove')"
              :accessible-name="t('passkeys.removeLabel', { label: passkey.label })"
              :title="t('passkeys.removeTitle', { label: passkey.label })"
              :description="t('passkeys.removeDescription')"
              :cancel-label="t('passkeys.cancel')"
              :disabled="pending"
              @confirm="remove(passkey.id)"
            />
          </template>
        </DkListRow>
      </li>
    </ul>
    <UEmpty
      v-else
      icon="i-lucide-key-round"
      :title="t('passkeys.empty')"
    />
    <UButton
      v-if="canCreate"
      type="button"
      icon="i-lucide-plus"
      class="justify-self-start"
      :label="t('passkeys.add')"
      @click="create"
    />
    <ProblemAlert
      v-if="problem"
      :problem="problem"
    />
  </UContainer>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue';
  import { useSeoMeta } from '#app';
  import { DkListRow, UButton, UContainer, UEmpty, UPageHeader } from '#components';
  import { definePageMeta } from '#imports';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import { usePasskeys } from '@drinkit/security-starter/use-passkeys';
  import ConfirmButton from '../components/ConfirmButton.vue';
  import ProblemAlert from '../components/ProblemAlert.vue';
  import { usePasskeyCreation } from '../composables/usePasskeyCreation';
  import { usePasskeyList } from '../composables/usePasskeyList';
  import { usePasskeyRemoval } from '../composables/usePasskeyRemoval';

  definePageMeta({ auth: 'ROLE_USER', layout: 'signed-in' });

  const { t, d } = useTranslate();
  useSeoMeta({ title: () => t('passkeys.title') });

  const { supported } = usePasskeys();
  const { data: passkeys, error, refresh } = await usePasskeyList();
  if (error.value) {
    throw error.value;
  }

  const create = usePasskeyCreation(refresh);
  const { pending, problem, remove } = usePasskeyRemoval(refresh);

  // The server renders no browser, so the button shows once the page knows this one creates passkeys
  const canCreate = ref(false);
  onMounted(() => {
    canCreate.value = supported();
  });

  // shortcut: in UTC, as the app knows no time zone of the user; take theirs once the account keeps one
  function dateOf(instant: string): string {
    return d(new Date(instant), 'date', 'UTC');
  }
</script>
