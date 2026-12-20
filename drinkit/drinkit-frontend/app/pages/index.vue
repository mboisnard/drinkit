<template>
  <main>
    <UPageHero
      :headline="greeting"
      :title="t('home.title')"
      :description="t('home.tagline')"
      :links="links"
    />
    <UPageSection
      :title="t('home.features')"
      :features="features"
    />
  </main>
</template>

<script setup lang="ts">
  import { computed } from 'vue';
  import { useSeoMeta } from '#app';
  import { UPageHero, UPageSection } from '#components';
  import { defineOgImage, defineSoftwareApp, definePageMeta, useSchemaOrg } from '#imports';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import { useCurrentUser } from '@drinkit/security-starter/use-current-user';
  import { useGreeting } from '../composables/useGreeting';
  import { useLocalePath } from '#i18n';

  definePageMeta({ auth: 'public' });

  const { t } = useTranslate();
  const localePath = useLocalePath();
  // No title of its own: the titleTemplate of app.vue then shows the name of the site alone
  useSeoMeta({ description: () => t('home.description') });
  useSchemaOrg([defineSoftwareApp({
    '@type': 'WebApplication',
    'name': () => t('home.title'),
    'description': () => t('home.description'),
    'applicationCategory': 'LifestyleApplication',
    'operatingSystem': 'Web',
  })]);
  defineOgImage('Default', { title: t('home.title'), description: t('home.tagline') });

  const { signedIn } = useCurrentUser();
  const greeting = useGreeting();

  const links = computed(() => [signedIn.value
    ? { label: t('home.myCellars'), to: '/cellars' }
    : { label: t('home.signIn'), to: localePath('/sign-in') }]);
  const features = computed(() => [
    { icon: 'i-lucide-wine', title: t('home.holdTitle'), description: t('home.holdDescription') },
    { icon: 'i-lucide-map-pin', title: t('home.whereTitle'), description: t('home.whereDescription') },
    { icon: 'i-lucide-calendar-clock', title: t('home.whenTitle'), description: t('home.whenDescription') },
  ]);
</script>
