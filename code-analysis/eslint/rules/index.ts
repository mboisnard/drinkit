import { buttonHasName } from './button-has-name.ts';
import { composableUsesReactivity } from './composable-uses-reactivity.ts';
import { noAsyncComposable } from './no-async-composable.ts';
import { noModuleState } from './no-module-state.ts';
import { noUnguardedBrowserGlobal } from './no-unguarded-browser-global.ts';
import { semanticTokensOnly } from './semantic-tokens-only.ts';
import { templateDisableHasReason } from './template-disable-has-reason.ts';

// The rules of the drinkit plugin, by name: the config enables them, Storybook documents them from their meta
export const drinkitRules = {
  'button-has-name': buttonHasName,
  'composable-uses-reactivity': composableUsesReactivity,
  'no-async-composable': noAsyncComposable,
  'no-module-state': noModuleState,
  'no-unguarded-browser-global': noUnguardedBrowserGlobal,
  'semantic-tokens-only': semanticTokensOnly,
  'template-disable-has-reason': templateDisableHasReason,
};
