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

export const CATEGORIES = [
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
const OPTIONS = 'Options passed as they are to TanStack Table, which the table is built on.';

/** What a prop does, where the types of Nuxt UI say nothing; `Component.prop` when it depends on the component */
export const PROP_DOCS: Record<string, string> = {
  'acceptcharset': 'The HTML attribute of the form: the encodings of the text it sends.',
  'action': 'The HTML attribute of the form: the address it is sent to without `@submit`.',
  'activeColor': 'The color once the link it points to is the current page.',
  'activeSnapPoint': 'The snap point the drawer rests on, among `snap-points`.',
  'activeVariant': 'The variant once the link it points to is the current page.',
  'alt': 'The text that stands for the picture: the name of the person. Without a picture, its initials show.',
  'autocomplete': 'What the browser may fill in by itself, such as `off` or `email`.',
  'autofocus': 'Focuses the field once it shows.',
  'autofocusDelay': 'The delay, in ms, before `autofocus` focuses the field.',
  'autoresize': 'Grows the field with its text.',
  'autoresizeDelay': 'The delay, in ms, before the field grows with its text.',
  'avatar': 'An avatar shown on the leading side, by its props: `{ alt: \'Camille Martin\' }`.',
  'caption': 'The caption of the table, which a screen reader reads first.',
  'cellpadding': 'An HTML attribute of the table, which its classes make useless.',
  'cellspacing': 'An HTML attribute of the table, which its classes make useless.',
  'chip': 'A dot on the corner of the avatar: `true`, or the props of a `Chip`.',
  'class': 'Classes added to its root element. A DrinkIt page leaves it to the theme of the layer, '
    + 'except for its layout, such as `w-full`.',
  'cols': 'The width of the field, in characters.',
  'color': 'Its color in the theme: `primary` for the main action, `neutral` for the rest, `success`, `info`, '
    + '`warning` or `error` for a status.',
  'columnFiltersOptions': OPTIONS,
  'columnPinningOptions': OPTIONS,
  'columns': 'The columns: each one names its `accessorKey` in the rows and its `header`, and may format its `cell`.',
  'columnSizingOptions': OPTIONS,
  'crossorigin': 'The HTML attribute of the picture, for a picture from another site.',
  'data': 'The rows, one object each, whose fields the `columns` name.',
  'decoding': 'The HTML attribute of the picture: how the browser decodes it.',
  'defaultValue': 'Its value when it first shows, when nothing binds `v-model`.',
  'description': 'The text under its title.',
  'dirname': 'The HTML attribute that sends the direction of the text with the form.',
  'disabled': 'Shows it greyed out, and the user can no longer act on it.',
  'download': 'Downloads the file the link points to, under this name when it is a text.',
  'enctype': 'The HTML attribute of the form: how its data is encoded when sent.',
  'enterKeyHint': 'The label of the Enter key of a phone keyboard, such as `search` or `next`.',
  'error': 'The error under the field: a text, or `true` to only color the field. A `Form` sets it from its rules.',
  'expandedOptions': OPTIONS,
  'facetedOptions': OPTIONS,
  'form': 'The id of the form it belongs to, when it sits outside of it.',
  'formaction': 'The HTML attribute: the address the form is sent to from this button.',
  'formenctype': 'The HTML attribute: how the form is encoded when sent from this button.',
  'formmethod': 'The HTML attribute: the method the form is sent with from this button.',
  'formnovalidate': 'The HTML attribute: sends the form from this button without checking its fields.',
  'formtarget': 'The HTML attribute: where the answer to the form opens.',
  'globalFilterOptions': OPTIONS,
  'groupingOptions': OPTIONS,
  'groups': 'The groups of items: each one has its `id`, its `label` and its `items`.',
  'height': 'The HTML attribute of the picture: its height, in pixels.',
  'help': 'A text under the field that helps fill it in.',
  'highlightColor': 'The color of the line under the current item.',
  'hint': 'A short text beside the label, such as « Optional ».',
  'hreflang': 'The language of the page the link points to.',
  'icon': ICON,
  'id': 'The id of its element, which a label or a test can point to.',
  'items': 'The entries it shows, one object each, such as `{ label, icon, to }`.',
  'label': 'The text it shows.',
  'legend': 'The name of the group, read first by a screen reader.',
  'list': 'The id of a `<datalist>` whose values the browser suggests.',
  'loadingAnimation': 'The animation of the bar while the rows load.',
  'loadingColor': 'The color of the bar while the rows load.',
  'max': 'The highest value it accepts.',
  'maxlength': 'The most characters it accepts.',
  'maxrows': 'The most rows it grows to with `autoresize`.',
  'media': 'The media the page the link points to is made for.',
  'min': 'The lowest value it accepts.',
  'method': 'The HTML attribute of the form: the method it is sent with without `@submit`.',
  'minlength': 'The fewest characters it accepts.',
  'modelModifiers': 'The modifiers of `v-model`, such as `trim`, `number` or `lazy`.',
  'modelValue': 'Its value, bound with `v-model`.',
  'multiple': 'Accepts several files.',
  'name': 'The name of the field, which a `FormField` and the data sent use.',
  'novalidate': 'The HTML attribute of the form: leaves the checks to its rules rather than to the browser.',
  'onClick': 'Called on a click; with `loading-auto`, the button shows loading while its promise runs.',
  'onContextmenu': 'Called on a right click on a row.',
  'onHover': 'Called when the pointer enters or leaves a row.',
  'onSelect': 'Called when a row is clicked.',
  'onStateChange': 'Called when the state of the table changes.',
  'onSubmit': 'Called with the event of the form once its rules pass; `event.data` holds its state.',
  'open': 'Whether it is open, bound with `v-model:open`; `default-open` when it keeps its own state.',
  'paginationOptions': OPTIONS,
  'pattern': 'A regular expression the value must match.',
  'ping': 'The addresses told when the link is followed.',
  'preventScrollRestoration': 'Keeps the scroll of the page where it is once the drawer closes.',
  'readonly': 'Shows its value, which the user can no longer change.',
  'referrerpolicy': 'What the browser tells the next site of the page the user came from.',
  'renderFallbackValue': 'What a cell shows when its value is missing.',
  'required': 'Marks it as needed: the label gets an asterisk and the form refuses an empty value.',
  'reverse': 'Shows the events from the last to the first.',
  'rowPinningOptions': OPTIONS,
  'rows': 'Its height, in rows of text.',
  'rowSelectionOptions': OPTIONS,
  'shouldScaleBackground': 'Shrinks the page behind the drawer while it is open.',
  'size': 'Its size, among the values below.',
  'sizes': 'The HTML attribute of the picture: its width on each screen, with `srcset`.',
  'sortingOptions': OPTIONS,
  'src': 'The address of the picture; without it, the initials of `alt` or the `icon` show.',
  'srcset': 'The HTML attribute of the picture: its files for each width or density.',
  'state': 'The state of the table, such as its sorting or its filters, when the page holds it.',
  'step': 'The step between two values.',
  'style': 'Styles added to its root element; a DrinkIt page leaves them to the theme.',
  'summary': 'An HTML attribute of the table, which `caption` replaces.',
  'target': 'Where the link opens: `_blank` for a new tab.',
  'text': 'The text shown in place of the picture, such as initials.',
  'title': 'Its title.',
  'to': 'The page it points to: a path of the app or a route.',
  'type': 'The type of the field, such as `text`, `email` or `password`.',
  'ui': 'Classes for each part of it, by the names of its slots. A DrinkIt page leaves them to the theme of the layer.',
  'usemap': 'The HTML attribute of the picture: the image map it uses.',
  'value': 'The key it shows: a character, or a name such as `meta`, which shows ⌘ on a Mac and Ctrl elsewhere.',
  'variant': 'Its variant: how much it stands out, from `solid` to `ghost` or `link`.',
  'visibilityOptions': OPTIONS,
  'width': 'Its width, in pixels.',
  'wrap': 'How the text wraps once sent: `soft` or `hard`.',
  'Avatar.loading': 'When the browser loads the picture: `lazy` once it nears the screen, `eager` at once.',
  'Separator.type': 'The style of the line: `solid`, `dashed` or `dotted`.',
  'Table.loading': 'Shows a bar under the header while the rows load.',
  'User.name': 'The name of the person.',
};

/** What an event says, where the types of Nuxt UI say nothing */
export const EVENT_DOCS: Record<string, string> = {
  'after:enter': 'Once it has finished opening.',
  'after:leave': 'Once it has finished closing.',
  'blur': 'When the field loses the focus.',
  'change': 'When the user changes its value.',
  'close': 'When the user closes it.',
  'close:prevent': 'When the user tries to close it while `dismissible` is `false`.',
  'enter': 'When it starts opening.',
  'focus': 'When the field gets the focus.',
  'leave': 'When it starts closing.',
  'next': 'When the stepper goes to the next step.',
  'prev': 'When the stepper goes back to the previous step.',
  'reject': 'With the files dropped that `accept` refuses.',
  'select': 'When the user picks an event.',
  'update:modelValue': 'With its new value, for `v-model`.',
  'update:open': 'With its new open state, for `v-model:open`.',
  'update:show': 'With its new visibility, for `v-model:show`.',
};

/** What a slot replaces, where the types of Nuxt UI say nothing */
export const SLOT_DOCS: Record<string, string> = {
  'actions': 'Replaces its actions.',
  'anchor': 'An element the popover places itself against, in place of its trigger.',
  'avatar': 'Replaces the avatar.',
  'back': 'Replaces the button that goes back to the parent group.',
  'body': 'Replaces its body, between the header and the footer.',
  'body-bottom': 'Content after the last row.',
  'body-top': 'Content before the first row.',
  'caption': 'Replaces the caption.',
  'close': 'Replaces its close button.',
  'content': 'Replaces all of its content.',
  'content-bottom': 'Content after the list of the menu.',
  'content-top': 'Content before the list of the menu.',
  'create-item-label': 'Replaces the label of the entry that creates the typed value.',
  'date': 'Replaces the date of an event.',
  'decrement': 'Replaces the button that lowers the value.',
  'default': 'Its main content, such as its label or its trigger.',
  'description': 'Replaces the description.',
  'ellipsis': 'Replaces the dots between the pages.',
  'empty': 'What shows when there is nothing to list.',
  'error': 'Replaces the error under the field.',
  'expanded': 'The content shown under an expanded row.',
  'file': 'Replaces each file listed.',
  'file-leading': 'Replaces the preview of each file listed.',
  'file-name': 'Replaces the name of each file listed.',
  'file-size': 'Replaces the size of each file listed.',
  'file-trailing': 'Replaces the button that removes each file listed.',
  'files': 'Replaces the list of the files picked.',
  'files-bottom': 'Content after the list of the files.',
  'files-top': 'Content before the list of the files.',
  'first': 'Replaces the button of the first page.',
  'footer': 'Replaces its footer.',
  'group-label': 'Replaces the label of a group.',
  'header': 'Replaces its header.',
  'help': 'Replaces the help under the field.',
  'hint': 'Replaces the hint beside the label.',
  'increment': 'Replaces the button that raises the value.',
  'indicator': 'Replaces the dot or the number of each step.',
  'item': 'Replaces each item.',
  'item-content': 'Replaces the content of each item.',
  'item-delete': 'Replaces the button that removes each tag.',
  'item-description': 'Replaces the description of each item.',
  'item-label': 'Replaces the label of each item.',
  'item-leading': 'Replaces the icon or the avatar before each item.',
  'item-text': 'Replaces the text of each tag.',
  'item-trailing': 'Content after each item, such as a badge or a shortcut.',
  'label': 'Replaces the label.',
  'last': 'Replaces the button of the last page.',
  'leading': 'Replaces the icon or the avatar on its leading side.',
  'legend': 'Replaces the legend of the group.',
  'list-leading': 'Content before the list.',
  'list-trailing': 'Content after the list.',
  'loading': 'What shows while the rows load.',
  'name': 'Replaces the name.',
  'next': 'Replaces the button of the next page.',
  'prev': 'Replaces the button of the previous page.',
  'separator': 'Replaces the separator between two items.',
  'status': 'Replaces the percentage written above the bar.',
  'tags-item-delete': 'Replaces the button that removes each value picked.',
  'tags-item-text': 'Replaces the text of each value picked.',
  'title': 'Replaces the title.',
  'trailing': 'Replaces the icon on its trailing side.',
  'wrapper': 'Replaces the title and the description of each step.',
};

const LINK = new Set([
  'activeClass', 'ariaCurrentValue', 'download', 'exact', 'exactActiveClass', 'exactHash', 'exactQuery', 'external',
  'href', 'hreflang', 'inactiveClass', 'locale', 'media', 'noPrefetch', 'noRel', 'ping', 'prefetch', 'prefetchOn',
  'prefetchedClass', 'referrerpolicy', 'rel', 'replace', 'target', 'to', 'trailingSlash', 'viewTransition',
]);
const FORM = new Set([
  'acceptcharset', 'action', 'autocomplete', 'autofocus', 'enctype', 'method', 'novalidate', 'autofocusDelay', 'cols', 'dirname', 'enterKeyHint', 'form', 'formaction',
  'formenctype', 'formmethod', 'formnovalidate', 'formtarget', 'id', 'list', 'max', 'maxlength', 'maxrows', 'min',
  'minlength', 'modelModifiers', 'name', 'pattern', 'rows', 'step', 'type', 'wrap',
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
const LITERAL = /^"([^"]*)"$/;

function controlOf(prop: MemberMeta, category: Category): ArgType['control'] {
  const parts = prop.type.split(' | ').filter((part) => part !== 'null');
  const literals = parts.map((part) => LITERAL.exec(part)?.[1]);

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
  if (parts.length > 1 && literals.every((literal) => literal !== undefined)) {
    return { type: 'select', options: literals };
  }
  // A value that is either a boolean or a text, such as the default value of a select, is typed in as a text
  if (parts.some((part) => /^(?:boolean|Booleanish|true|false)$/.test(part))
    && !parts.some((part) => /^(?:string|number|bigint)$/.test(part))) {
    return { type: 'boolean' };
  }
  if (parts.every((part) => /^(?:number|Numberish)$/.test(part))) {
    return { type: 'number' };
  }
  if (parts.some((part) => /^(?:string|number|Numberish|\(string & \{\}\))$/.test(part) || LITERAL.test(part))) {
    return { type: 'text' };
  }

  if (prop.type.includes('=>')) {
    return false;
  }

  // An attribute of a link, or a text that a render function could replace, is typed in as a text
  return category === 'Link' || /^(?:any|StringOrVNode)$/.test(prop.type) ? { type: 'text' } : { type: 'object' };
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
  return CATEGORIES.indexOf(entry.table.category as Category);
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
