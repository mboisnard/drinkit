import type { Rule } from 'eslint';
import type { Literal, TemplateElement } from 'estree';

// The DrinkIt ramps, the colors of Nuxt UI, whose shades are ramps too, and the palettes of Tailwind
const PALETTES = [
  'cognac', 'oak', 'night', 'wine', 'primary', 'secondary', 'success', 'info', 'warning', 'error', 'neutral', 'red',
  'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal', 'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple',
  'fuchsia', 'pink', 'rose', 'slate', 'gray', 'zinc', 'stone',
];
const COLOR_UTILITY = String.raw`(?:bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to`
  + String.raw`|decoration|divide|placeholder|caret|accent|shadow|inset-shadow|inset-ring|drop-shadow|text-shadow)`;
const PRIMITIVE = new RegExp(String.raw`^${COLOR_UTILITY}-(?:(?:${PALETTES.join('|')})-\d+|white|black)(?:/\S+)?$`);
// Its letters after a bracket only, such as has-[>code]/item:, or two runs of letters would backtrack polynomially
const VARIANTS = /^(?:[\w@/-]*(?:(?:\[[^\]]*\]|\([^)]*\))[\w-]*)?:)*/;
// An arbitrary value, bg-[#fbfaf8], or an arbitrary property, [background:#fbfaf8]
const ARBITRARY_VALUE = /^(?:[a-z][\w-]*-[[(]|\[)/;
const RAW_COLOR = new RegExp(String.raw`[[(](?:[\w-]+:)?(?:#[\da-f]{3,8}\b`
  + String.raw`|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|(?:var\()?--(?:ui-)?color-)`, 'i');
const HAND_WRITTEN_MOTION = /^(?:(?:duration|delay)-(?:[1-9]\d*|\[.*\])|ease-(?:linear|in|out|in-out|\[.*\]))$/;
// A duration or a curve inside an arbitrary transition, such as transition-[opacity_200ms], but not 0s nor --ease-enter
const ARBITRARY_MOTION = new RegExp(String.raw`^(?:transition|animate)-\[.*(?:[[_,(](?![0.]+m?s\b)[\d.]+m?s\b`
  + String.raw`|(?<![a-z-])(?:ease|linear|cubic-bezier|steps))`);
const RAW_STYLE = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(|var\(\s*--(?:ui-)?color-/i;
// class, and the attributes that take classes too, such as active-class or enter-active-class
const CLASS_ATTRIBUTE = /class$/i;

// eslint-plugin-vue's visitor of a template, whose nodes, such as VAttribute, ESLint does not type
type TemplateListener = Record<string, ((node: never) => void) | undefined>;

interface VAttribute {
  directive: boolean;
  key: { name: unknown; argument?: { name?: unknown } | null };
  value: (Rule.Node & { value?: unknown }) | null;
}

interface TemplateServices {
  defineTemplateBodyVisitor?: (template: TemplateListener, script: Rule.RuleListener) => Rule.RuleListener;
}

/** The utility of a class, without its variants such as hover: or has-[>code]:, nor its ! or its minus sign */
function utilityOf(name: string): string {
  return name.replace(VARIANTS, '').replace(/^!?-?|!$/g, '');
}

/** The name of an attribute, or of the attribute a binding sets, such as style for :style */
function attributeName(node: VAttribute): string {
  const name = node.directive ? node.key.argument?.name : node.key.name;
  return typeof name === 'string' ? name : '';
}

function isRawValue(name: string): boolean {
  const utility = utilityOf(name);
  return PRIMITIVE.test(utility) || HAND_WRITTEN_MOTION.test(utility) || ARBITRARY_MOTION.test(utility)
    || (ARBITRARY_VALUE.test(utility) && RAW_COLOR.test(utility));
}

export const semanticTokensOnly: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Forbids a raw color, a primitive token or a hand-written transition in a class or a style' },
    messages: {
      rawValue: '{{ name }} is a raw value or a primitive token, which the contrast test of the tokens cannot see: '
        + 'use a semantic token, such as text-muted, bg-elevated or ease-enter',
      rawStyle: 'A raw color or a primitive token in a style, which the contrast test of the tokens cannot see: '
        + 'use a semantic token, such as var(--ui-text-muted)',
    },
    schema: [],
  },
  create(context) {
    function check(node: Rule.Node, text: string | null | undefined): void {
      for (const name of (text ?? '').split(/\s+/).filter(isRawValue)) {
        context.report({ node, messageId: 'rawValue', data: { name } });
      }
    }

    const visitor = {
      Literal(node: Rule.Node & Literal) {
        if (typeof node.value === 'string') {
          check(node, node.value);
        }
      },
      TemplateElement(node: Rule.Node & TemplateElement) {
        check(node, node.value.cooked);
      },
    };
    const services = context.sourceCode.parserServices as TemplateServices;
    if (!services.defineTemplateBodyVisitor) {
      return visitor;
    }

    return services.defineTemplateBodyVisitor({
      ...visitor,
      VAttribute(node: VAttribute) {
        const name = attributeName(node);
        if (!node.value) {
          return;
        }

        if (name === 'style') {
          if (RAW_STYLE.test(context.sourceCode.getText(node.value))) {
            context.report({ node: node.value, messageId: 'rawStyle' });
          }
        } else if (!node.directive && CLASS_ATTRIBUTE.test(name) && typeof node.value.value === 'string') {
          check(node.value, node.value.value);
        }
      },
    }, visitor);
  },
};
