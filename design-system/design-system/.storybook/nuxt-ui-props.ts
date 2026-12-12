import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import ts from 'typescript';

export interface MemberMeta {
  name: string;
  type: string;
  description: string;
  defaultValue?: string;
  icon?: boolean;
  options?: Array<string | number>;
}

export interface ComponentMeta {
  props: MemberMeta[];
  events: MemberMeta[];
  slots: MemberMeta[];
}

const LAYER = resolve(import.meta.dirname, '..');
const ENTRY = join(LAYER, '.storybook', '__nuxt-ui-props__.ts');
const FLAGS: ts.TypeFormatFlags = ts.TypeFormatFlags.NoTruncation
  | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
const KINDS = { props: 'Props', events: 'Emits', slots: 'Slots' } as const;

// A generic props type without defaults needs its arguments
const ARGUMENTS: Record<string, string> = { FormProps: '<any>' };

function componentNames(): string[] {
  return readdirSync(join(LAYER, 'node_modules/@nuxt/ui/dist/runtime/components'))
    .filter((file) => file.endsWith('.vue'))
    .map((file) => file.replace(/\.vue$/, ''));
}

function typeOf(member: ts.Symbol, checker: ts.TypeChecker, slot: boolean): string {
  const type = checker.getNonNullableType(checker.getTypeOfSymbol(member));
  // A slot is a function of its props: its type is the one of its props
  const parameter = slot ? type.getCallSignatures()[0]?.parameters[0] : undefined;
  const shown = slot ? parameter && checker.getNonNullableType(checker.getTypeOfSymbol(parameter)) : type;

  if (!shown) {
    return '';
  }
  if (slot) {
    // The props of a slot by their names, its classes summed up
    const fields = checker.getPropertiesOfType(shown).map((field) => `${field.name}: ${field.name === 'ui'
      ? 'classes'
      : checker.typeToString(checker.getNonNullableType(checker.getTypeOfSymbol(field)), undefined, FLAGS)}`);

    return fields.length ? `{ ${fields.join('; ')} }` : '';
  }

  return checker.typeToString(shown, undefined, FLAGS).replace(/ \| undefined$/, '').replace(/^undefined \| /, '');
}

/** The values of a union of literals, which a named type such as `Direction` hides */
function optionsOf(member: ts.Symbol, checker: ts.TypeChecker): Array<string | number> | undefined {
  const type = checker.getNonNullableType(checker.getTypeOfSymbol(member));
  const values = type.isUnion() ? type.types.map((part) => (part.isLiteral() ? part.value : undefined)) : [];

  return values.length && values.every((value) => typeof value === 'string' || typeof value === 'number')
    ? values
    : undefined;
}

function describe(member: ts.Symbol, checker: ts.TypeChecker, slot: boolean): MemberMeta {
  const tags = member.getJsDocTags(checker);
  const defaultTag = tags.find((tag) => tag.name === 'defaultValue');

  return {
    name: member.name,
    type: typeOf(member, checker, slot),
    description: ts.displayPartsToString(member.getDocumentationComment(checker)).trim(),
    defaultValue: defaultTag ? ts.displayPartsToString(defaultTag.text).replaceAll('`', '').trim() : undefined,
    icon: tags.some((tag) => tag.name === 'IconifyIcon') || undefined,
    options: slot ? undefined : optionsOf(member, checker),
  };
}

/**
 * The props, events and slots of each component of Nuxt UI, read from its types: its compiled `.vue` keeps neither
 * the types nor the comments
 */
export function readNuxtUiMeta(): Record<string, ComponentMeta> {
  const config = ts.getParsedCommandLineOfConfigFile(join(LAYER, '.nuxt/tsconfig.app.json'), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => undefined,
  });
  if (!config) {
    return {};
  }

  const entry = componentNames().flatMap((name) => Object.entries(KINDS).map(([kind, suffix]) => {
    const type = `${name}${suffix}`;

    return `export type ${name}__${kind} = import('@nuxt/ui').${type}${ARGUMENTS[type] ?? ''};`;
  })).join('\n');

  // The entry lives in memory: it names the props, emits and slots types of each component
  const base = ts.createCompilerHost(config.options);
  const host: ts.CompilerHost = {
    ...base,
    fileExists: (file) => file === ENTRY || base.fileExists(file),
    readFile: (file) => (file === ENTRY ? entry : base.readFile(file)),
    getSourceFile: (file, language, ...rest) => (file === ENTRY
      ? ts.createSourceFile(file, entry, language)
      : base.getSourceFile(file, language, ...rest)),
  };

  const program = ts.createProgram([ENTRY], config.options, host);
  const checker = program.getTypeChecker();
  const meta: Record<string, ComponentMeta> = {};

  for (const statement of program.getSourceFile(ENTRY)?.statements ?? []) {
    if (ts.isTypeAliasDeclaration(statement)) {
      const [name = '', kind = 'props'] = statement.name.text.split('__');
      const members = checker.getPropertiesOfType(checker.getTypeAtLocation(statement.name));
      const component = (meta[name] ??= { props: [], events: [], slots: [] });
      if (kind === 'props' || kind === 'events' || kind === 'slots') {
        component[kind] = members.map((member) => describe(member, checker, kind === 'slots'));
      }
    }
  }

  return Object.fromEntries(Object.entries(meta).filter(([, component]) => component.props.length));
}
