import { drinkitEslint } from '@drinkit/eslint-config';

// The site keeps its own palette until it takes the tokens of the design system
export default drinkitEslint({ tsconfigRootDir: import.meta.dirname, translations: false, designTokens: false });
