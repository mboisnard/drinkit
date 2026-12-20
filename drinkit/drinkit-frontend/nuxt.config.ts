import { defineNuxtConfig } from 'nuxt/config';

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
  schemaOrg: { identity: 'Organization' },
});
