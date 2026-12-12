import type { ComponentMeta, MemberMeta } from './nuxt-ui-props.ts';

/** What the props table needs of an entry: the subset of Storybook's InputType it fills */
export interface ArgType {
  name: string;
  description: string;
  control: false | { type: 'select'; options: Array<string | number> } | { type: 'boolean' | 'number' | 'text' | 'object' };
  options?: Array<string | number>;
  table: {
    category: string;
    type: { summary: string; detail?: string };
    defaultValue?: { summary: string };
    disable?: boolean;
  };
}

const CATEGORIES = [
  'Content',
  'Appearance',
  'Icons',
  'State',
  'Behavior',
  'Form',
  'Link',
  'Advanced',
  'Events',
  'Slots',
] as const;

type Category = (typeof CATEGORIES)[number];

const ICON = 'An icon of Iconify, by its name, such as `i-lucide-wine`.';

/** What a prop a DrinkIt page sets does, where Nuxt UI says nothing; `Component.prop` when it depends on it */
export const PROP_DOCS: Record<string, string> = {
  'alt': 'The text that stands for the picture: the name of the person. Without a picture, its initials show.',
  'class': 'Classes added to its root element. A DrinkIt page leaves it to the theme of the layer, '
    + 'except for its layout, such as `w-full`.',
  'color': 'Its color in the theme: `primary` for the main action, `neutral` for the rest, `success`, `info`, '
    + '`warning` or `error` for a status.',
  'columns': 'The columns: each one names its `accessorKey` in the rows and its `header`, and may format its `cell`.',
  'data': 'The rows, one object each, whose fields the `columns` name.',
  'defaultValue': 'Its value when it first shows, when nothing binds `v-model`.',
  'description': 'The text under its title.',
  'disabled': 'Shows it greyed out, and the user can no longer act on it.',
  'error': 'The error under the field: a text, or `true` to only color the field. A `Form` sets it from its rules.',
  'groups': 'The groups of items: each one has its `id`, its `label` and its `items`.',
  'help': 'A text under the field that helps fill it in.',
  'icon': ICON,
  'items': 'The entries it shows, one object each, such as `{ label, icon, to }`.',
  'label': 'The text it shows.',
  'max': 'The highest value it accepts.',
  'min': 'The lowest value it accepts.',
  'modelValue': 'Its value, bound with `v-model`.',
  'onClick': 'Called on a click; with `loading-auto`, the button shows loading while its promise runs.',
  'onSubmit': 'Called with the event of the form once its rules pass; `event.data` holds its state.',
  'open': 'Whether it is open, bound with `v-model:open`; `default-open` when it keeps its own state.',
  'readonly': 'Shows its value, which the user can no longer change.',
  'required': 'Marks it as needed: the label gets an asterisk and the form refuses an empty value.',
  'size': 'Its size, among the values below.',
  'src': 'The address of the picture; without it, the initials of `alt` or the `icon` show.',
  'text': 'The text shown in place of the picture, such as initials.',
  'title': 'Its title.',
  'to': 'The page it points to: a path of the app or a route.',
  'ui': 'Classes for each part of it, by the names of its slots. A DrinkIt page leaves them to the theme of the layer.',
  'value': 'The key it shows: a character, or a name such as `meta`, which shows ⌘ on a Mac and Ctrl elsewhere.',
  'variant': 'Its variant: how much it stands out, from `solid` to `ghost` or `link`.',
  'Separator.type': 'The style of the line: `solid`, `dashed` or `dotted`.',
  'User.name': 'The name of the person.',
};

/** What an event says, where the types of Nuxt UI say nothing */
export const EVENT_DOCS: Record<string, string> = {
  'change': 'When the user changes its value.',
  'close': 'When the user closes it.',
  'update:modelValue': 'With its new value, for `v-model`.',
  'update:open': 'With its new open state, for `v-model:open`.',
};

/** What a slot replaces, where the types of Nuxt UI say nothing */
export const SLOT_DOCS: Record<string, string> = {
  actions: 'Replaces its actions.',
  body: 'Replaces its body, between the header and the footer.',
  content: 'Replaces all of its content.',
  default: 'Its main content, such as its label or its trigger.',
  description: 'Replaces the description.',
  empty: 'What shows when there is nothing to list.',
  footer: 'Replaces its footer.',
  header: 'Replaces its header.',
  item: 'Replaces each item.',
  label: 'Replaces the label.',
  leading: 'Replaces the icon or the avatar on its leading side.',
  trailing: 'Replaces the icon on its trailing side.',
};

const LINK = new Set([
  'activeClass', 'ariaCurrentValue', 'download', 'exact', 'exactActiveClass', 'exactHash', 'exactQuery', 'external',
  'href', 'hreflang', 'inactiveClass', 'locale', 'media', 'noPrefetch', 'noRel', 'ping', 'prefetch', 'prefetchOn',
  'prefetchedClass', 'referrerpolicy', 'rel', 'replace', 'target', 'to', 'trailingSlash', 'viewTransition',
]);
const FORM = new Set([
  'acceptcharset', 'action', 'autocomplete', 'autofocus', 'enctype', 'method', 'novalidate', 'autofocusDelay', 'cols', 'dirname', 'enterKeyHint', 'form', 'formaction',
  'formenctype', 'formmethod', 'formnovalidate', 'formtarget', 'id', 'list', 'maxlength', 'maxrows', 'minlength',
  'modelModifiers', 'name', 'pattern', 'type', 'wrap',
]);
const CONTENT = new Set([
  'alt', 'avatar', 'caption', 'columns', 'data', 'description', 'groups', 'help', 'hint', 'items', 'kbds', 'label',
  'legend', 'placeholder', 'src', 'text', 'title', 'value',
]);
const APPEARANCE = new Set([
  'activeColor', 'activeVariant', 'arrow', 'block', 'chip', 'color', 'direction', 'handle', 'highlight',
  'highlightColor', 'inset', 'loadingAnimation', 'loadingColor', 'orientation', 'overlay', 'position', 'reverse', 'side',
  'size', 'square', 'variant', 'width', 'height',
]);
const STATE = new Set([
  'active', 'defaultOpen', 'defaultPage', 'defaultValue', 'disabled', 'error', 'loading', 'modelValue', 'open', 'page',
  'readonly', 'required',
]);
const ADVANCED = /^(?:as|class|ui|style|state|content|portal|renderFallbackValue|.+Key|.+Options|on[A-Z].*)$/;

