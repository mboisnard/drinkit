import type { Meta, StoryObj } from '@storybook-vue/nuxt';
import { expect, within } from 'storybook/test';
import config from '@drinkit/stylelint-config';

interface Scope {
  files: string;
  setting: string;
  message?: string;
}

const meta = {
  title: 'Lint/Stylelint/Rules',
  parameters: {
    docs: {
      description: {
        component: `The rules \`@drinkit/stylelint-config\` sets beyond the Stylistic preset, each read from the config: where
it applies, its setting and what it says when it refuses. Every finding is an error. The Overview gives the reason of
each.`,
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function isOptions(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof RegExp);
}

function isMessage(value: unknown): value is (...found: string[]) => string {
  return typeof value === 'function';
}

function shown(value: unknown): string {
  return JSON.stringify(value, (_key, part: unknown) => (part instanceof RegExp ? String(part) : part));
}

// A setting is the value of the rule, or the value then its options, whose message may be a function of what it found
function scopeOf(files: string, value: unknown): Scope {
  const parts: unknown[] = Array.isArray(value) ? value : [];
  const [primary, second] = parts;
  if (parts.length !== 2 || !isOptions(second)) {
    return { files, setting: shown(value) };
  }

  const { message, ...options } = second;
  const said = isMessage(message) ? message('<value>') : message;

  return {
    files,
    setting: [shown(primary), Object.keys(options).length > 0 && shown(options)].filter(Boolean).join(', '),
    message: typeof said === 'string' ? said : undefined,
  };
}

function scopesOf(name: string): Scope[] {
  const everywhere: unknown = config.rules?.[name];
  const overrides = (config.overrides ?? []).flatMap((override) => {
    const value: unknown = override.rules?.[name];

    return value === undefined ? [] : [scopeOf([override.files].flat().join(', '), value)];
  });

  return [...(everywhere === undefined ? [] : [scopeOf('every CSS', everywhere)]), ...overrides];
}

function rulePage(name: string): Story {
  const scopes = scopesOf(name);

  return {
    render: () => ({
      setup: () => ({ name, scopes }),
      template: `<article class="flex flex-col gap-4 text-sm">
        <h3 class="font-mono text-base font-semibold">{{ name }}</h3>
        <section v-for="scope in scopes" :key="scope.files" class="flex flex-col gap-1">
          <p><span class="text-muted">Files:</span> {{ scope.files }}</p>
          <p><span class="text-muted">Setting:</span> <code class="break-all">{{ scope.setting }}</code></p>
          <p v-if="scope.message"><span class="text-muted">Says:</span> {{ scope.message }}</p>
        </section>
      </article>`,
    }),
    // A page names a rule the config sets
    play: async ({ canvasElement }) => {
      await expect(scopes.length).toBeGreaterThan(0);
      await expect(within(canvasElement).getByRole('heading', { name })).toBeVisible();
    },
  };
}

export const ColorNoHex = rulePage('color-no-hex');
export const ColorNamed = rulePage('color-named');
export const FunctionDisallowedList = rulePage('function-disallowed-list');
export const DeclarationPropertyValueDisallowedList = rulePage('declaration-property-value-disallowed-list');
export const AtRuleDisallowedList = rulePage('at-rule-disallowed-list');
export const Indentation = rulePage('@stylistic/indentation');
export const MaxLineLength = rulePage('@stylistic/max-line-length');
export const StringQuotes = rulePage('@stylistic/string-quotes');
