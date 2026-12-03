import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const LAYER = new URL('../../', import.meta.url);

async function namingErrorsOf(component: string): Promise<string[]> {
  // The file does not exist, so the TypeScript project cannot hold it: only the rule on its name runs
  const eslint = new ESLint({
    cwd: LAYER.pathname,
    overrideConfig: { languageOptions: { parserOptions: { projectService: false } } },
    ruleFilter: ({ ruleId }) => ruleId === 'check-file/filename-blocklist',
  });
  const [result] = await eslint.lintText('<template><div /></template>\n', {
    filePath: new URL(`app/components/${component}`, LAYER).pathname,
  });
  return result?.messages.map((message) => message.message) ?? [];
}

// The first lint loads the whole config of the layer, typescript-eslint included: past 5 s on a busy machine
describe('the name of a Dk component', { timeout: 20_000 }, () => {
  it('refuses a name of Nuxt UI, since a Dk component never wraps one', async () => {
    // When
    const errors = await namingErrorsOf('DkBadge.vue');

    // Then
    expect(errors).toEqual(['DkBadge.vue repeats a component of Nuxt UI: theme it rather than wrap it (ADR 029)']);
  });

  it('accepts a name of the domain', async () => {
    // When
    const errors = await namingErrorsOf('DkTypeGlyph.vue');

    // Then
    expect(errors).toEqual([]);
  });
});
