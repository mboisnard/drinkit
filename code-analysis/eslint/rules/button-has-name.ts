import type { Rule } from 'eslint';

// eslint-plugin-vuejs-accessibility has no rule for the name of a button, and does not know that UButton renders one
const BUTTONS = new Set(['button', 'ubutton']);
const NAMING_ATTRIBUTES = new Set(['label', 'aria-label', 'aria-labelledby']);
// The alt of an image names the button that holds it
const IMAGES = new Set(['img', 'nuxtimg']);
const ALT = new Set(['alt']);

// The nodes of vue-eslint-parser, which ESLint does not type
interface Expression {
  type: string;
  value?: unknown;
}

interface VNode {
  type: string;
  rawName?: string;
  startTag?: { attributes: VAttribute[] };
  value?: unknown;
  expression?: Expression | null;
  children?: VNode[];
}

interface VAttribute {
  directive: boolean;
  key: { name: unknown; argument?: { name?: unknown } | null };
  value: { type: string; value?: unknown; expression?: Expression | null } | null;
}

type TemplateListener = Record<string, ((node: never) => void) | undefined>;

interface TemplateServices {
  defineTemplateBodyVisitor?: (template: TemplateListener, script?: Rule.RuleListener) => Rule.RuleListener;
}

function isBlank(value: unknown): boolean {
  return typeof value === 'string' && value.trim() === '';
}

/** An expression that gives a text, '' or ' ' aside */
function givesText(expression: Expression | null | undefined): boolean {
  return Boolean(expression) && !(expression?.type === 'Literal' && isBlank(expression.value));
}

function tagOf(rawName: string | undefined): string {
  return (rawName ?? '').toLowerCase().replaceAll('-', '');
}

/** One of the attributes named, written or bound, that is not an empty text */
function gives(names: Set<string>, attribute: VAttribute): boolean {
  if (!attribute.directive) {
    return typeof attribute.key.name === 'string' && names.has(attribute.key.name)
      && !isBlank(attribute.value?.value ?? '');
  }

  const argument = attribute.key.argument?.name;
  const expression = attribute.value?.expression;
  return typeof argument === 'string' && names.has(argument) && givesText(expression);
}

/** v-bind="object", whose keys the lint cannot read */
function bindsAnObject(attribute: VAttribute): boolean {
  const key = attribute.key.name as { name?: unknown } | null;
  return attribute.directive && key?.name === 'bind' && !attribute.key.argument;
}

/** Text, an expression or the alt of an image, that a screen reader reads: an icon alone has none */
function hasText(node: VNode): boolean {
  if (IMAGES.has(tagOf(node.rawName))) {
    return (node.startTag?.attributes ?? []).some((attribute) => gives(ALT, attribute));
  }

  if (node.type === 'VText') {
    return !isBlank(node.value);
  }

  if (node.type === 'VExpressionContainer') {
    return givesText(node.expression);
  }

  return (node.children ?? []).some(hasText);
}

export const buttonHasName: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Requires a name a screen reader can read on a button, such as one that shows only an icon' },
    messages: {
      noName: 'A button needs a name a screen reader can read: a label, an aria-label from the catalog, or a text',
    },
    schema: [],
  },
  create(context) {
    const services = context.sourceCode.parserServices as TemplateServices;
    if (!services.defineTemplateBodyVisitor) {
      return {};
    }

    return services.defineTemplateBodyVisitor({
      VElement(node: VNode & Rule.Node) {
        const attributes = node.startTag?.attributes ?? [];
        const named = attributes.some((attribute) => gives(NAMING_ATTRIBUTES, attribute) || bindsAnObject(attribute));
        if (BUTTONS.has(tagOf(node.rawName)) && !named && !(node.children ?? []).some(hasText)) {
          context.report({ node, messageId: 'noName' });
        }
      },
    });
  },
};
