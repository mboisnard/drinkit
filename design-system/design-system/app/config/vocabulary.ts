// The words of the domain a Dk component takes as keys, never as texts: the catalog of the app gives each its label

type Color = 'primary' | 'neutral' | 'success' | 'info' | 'warning' | 'error';

/** The drink families of the data tokens, which name its icon `i-drinkit-<family>` and its tint `dk-fam-<family>` */
export const drinkFamilies = [
  'wine', 'rose', 'sparkling', 'liqueur-bitter', 'asian', 'clear-spirits', 'cocktail', 'agave', 'beer', 'cider-perry',
  'whisky', 'rum', 'cognac-armagnac', 'alcohol-free',
] as const;
export type DrinkFamily = typeof drinkFamilies[number];

/** Where a bottle stands in its drinking window, named as its token `dk.status.<phase>`: its word always goes with this
 * color of Nuxt UI and this icon */
export const drinkingWindowPhases = {
  'keep': { color: 'neutral', icon: 'i-lucide-lock' },
  'drink': { color: 'success', icon: 'i-lucide-check' },
  'peak': { color: 'warning', icon: 'i-lucide-star' },
  'drink-soon': { color: 'error', icon: 'i-lucide-hourglass' },
} as const satisfies Record<string, { color: Color; icon: string }>;
export type DrinkingWindowPhase = keyof typeof drinkingWindowPhases;

/** What is left of one bottle */
export const bottleStates = {
  sealed: { color: 'neutral' },
  opened: { color: 'info' },
  finished: { color: 'neutral' },
} as const satisfies Record<string, { color: Color }>;
export type BottleState = keyof typeof bottleStates;

/** The named sizes of a bottle of wine, in litres, from the vial to the Melchizedek */
export const bottleFormats = {
  vial: 0.1, piccolo: 0.2, demi: 0.375, bottle: 0.75, magnum: 1.5, jeroboam: 3, rehoboam: 4.5, methuselah: 6,
  salmanazar: 9, balthazar: 12, nebuchadnezzar: 15, melchior: 18, melchizedek: 30,
} as const;
export type BottleFormat = keyof typeof bottleFormats;

/** The 14 allergens a label must name in the European Union, Regulation (EU) 1169/2011 */
export const allergens = [
  'gluten', 'crustaceans', 'eggs', 'fish', 'peanuts', 'soybeans', 'milk', 'nuts', 'celery', 'mustard', 'sesame',
  'sulphites', 'lupin', 'molluscs',
] as const;
export type Allergen = typeof allergens[number];

/** The reactions to a moment or a photo, each drawn by `i-drinkit-reaction-<reaction>` */
export const reactions = ['cheers', 'favorite', 'again', 'surprise', 'memory'] as const;
export type Reaction = typeof reactions[number];

/** The alerts a user can receive: which ones, and where, the backend decides */
export const alertKinds = ['drinkSoon', 'windowEnd', 'priceUp', 'lastBottle'] as const;
export type AlertKind = typeof alertKinds[number];

/** The three ways to say that an AI wrote a text: a chip, a provenance line, and a call to check it */
export const aiMentions = ['chip', 'provenance', 'toVerify'] as const;
export type AiMention = typeof aiMentions[number];

/** The fields of a bottle a Dk component names */
export const drinkFields = ['vintage', 'appellation', 'format'] as const;
export type DrinkField = typeof drinkFields[number];
