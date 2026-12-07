import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  extends: ['@drinkit/api-client-starter'],
  modules: ['nuxt-security'],
  // Filled by the module from the auth options of the app
  runtimeConfig: {
    public: {
      auth: {
        currentUserPath: '',
        signInPage: '',
        forbiddenRedirects: {},
      },
    },
  },
  // A page may hold the data of a signed-in user, and its nonce changes on each response
  routeRules: {
    '/**': { headers: { 'cache-control': 'no-store' } },
  },
  i18nCatalog: {
    prefixes: ['auth'],
  },
  security: {
    // The backend rate limits and checks its input: the module's own limiter and XSS validator would refuse twice
    rateLimiter: false,
    xssValidator: false,
    // The app is same-origin, so no other origin may read its pages
    corsHandler: false,
    // An esbuild option that Vite ignores, since it transforms with Oxc
    removeLoggers: false,
    // The backend alone decides the size of a body, per upload usage, and answers a ProblemDetail: a second ceiling
    // here would refuse an upload the backend allows. The relay streams the body, so Nitro holds none whole
    requestSizeLimiter: false,
    headers: {
      // A fetch the policy forgets stays on the app's origin, no page is shown in a frame, and a script or a style
      // comes from the app's origin or carries the nonce of the response. W3C CSP3: 2.3.1 (nonce), 6.4.2
      // (frame-ancestors), 8.2 (strict-dynamic). OWASP: ASVS 5.0 V3.4.3, V3.4.6
      contentSecurityPolicy: {
        'default-src': ['\'self\''],
        'connect-src': ['\'self\''],
        'frame-ancestors': ['\'none\''],
        'script-src': ['\'self\'', '\'strict-dynamic\'', '\'nonce-{{nonce}}\''],
        // Nuxt DevTools adds its styles without a nonce: a nonce would make the browser ignore 'unsafe-inline'
        'style-src': process.env.NODE_ENV === 'development'
          ? ['\'self\'', '\'unsafe-inline\'']
          : ['\'self\'', '\'nonce-{{nonce}}\''],
        // The server writes style attributes, such as the empty one of an @nuxt/icon svg or the pointer-events of a
        // Reka UI Select, which carry no nonce. An attribute runs no script and loads only what default-src allows
        'style-src-attr': ['\'unsafe-inline\''],
      },
      xFrameOptions: 'DENY',
      // For a year as the backend sends it, where the module gives 180 days: RFC 6797 6.1, OWASP ASVS 5.0 V3.4.1
      strictTransportSecurity: { maxAge: 31536000, includeSubdomains: true },
    },
  },
});
