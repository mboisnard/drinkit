import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  extends: ['@drinkit/nuxt-starter'],
  modules: ['@vite-pwa/nuxt'],
  i18nCatalog: {
    prefixes: ['pwa'],
  },
  pwa: {
    // A new worker waits for the last tab to close: taking over at once would reload a page someone is typing in
    registerType: 'prompt',
    client: { installPrompt: true },
    generateSW: {
      // The module answers every page from a prerendered home by default: on an app rendered on the server the worker
      // then fails to start, and logs nothing
      navigateFallback: null,
      // Neither a page nor an answer of the API, which hold the data of a user
      globPatterns: ['offline/index.html'],
      runtimeCaching: [{
        urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate',
        handler: 'NetworkOnly',
        options: { precacheFallback: { fallbackURL: '/offline' } },
      }],
    },
  },
});