function categoryOf(component: string, prop: MemberMeta): Category {
  const { name } = prop;

  if (component === 'User' && name === 'name') {
    return 'Content';
  }
  if (component === 'Separator' && name === 'type') {
    return 'Appearance';
  }
  if (prop.icon || /^(?:icon|.+Icon|leading|trailing)$/.test(name)) {
    return 'Icons';
  }
  if (ADVANCED.test(name)) {
    return 'Advanced';
  }
  if (component !== 'Link' && LINK.has(name)) {
    return 'Link';
  }

  return ([['Content', CONTENT], ['Appearance', APPEARANCE], ['State', STATE], ['Form', FORM]] as const)
    .find(([, names]) => names.has(name))?.[0] ?? 'Behavior';
}

const SIZES = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];

function controlOf(prop: MemberMeta, category: Category): ArgType['control'] {
  const parts = prop.type.split(' | ').filter((part) => part !== 'null');

  if (category === 'Advanced') {
    return false;
  }
  if (category === 'Icons' && !parts.includes('boolean')) {
    return { type: 'text' };
  }
  if (prop.options) {
    const sizes = prop.options.every((option) => SIZES.includes(String(option)));

    return {
      type: 'select',
      options: sizes
        ? prop.options.toSorted((a, b) => SIZES.indexOf(String(a)) - SIZES.indexOf(String(b)))
        : prop.options,
    };
  }
  // A value that is either a boolean or a text, such as the default value of a select, is typed in as a text
  if (parts.some((part) => /^(?:boolean|Booleanish|true|false)$/.test(part))
    && !parts.some((part) => /^(?:string|number|bigint)$/.test(part))) {
    return { type: 'boolean' };
  }
  if (parts.every((part) => /^(?:number|Numberish)$/.test(part))) {
    return { type: 'number' };
  }
  if (parts.some((part) => /^(?:string|number|Numberish|\(string & \{\}\)|"[^"]*")$/.test(part))) {
    return { type: 'text' };
  }

  if (prop.type.includes('=>')) {
    return false;
  }

  // A text that a render function could replace is typed in as a text
  return /^(?:any|StringOrVNode)$/.test(prop.type) ? { type: 'text' } : { type: 'object' };
}

/** The type in one line, its whole text a click away */
function typeOf(prop: MemberMeta): ArgType['table']['type'] {
  const type = prop.icon || (prop.type === 'any' && /icon/i.test(prop.name)) ? 'string' : prop.type;

  return type.length > 60 ? { summary: `${type.slice(0, 57)}…`, detail: type } : { summary: type || 'object' };
}

function describeMember(component: string, member: MemberMeta, docs: Record<string, string>): string {
  const own = docs[`${component}.${member.name}`] ?? docs[member.name];
  // An empty description of Nuxt UI says nothing either
  // Nuxt UI marks the language of its code for its own site, as in `{ rounded: true }`{lang="ts-type"}
  const text = (member.description || (own ?? '')).replaceAll(/\{lang="[^"]*"\}/g, '').replace(/([^.!?:`)])$/, '$1.');

  return member.icon || /^(?:icon|.+Icon)$/.test(member.name) ? `${text} ${ICON}`.trim() : text;
}

function order(entry: ArgType): number {
  return CATEGORIES.findIndex((category) => category === entry.table.category);
}

/** The entries of the props table of a component of Nuxt UI, in the order of its categories */
export function nuxtUiArgTypes(component: string, meta: ComponentMeta): Record<string, ArgType> {
  const props = meta.props.map((prop): ArgType => {
    const category = categoryOf(component, prop);
    const control = controlOf(prop, category);

    return {
      name: prop.name,
      description: describeMember(component, prop, PROP_DOCS),
      control,
      ...(control && control.type === 'select' ? { options: control.options } : {}),
      table: {
        category,
        type: typeOf(prop),
        ...(prop.defaultValue ? { defaultValue: { summary: prop.defaultValue } } : {}),
        // The HTML attributes a field or a link passes through: ui.nuxt.com lists them
        ...(category === 'Form' || category === 'Link' ? { disable: true } : {}),
      },
    };
  });
  // Named as a template writes them, and kept apart from a prop of the same name, such as the slot and the prop leading
  const others = (['events', 'slots'] as const).flatMap((kind) => meta[kind].map((member): ArgType => ({
    name: `${kind === 'events' ? '@' : '#'}${member.name}`,
    description: describeMember(component, member, kind === 'events' ? EVENT_DOCS : SLOT_DOCS),
    control: false,
    table: {
      category: kind === 'events' ? 'Events' : 'Slots',
      // What an event sends, or what a slot receives, and when nothing, said so rather than an empty type
      type: /^(?:\[\]|object|\{\}|)$/.test(member.type)
        ? { summary: kind === 'events' ? 'no value' : 'no props' }
        : typeOf(member),
    },
  })));
  return Object.fromEntries([...props, ...others]
    .sort((first, second) => order(first) - order(second))
    .map((entry) => [entry.name, entry]));
}
