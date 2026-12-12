import tokens from '@drinkit/design-tokens/tokens.json' with { type: 'json' };

interface BuiltToken {
  type: string;
  cssVariable: string;
  useFor?: string;
  doNotUseFor?: string;
  light?: { value: string };
}

export interface Token extends BuiltToken {
  name: string;
}

const BUILT: Record<string, BuiltToken> = tokens.tokens;

/** The built tokens whose name matches, in the order of the build */
export function tokensMatching(name: RegExp): Token[] {
  return Object.entries(BUILT).filter(([key]) => name.test(key)).map(([key, token]) => ({ name: key, ...token }));
}
