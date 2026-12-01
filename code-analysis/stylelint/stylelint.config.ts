import type { Config } from 'stylelint';

const RAW_COLOR_FUNCTIONS = ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'];
// Not 0s, a reset that needs no token
const DURATION = /(^|[\s,])(?![0.]+m?s\b)[\d.]+m?s\b/;
// Not the --ease-enter of a token
const EASING = /(?<![\w-])(ease(-in|-out|-in-out)?|linear|cubic-bezier|steps)(?![\w-])/;
const HAND_WRITTEN_MOTION = {
  '/^(transition|animation)(-duration|-delay)?$/': [DURATION],
  '/^(transition|animation)(-timing-function)?$/': [EASING],
};

const config: Config = {
  extends: ['@stylistic/stylelint-config'],
  // A disabled rule says why, as an eslint-disable does, and goes once the code no longer needs it
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html',
      rules: {
        // A component reads the semantic tokens, never a ramp, which the contrast test of the tokens cannot see
        'declaration-property-value-disallowed-list': [
          { ...HAND_WRITTEN_MOTION, '/.*/': [/var\(\s*--(ui-)?color-/] },
          { message: rawValue },
        ],
        // A class applied here escapes the drinkit/semantic-tokens-only rule of ESLint
        'at-rule-disallowed-list': [['apply'], { message: () => 'Write the class in the template, where ESLint checks it' }],
      },
    },
  ],
  rules: {
    '@stylistic/indentation': [2, { baseIndentLevel: 1 }],
    '@stylistic/max-line-length': 120,
    '@stylistic/string-quotes': 'single',
    'color-no-hex': [true, { message: rawValue }],
    'color-named': ['never', { message: rawValue }],
    'function-disallowed-list': [RAW_COLOR_FUNCTIONS, { message: rawValue }],
    'declaration-property-value-disallowed-list': [HAND_WRITTEN_MOTION, { message: rawValue }],
  },
};

function rawValue(...found: string[]): string {
  return `${found.join(': ')} is a raw value or a primitive token, which the contrast test of the tokens cannot see: `
    + 'use a semantic token, such as var(--ui-text-muted), var(--motion-hover) or var(--ease-enter)';
}

export default config;
