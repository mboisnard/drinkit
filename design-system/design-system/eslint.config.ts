import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { drinkitEslint } from '@drinkit/eslint-config';

const NUXT_UI_COMPONENTS = readdirSync(dirname(createRequire(import.meta.url).resolve('@nuxt/ui/components/Button.vue')))
  .filter((file) => file.endsWith('.vue'))
  .map((file) => file.replace('.vue', ''));

export default drinkitEslint({ tsconfigRootDir: import.meta.dirname }).append({
  files: ['**/*.vue'],
  rules: {
    'check-file/filename-blocklist': ['error',
      { [`**/Dk{${NUXT_UI_COMPONENTS.join(',')}}.vue`]: 'Dk<Domain>' },
      { errorMessage: '{{ target }} repeats a component of Nuxt UI: theme it rather than wrap it (ADR 029)' }],
  },
});
