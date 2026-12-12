import { defineConfig } from '@terrazzo/cli';
import css from '@terrazzo/plugin-css';
import tailwind from '@terrazzo/plugin-tailwind';

type Plugin = NonNullable<Parameters<typeof defineConfig>[0]['plugins']>[number];
type BuildOptions = Parameters<NonNullable<Plugin['build']>>[0];
type Token = BuildOptions['tokens'][string];
type Theme = typeof THEMES[number];

const THEMES = ['light', 'dark'] as const;
const EXTENSION = 'com.drinkit';
// Terrazzo checks each value against its type only when lint.rules is left out: naming one rule drops these checks
const VALID_TYPES = [
  'boolean', 'border', 'color', 'cubic-bezier', 'dimension', 'duration', 'font-family', 'font-weight', 'gradient', 'link',
  'number', 'shadow', 'string', 'stroke-style', 'transition', 'typography',
];
// What Tailwind turns into utilities. Every other token is a plain variable of :root and .dark, as Tailwind advises
const TAILWIND_THEME = { color: 'color.**', radius: 'radius.*', ease: 'ease.*', shadow: 'shadow.*' };

// Geist where the reader has it, then the fonts of the system: Gmail and Outlook load no web font. No Roboto, Open
// Sans, Lato or Ubuntu: MJML would import them from Google Fonts at each opening of the email
const EMAIL_FONTS = {
  sans: 'Geist, -apple-system, \'Segoe UI\', Helvetica, Arial, sans-serif',
  mono: '\'Geist Mono\', ui-monospace, Menlo, Consolas, monospace',
};

function hexOf(components: number[]): string {
  return `#${components.map((c) => Math.round(c * 255).toString(16).padStart(2, '0')).join('')}`;
}

function metadataOf(token: Token): object {
  return {
    description: token.$description ?? token.group.$description,
    ...(token.group.$extensions?.[EXTENSION] as object | undefined),
    ...(token.$extensions?.[EXTENSION] as object | undefined),
  };
}

/** Writes the semantic variables, the email hex and the tokens.json of the agents from the same resolved tokens */
function drinkitExports(): Plugin {
  return {
    name: 'drinkit-exports',
    // It reads the CSS values plugin-css transforms
    enforce: 'post',
    build({ resolver, getTransforms, outputFile, context: { logger } }) {
      const sets = Object.fromEntries(THEMES.map((theme) => [theme, resolver.apply({ theme })])) as Record<Theme, BuildOptions['tokens']>;

      function hexIn(theme: Theme, token: Token): string | undefined {
        if (token.$type !== 'color') {
          return undefined;
        }

        const { components, hex } = token.$value;
        if (hex !== hexOf(components as number[])) {
          logger.error({ group: 'plugin', label: 'drinkit-exports', message: `${token.id} in ${theme}: its hex must match its components` });
        }
        return hex;
      }

      // Every token of DrinkIt has a single CSS value: no typography composite
      function cssOf(theme: Theme, id: string): string {
        const value = getTransforms({ format: 'css', id, input: { theme } })[0]?.value;
        if (typeof value !== 'string') {
          logger.error({ group: 'plugin', label: 'drinkit-exports', message: `${id} in ${theme}: plugin-css gave it no CSS value` });
        }
        return value as string;
      }

      function valueIn(theme: Theme, id: string): object {
        const token = sets[theme][id];
        const value = hexIn(theme, token) ?? cssOf(theme, id);
        return { value, ...(token.aliasOf ? { aliasOf: token.aliasOf } : {}) };
      }

      const tokens = Object.fromEntries(Object.values(sets.light).map((token) => [token.id, {
        type: token.$type,
        cssVariable: getTransforms({ format: 'css', id: token.id, input: { theme: 'light' } })[0]?.localID ?? token.id,
        ...metadataOf(token),
        ...Object.fromEntries(THEMES.map((theme) => [theme, valueIn(theme, token.id)])),
      }]));

      const semantic = Object.keys(sets.light).filter((id) => !(id.split('.')[0] in TAILWIND_THEME));
      function declarations(theme: Theme, ids: string[]): string {
        return ids.map((id) => `  ${tokens[id].cssVariable}: ${cssOf(theme, id)};`).join('\n');
      }

      const darkOnly = semantic.filter((id) => cssOf('dark', id) !== cssOf('light', id));
      outputFile('semantic.css', `:root {\n  color-scheme: light;\n${declarations('light', semantic)}\n}\n\n`
      + `.dark {\n  color-scheme: dark;\n${declarations('dark', darkOnly)}\n}\n`);

      const email = Object.fromEntries(Object.values(sets.light)
        .filter((token) => token.$type === 'color')
        .map((token) => [token.id, hexIn('light', token)]));

      outputFile('tokens.json', `${JSON.stringify({ $description: 'Generated from tokens/ by tz build: never edit it.', tokens }, null, 2)}\n`);
      outputFile('email.json', `${JSON.stringify(email, null, 2)}\n`);
      outputFile('theme.mjml', emailTheme((id) => email[id] ?? cssOf('light', id)));
    },
  };
}

/**
 * The MJML attributes of the emails, which email/theme.mjml copies for the backend: the light theme only, since a mail
 * client inverts the colors it wants dark
 */
function emailTheme(valueOf: (id: string) => string): string {
  // No comment above <mjml>: mjml4j fails on a node beside the root of a partial
  return `<mjml>
  <mj-head>
    <mj-attributes>
      <mj-all font-family="${EMAIL_FONTS.sans}" />
      <mj-body background-color="${valueOf('ui.bg')}" />
      <mj-text color="${valueOf('ui.text')}" />
      <mj-button background-color="${valueOf('ui.primary')}" color="${valueOf('dk.on-primary')}" border-radius="${valueOf('radius.sm')}" />
      <mj-divider border-color="${valueOf('ui.border')}" />
      <mj-class name="card" background-color="${valueOf('ui.bg-elevated')}" border="1px solid ${valueOf('ui.border')}" border-radius="${valueOf('radius.lg')}" />
      <mj-class name="field" background-color="${valueOf('ui.bg-muted')}" border-radius="${valueOf('radius.md')}" />
      <mj-class name="muted" color="${valueOf('ui.text-muted')}" />
      <mj-class name="code" font-family="${EMAIL_FONTS.mono}" color="${valueOf('ui.text')}" />
    </mj-attributes>
  </mj-head>
</mjml>
`;
}

export default defineConfig({
  tokens: ['./tokens/drinkit.resolver.json'],
  outDir: './dist/',
  lint: {
    rules: {
      ...Object.fromEntries(VALID_TYPES.map((type) => [`core/valid-${type}`, 'error'])),
      'core/consistent-naming': ['error', { format: 'kebab-case' }],
      'core/colorspace': ['error', { colorSpace: 'srgb' }],
    },
  },
  plugins: [
    css({
      skipBuild: true,
      permutations: THEMES.map((theme) => ({ input: { theme }, prepare: (rules: string) => rules })),
    }),
    tailwind({
      template: '../tokens/tailwind.template.css',
      filename: 'theme.css',
      theme: TAILWIND_THEME,
    }),
    drinkitExports(),
  ],
});
