import { buttonHasName } from '../../../rules/button-has-name.ts';
import { ruleTester } from './rule-tester.ts';

const filename = '/app/components/CellarCard.vue';

function inTemplate(markup: string): string {
  return `<template>\n  ${markup}\n</template>`;
}

ruleTester.run('button-has-name', buttonHasName, {
  valid: [
    { code: inTemplate('<UButton icon="i-lucide-plus" :label="t(\'cellars.add\')" />'), filename },
    { code: inTemplate('<UButton icon="i-lucide-x" aria-label="Close" />'), filename },
    { code: inTemplate('<u-button icon="i-lucide-plus">{{ t(\'cellars.add\') }}</u-button>'), filename },
    { code: inTemplate('<button type="button"><img :src="photo.src" :alt="photo.alt"></button>'), filename },
    // The bound object may carry the label: the lint cannot tell, the UI test can
    { code: inTemplate('<UButton icon="i-lucide-plus" v-bind="action" />'), filename },
  ],
  invalid: [
    { code: inTemplate('<UButton icon="i-lucide-plus" />'), filename, errors: [{ messageId: 'noName', line: 2 }] },
    { code: inTemplate('<UButton icon="i-lucide-plus" aria-label=" " />'), filename, errors: [{ messageId: 'noName' }] },
    { code: inTemplate('<UButton icon="i-lucide-plus">{{ \'\' }}</UButton>'), filename, errors: [{ messageId: 'noName' }] },
    {
      code: inTemplate('<button type="button"><UIcon name="i-lucide-x" /></button>'),
      filename,
      errors: [{ messageId: 'noName' }],
    },
    {
      code: inTemplate('<button type="button"><img src="/bottle.png" alt=""></button>'),
      filename,
      errors: [{ messageId: 'noName' }],
    },
  ],
});
