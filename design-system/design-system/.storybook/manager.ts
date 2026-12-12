import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';
import email from '@drinkit/design-tokens/email.json' with { type: 'json' };

addons.setConfig({
  theme: create({
    base: 'light',
    // Without an image, Storybook draws the title as HTML: the logo, then the name of the book
    brandTitle: '<span style="display:flex;align-items:center;gap:8px"><img src="brand/logo.svg" alt="DrinkIt" height="22">'
      + ' design system</span>',
    // Published under /drinkit/storybook/ by the docs site: the brand goes back to its Design system tab
    brandUrl: '../en/design-system/introduction',
    brandTarget: '_self',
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
