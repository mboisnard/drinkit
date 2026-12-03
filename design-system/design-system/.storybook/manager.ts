import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import email from '@drinkit/design-tokens/email.json' with { type: 'json' };

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'DrinkIt design system',
    colorPrimary: email['ui.primary'],
    colorSecondary: email['ui.primary'],
    appBg: email['ui.bg-muted'],
    appContentBg: email['ui.bg'],
    appBorderColor: email['ui.border'],
    textColor: email['ui.text'],
    textMutedColor: email['ui.text-muted'],
    barBg: email['ui.bg'],
    fontBase: '"Geist", sans-serif',
    fontCode: '"Geist Mono", monospace',
  }),
});
