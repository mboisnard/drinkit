import { defineNuxtConfig } from 'nuxt/config';
import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

const background = tokens.tokens['ui.bg'].light.value;

export default defineNuxtConfig({
  extends: [
    '@drinkit/nuxt-starter',
    '@drinkit/security-starter',
    '@drinkit/api-client-starter',
    '@drinkit/observability-starter',
    '@drinkit/feature-management-starter',
    '@drinkit/utils-starter',
    '@drinkit/sse-starter',
    '@drinkit/seo-starter',
    '@drinkit/pwa-starter',
    '@drinkit/design-system',
  ],
  // Every component comes from an import: Nuxt reads this setting per layer, so the app sets its own
  components: { dirs: [] },
  devtools: { enabled: true },
  site: { name: 'DrinkIt' },
  // The home page, in each language: every other page, the sign-in included, stays out of search engines
  routeRules: {
    '/': { robots: true },
    '/fr': { robots: true },
  },
  compatibilityDate: '2025-07-15',
  // The apps of the UI tests that extend this one, and the scripts, type-checked and linted with it
  typescript: {
    tsConfig: { include: ['../test/fixtures/*/app/**/*'] },
    nodeTsConfig: { include: ['../test/fixtures/*/nuxt.config.ts', '../scripts/**/*.ts'] },
  },
  apiClient: {
    contract: '../drinkit-api-contract/contract/api-definition.yaml',
    path: '/drinkit',
    backendUrl: 'http://127.0.0.1:8080',
    csrfPath: '/api/auth/csrf',
  },
  auth: {
    currentUserPath: '/api/user/me',
    forbiddenRedirects: { ROLE_REGISTRATION_IN_PROGRESS: '/registration' },
  },
  featureManagement: {
    flags: ['cellar-count'],
    experiments: ['cellars-heading'],
  },
  i18n: {
    locales: [
      { code: 'en', language: 'en-GB' },
      { code: 'fr', language: 'fr-FR' },
    ],
    defaultLocale: 'en',
    baseUrl: 'http://localhost:3000',
  },
  i18nCatalog: {
    catalog: '../../translations',
    prefixes: ['home', 'signIn', 'registration', 'cellars', 'passkeys', 'layout', 'error', 'drink', 'ai', 'reaction', 'alert', 'scheduledTasks'],
  },
  pwa: {
    manifest: {
      id: '/',
      name: 'DrinkIt',
      short_name: 'DrinkIt',
      description: 'Manage your wine and spirit cellars: what you hold, where it lies and when to open it.',
      start_url: '/cellars',
      theme_color: background,
      background_color: background,
      icons: [
        { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/brand/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
  },
  schemaOrg: { identity: 'Organization' },
});
