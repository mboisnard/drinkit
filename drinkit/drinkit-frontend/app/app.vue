<template>
  <UApp>
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-default
        focus:px-3 focus:py-2 focus:text-highlighted focus:ring-2 focus:ring-primary"
      @click.prevent="focusHeading"
    >{{ t('layout.skipToContent') }}</a>
    <div
      v-if="isLoading"
      role="progressbar"
      :aria-label="t('layout.loading')"
      class="fixed top-0 left-0 z-50 h-0.5 bg-primary transition-[width]"
      :style="{ width: `${progress}%` }"
    />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage id="main" />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
  import { useHead, useLoadingIndicator } from '#app';
  import { NuxtLayout, NuxtPage, NuxtRouteAnnouncer, UApp } from '#components';
  import { useTranslate } from '@drinkit/i18n-starter/translate';
  import { useHeadingFocus } from './composables/useHeadingFocus';

  const { t } = useTranslate();
  const { focusHeading } = useHeadingFocus();

  // NuxtLoadingIndicator stays in the page while hidden, and has no name a screen reader could announce
  const { isLoading, progress } = useLoadingIndicator();

  useHead({ titleTemplate: (page) => (page ? t('layout.pageTitle', { page }) : t('home.title')) });
</script>
