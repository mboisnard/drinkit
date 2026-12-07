<template>
  <UContainer
    as="main"
    class="grid max-w-sm gap-6 pb-12"
  >
    <UPageHeader :title="t('signIn.title')" />
    <form
      v-if="!codeSent"
      class="grid gap-4"
      @submit.prevent="sendCode"
    >
      <UFormField :label="t('signIn.email')">
        <UInput
          v-model="email"
          type="email"
          autocomplete="email"
          required
          class="w-full"
        />
      </UFormField>
      <UButton
        type="submit"
        block
        :label="t('signIn.sendCode')"
        :disabled="pending"
      />
      <UButton
        v-if="canUsePasskey"
        type="button"
        block
        color="neutral"
        variant="outline"
        icon="i-lucide-fingerprint"
        :label="t('signIn.withPasskey')"
        :disabled="pending"
        @click="signInWithPasskey"
      />
    </form>
    <form
      v-else
      class="grid gap-4"
      @submit.prevent="signIn"
    >
      <p class="text-muted">
        {{ t('signIn.codeSent', { email }) }}
      </p>
      <UFormField :label="t('signIn.code')">
        <UInput
          v-model="code"
          inputmode="numeric"
          autocomplete="one-time-code"
          pattern="[0-9]{6}"
          maxlength="6"
          required
          class="w-full"
        />
      </UFormField>
      <UCheckbox
        v-model="rememberMe"
        :label="t('signIn.rememberMe')"
      />
      <UButton
        type="submit"
        block
        :label="t('signIn.submit')"
        :disabled="pending"
      />
    </form>
    <ProblemAlert
      v-if="problem"
      :problem="problem"
    />
  </UContainer>
</template>

<script setup lang="ts">
  import { useSeoMeta } from '#app';
  import { UButton, UCheckbox, UContainer, UFormField, UInput, UPageHeader } from '#components';
  import { definePageMeta } from '#imports';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import ProblemAlert from '../components/ProblemAlert.vue';
  import { useSignInForm } from '../composables/useSignInForm';

  definePageMeta({ auth: 'public' });

  const { t } = useTranslate();
  useSeoMeta({ title: () => t('signIn.title') });

  const {
    canUsePasskey, email, code, rememberMe, codeSent, pending, problem, sendCode, signIn, signInWithPasskey,
  } = useSignInForm();
</script>
