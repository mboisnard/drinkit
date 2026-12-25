import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { defineNuxtConfig } from 'nuxt/config';
import { githubAlerts } from './remark/github-alerts';

// One stylesheet for both color modes: the tokens it reads carry each mode
const mermaidThemeCss = `
  .actor, .activation0, .activation1, .activation2 {
    fill: var(--dk-primary-soft) !important;
    stroke: var(--ui-primary) !important;
  }
  text.actor > tspan { fill: var(--dk-on-primary-soft) !important; stroke: none !important; }
  .note { fill: var(--ui-bg-elevated) !important; stroke: var(--ui-warning) !important; }
  .noteText, .noteText > tspan { fill: var(--ui-text) !important; }
  .edgeLabel, .edgeLabel p { background: var(--ui-bg-elevated) !important; color: var(--ui-text) !important; }
`;

export default defineNuxtConfig({
  extends: ['docus'],
  modules: ['@nuxtjs/i18n', '@barzhsieh/nuxt-content-mermaid'],
  app: {
    baseURL: '/drinkit/',
  },
  site: {
    url: 'https://mboisnard.github.io',
    name: 'Drink It',
  },
  colorMode: {
    preference: 'light',
  },
  content: {
    build: {
      markdown: {
        // Added to the languages Docus loads into Shiki: a block in a language it does not load renders as plain text
        highlight: {
          langs: ['kotlin', 'sql', 'properties', 'markdown'],
          // The default themes of Docus fall under 4.5:1 on the muted background of the tokens
          theme: { default: 'github-light-high-contrast', light: 'github-light-high-contrast', dark: 'github-dark-default' },
        },
        remarkPlugins: {
          'github-alerts': { instance: githubAlerts },
        },
      },
    },
  },
  // A deployment removes the chunks of the previous build: a page still on it reloads as soon as one fails, even
  // a component chunk that loads after the navigation, which 'automatic' leaves broken
  experimental: {
    emitRouteChunkError: 'automatic-immediate',
  },
  nitro: {
    // The logo belongs to the design system, which holds each variant of it
    publicAssets: [{ dir: fileURLToPath(new URL('../design-system/design-system/app/assets/brand', import.meta.url)), baseURL: '/brand' }],
    prerender: {
      failOnError: true,
    },
  },
  typescript: {
    // No enum, namespace nor parameter property: TypeScript that only strips its types
    tsConfig: { compilerOptions: { erasableSyntaxOnly: true } },
    // Relative to .nuxt: the files Nuxt leaves out of its tsconfigs, which the type-aware lint rules read too
    nodeTsConfig: {
      include: ['../remark/**/*.ts', '../eslint.config.ts'],
      compilerOptions: { types: ['node'] },
    },
  },
  agentDiscovery: {
    skills: {
      dir: '../.claude/skills',
    },
  },
  contentMermaid: {
    theme: { light: 'neutral', dark: 'dark' },
    loader: {
      init: {
        fontFamily: 'Geist, sans-serif',
        themeCSS: mermaidThemeCss,
      },
    },
  },
  docus: {
    assistant: {
      enabled: false,
    },
  },
  // Geist served by the site from its packages, as the layer of the design system does: no font provider is asked
  fonts: {
    npm: { remote: false, resolve: createRequire(import.meta.url).resolve },
    providers: { google: false, googleicons: false, bunny: false, fontshare: false, fontsource: false, adobe: false },
    families: [
      { name: 'Geist', provider: 'npm', providerOptions: { npm: fontsource('geist') } },
      { name: 'Geist Mono', provider: 'npm', providerOptions: { npm: fontsource('geist-mono') } },
    ],
  },
  i18n: {
    baseUrl: 'https://mboisnard.github.io',
    defaultLocale: 'en',
    locales: [{ code: 'en', name: 'English' }],
  },
  // The icon names of the app config, the components and the content files are bundled: rendered from the
  // prerender's icon endpoint, they time out under its load and the page ships without them
  icon: {
    mode: 'svg',
    clientBundle: {
      scan: { globInclude: ['app/**/*.{vue,ts}', 'content/**/*.md', 'content/**/.navigation.yml'] },
    },
  },
  // The logo is an SVG of public/, which needs no resizing: IPX would look for it under the base path and miss it
  image: {
    provider: 'none',
  },
  mcp: {
    enabled: false,
  },
  prerender: {
    crawlLinks: true,
  },
  robots: {
    robotsTxt: false,
  },
});

// Its stylesheet names the family Geist Variable: reading the whole file keeps the faces under the name Geist
function fontsource(slug: string): { package: string; file: string } {
  return { package: `@fontsource-variable/${slug}`, file: 'index.css' };
}
