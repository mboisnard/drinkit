<template>
  <UContainer
    as="main"
    class="grid max-w-sm gap-6 pb-12"
  >
    <UPageHeader :title="t('registration.title')" />
    <form
      class="grid gap-4"
      @submit.prevent="register"
    >
      <UFormField :label="t('registration.firstname')">
        <UInput
          v-model="firstname"
          autocomplete="given-name"
          required
          class="w-full"
        />
      </UFormField>
      <UFormField :label="t('registration.lastname')">
        <UInput
          v-model="lastname"
          autocomplete="family-name"
          required
          class="w-full"
        />
      </UFormField>
      <UFormField :label="t('registration.birthdate')">
        <UInput
          v-model="birthdate"
          type="date"
          autocomplete="bday"
          required
          class="w-full"
        />
      </UFormField>
      <UButton
        type="submit"
        block
        :label="t('registration.submit')"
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
  import { UButton, UContainer, UFormField, UInput, UPageHeader } from '#components';
  import { definePageMeta } from '#imports';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import ProblemAlert from '../components/ProblemAlert.vue';
  import { useRegistrationForm } from '../composables/useRegistrationForm';

  definePageMeta({ auth: 'ROLE_REGISTRATION_IN_PROGRESS', layout: 'signed-in' });

  const { t } = useTranslate();
  useSeoMeta({ title: () => t('registration.title') });

  const { firstname, lastname, birthdate, pending, problem, register } = useRegistrationForm();
</script>
