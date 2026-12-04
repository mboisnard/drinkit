import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { drinkitEslint } from '@drinkit/eslint-config';

const NUXT_UI_COMPONENTS = readdirSync(dirname(createRequire(import.meta.url).resolve('@nuxt/ui/components/Button.vue')))
  .filter((file) => file.endsWith('.vue'))
  .map((file) => file.replace('.vue', ''));

const TRANSLATES_NOTHING = 'The design system translates nothing: a Dk component takes each text as a prop or a slot, '
  + 'which the app gives from its catalog (ADR 029)';

export default drinkitEslint({ tsconfigRootDir: import.meta.dirname }).append({
  files: ['**/*.{ts,vue}'],
  // Replaces the rule of the translations, whose useI18n of #imports it keeps
  rules: {
    '@typescript-eslint/no-restricted-imports': ['error', {
      paths: [
        ...['#i18n', 'vue-i18n'].map((name) => ({ name, message: TRANSLATES_NOTHING })),
        { name: '#imports', importNames: ['useI18n'], message: TRANSLATES_NOTHING },
      ],
      patterns: [{ group: ['@drinkit/i18n-starter', '@drinkit/i18n-starter/*', '@nuxtjs/i18n'], message: TRANSLATES_NOTHING }],
    }],
  },
}, {
  files: ['**/*.vue'],
  rules: {
    'check-file/filename-blocklist': ['error',
      { [`**/Dk{${NUXT_UI_COMPONENTS.join(',')}}.vue`]: 'Dk<Domain>' },
      { errorMessage: '{{ target }} repeats a component of Nuxt UI: theme it rather than wrap it (ADR 029)' }],
  },
});
