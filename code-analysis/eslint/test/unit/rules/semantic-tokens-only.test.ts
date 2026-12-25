import type { RuleTester } from 'eslint';
import { semanticTokensOnly } from '../../../rules/semantic-tokens-only.ts';
import { ruleTester } from './rule-tester.ts';

const filename = '/app/components/CellarCard.vue';

function inTemplate(classes: string): string {
  return `<template><div class="${classes}" /></template>`;
}

function errors(...names: string[]): RuleTester.TestCaseError[] {
  return names.map((name) => ({ messageId: 'rawValue', data: { name } }));
}

function refused(classes: string, ...names: string[]): RuleTester.InvalidTestCase {
  return { code: inTemplate(classes), filename, errors: errors(...names) };
}

ruleTester.run('semantic-tokens-only', semanticTokensOnly, {
  valid: [
    { code: inTemplate('bg-elevated text-muted border-accented text-primary bg-primary/10 text-error'), filename },
    { code: inTemplate('ring-offset-2 text-2xl border-2 rounded-md shadow-e1 p-4 grid-cols-12'), filename },
    { code: inTemplate('transition-colors ease-enter ease-exit duration-(--motion-hover) bg-transparent'), filename },
    { code: inTemplate('transition-[width] transition-[opacity_var(--motion-hover)_var(--ease-enter)] delay-(--motion-press)'), filename },
    { code: '<template><UIcon name="i-lucide-wine" color="neutral" /></template>', filename },
    { code: inTemplate('duration-0 delay-0 transition-[opacity_0s] [--ui-primary:var(--ui-text-muted)]'), filename },
    { code: '<template><UButton title="bg-white text-black" /></template>', filename },
    { code: '<template><div style="color: var(--ui-text-muted)" :style="{ width: \'50%\' }" /></template>', filename },
    { code: 'export default { tokens: { muted: "#6d6861" } };', filename: '/design-system/design-tokens/terrazzo.config.ts' },
    // A long run of dashes once took seconds to strip of its variants, a polynomial backtracking
    { code: inTemplate('-'.repeat(50_000)), filename },
  ],
  invalid: [
    refused('bg-cognac-600 text-oak-25 border-night-500', 'bg-cognac-600', 'text-oak-25', 'border-night-500'),
    refused('bg-primary-500 text-red-500 fill-wine-700/50', 'bg-primary-500', 'text-red-500', 'fill-wine-700/50'),
    refused('hover:bg-wine-700 dark:text-oak-25', 'hover:bg-wine-700', 'dark:text-oak-25'),
    refused('bg-white text-black', 'bg-white', 'text-black'),
    refused('bg-[#fbfaf8] text-[rgb(0,0,0)]', 'bg-[#fbfaf8]', 'text-[rgb(0,0,0)]'),
    refused('bg-[var(--color-cognac-600)] bg-(--color-oak-500)', 'bg-[var(--color-cognac-600)]', 'bg-(--color-oak-500)'),
    refused('duration-200 ease-in-out ease-[cubic-bezier(0.4,0,1,1)]',
      'duration-200', 'ease-in-out', 'ease-[cubic-bezier(0.4,0,1,1)]'),
    refused('delay-200 delay-[50ms] transition-[opacity_200ms] animate-[spin_1s_linear_infinite]',
      'delay-200', 'delay-[50ms]', 'transition-[opacity_200ms]', 'animate-[spin_1s_linear_infinite]'),
    refused('[background:#fbfaf8] [--ui-primary:var(--color-cognac-600)]',
      '[background:#fbfaf8]', '[--ui-primary:var(--color-cognac-600)]'),
    {
      code: '<template><NuxtLink active-class="bg-cognac-600" /></template>',
      filename,
      errors: errors('bg-cognac-600'),
    },
    {
      code: '<template><div style="color: #fff" :style="{ background: \'rgb(0 0 0)\' }" /></template>',
      filename,
      errors: [{ messageId: 'rawStyle' }, { messageId: 'rawStyle' }],
    },
    {
      code: '<template><div :class="[active ? \'bg-cognac-600\' : \'bg-muted\', `text-oak-25`]" /></template>',
      filename,
      errors: errors('bg-cognac-600', 'text-oak-25'),
    },
    { code: '<template><UButton :ui="{ base: \'bg-cognac-600\' }" /></template>', filename, errors: errors('bg-cognac-600') },
    {
      code: 'export default defineAppConfig({ ui: { button: { slots: { base: "text-oak-25" } } } });',
      filename: '/app/app.config.ts',
      errors: errors('text-oak-25'),
    },
  ],
});
