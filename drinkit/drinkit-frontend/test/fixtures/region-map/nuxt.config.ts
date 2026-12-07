import { defineNuxtConfig } from 'nuxt/config';

// The app and one page more, which draws the region map under the policy of the app before any page of the app has one
export default defineNuxtConfig({
  extends: ['../../..'],
  // Read from the folder of this app, as the app reads them from its own
  apiClient: { contract: '../../../../drinkit-api-contract/contract/api-definition.yaml' },
  i18nCatalog: { catalog: '../../../../../translations' },
});
