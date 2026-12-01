import { templateDisableHasReason } from '../../../rules/template-disable-has-reason.ts';
import { ruleTester } from './rule-tester.ts';

const filename = '/app/components/CellarCard.vue';

function inTemplate(comment: string): string {
  return `<template>\n  <!-- ${comment} -->\n  <div />\n</template>`;
}

ruleTester.run('template-disable-has-reason', templateDisableHasReason, {
  valid: [
    { code: inTemplate('eslint-disable-next-line drinkit/semantic-tokens-only -- the color of a partner logo'), filename },
    { code: inTemplate('eslint-disable vue/no-v-html -- sanitized by the backend'), filename },
    { code: inTemplate('eslint-enable vue/no-v-html'), filename },
    { code: inTemplate('A note about the layout'), filename },
    { code: '// eslint-disable-next-line no-console\nconsole.log(1);', filename: '/app/utils/log.ts' },
  ],
  invalid: [
    {
      code: inTemplate('eslint-disable-next-line drinkit/semantic-tokens-only'),
      filename,
      errors: [{ messageId: 'missingReason', line: 2 }],
    },
    { code: inTemplate('eslint-disable-line vue/no-v-html --'), filename, errors: [{ messageId: 'missingReason' }] },
    { code: inTemplate('eslint-disable'), filename, errors: [{ messageId: 'missingReason' }] },
  ],
});
