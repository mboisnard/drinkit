<template>
  <div>
    <UHeader
      :title="t('layout.home')"
      :to="localePath('/')"
      :ui="{ center: 'gap-3', body: 'grid justify-items-start gap-4' }"
    >
      <template #right>
        <span v-if="user?.firstname">{{ user.firstname }}</span>
      </template>
      <!-- The same settings in the bar on a wide screen and in the menu of a narrow one -->
      <template
        v-for="place in ['default', 'body']"
        :key="place"
        #[place]
      >
        <UButton
          to="/passkeys"
          color="neutral"
          variant="ghost"
          :label="t('layout.passkeys')"
        />
        <InstallButton
          :way="way"
          @install="install"
        />
        <UFormField
          :label="t('layout.language')"
          orientation="horizontal"
        >
          <USelect
            :model-value="user?.locale ?? locale"
            :items="languages"
            value-key="code"
            label-key="name"
            :disabled="pending"
            @update:model-value="choose"
          />
        </UFormField>
        <UFormField
          :label="t('layout.colorMode')"
          orientation="horizontal"
        >
          <USelect
            v-model="colorMode.preference"
            :items="colorModes"
            value-key="value"
            label-key="name"
          />
        </UFormField>
        <UButton
          type="button"
          color="neutral"
          variant="outline"
          :label="t('layout.signOut')"
          @click="signOut"
        />
        <ConfirmButton
          :label="t('layout.deleteAccount')"
          :accessible-name="t('layout.deleteAccount')"
          :title="t('layout.deleteAccountTitle')"
          :description="t('layout.deleteAccountDescription')"
          :cancel-label="t('layout.cancel')"
          :disabled="deleting"
          @confirm="deleteAccount"
        />
      </template>
    </UHeader>
    <ProblemAlert
      v-if="problem"
      :problem="problem"
    />
    <ProblemAlert
      v-if="deletionProblem"
      :problem="deletionProblem"
    />
    <slot />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { UButton, UFormField, UHeader, USelect } from '#components';
  import { useColorMode } from '#imports';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import { withErrorMessage } from '@drinkit/observability-starter/error-message';
  import { useInstallation } from '@drinkit/pwa-starter/use-installation';
  import { useCurrentUser } from '@drinkit/security-starter/use-current-user';
  import ConfirmButton from '../components/ConfirmButton.vue';
  import InstallButton from '../components/InstallButton.vue';
  import ProblemAlert from '../components/ProblemAlert.vue';
  import { useAccountDeletion } from '../composables/useAccountDeletion';
  import { useLanguageChoice } from '../composables/useLanguageChoice';
  import { useLocalePath } from '#i18n';

  const { t, locale } = useTranslate();
  const localePath = useLocalePath();
  const { user, signOut: signOutOfBackend } = useCurrentUser();
  const signOut = withErrorMessage(signOutOfBackend, t('layout.signOutFailed'));
  const { pending, problem, languages, choose } = useLanguageChoice();
  const { pending: deleting, problem: deletionProblem, deleteAccount } = useAccountDeletion();
  const { way, install } = useInstallation();
  const colorMode = useColorMode();
  const colorModes = computed(() => [
    { value: 'system', name: t('layout.colorModeSystem') },
    { value: 'light', name: t('layout.colorModeLight') },
    { value: 'dark', name: t('layout.colorModeDark') },
  ]);
</script>
