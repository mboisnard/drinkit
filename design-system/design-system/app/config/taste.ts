// The words of taste a Dk component takes as keys: each group names its pictogram, aroma-<group> or food-<group>

/** The groups of aromas, each drawn by `i-drinkit-aroma-<group>` */
export const aromaGroups = [
  'black-fruit', 'caramel-honey', 'chocolate-coffee', 'citrus', 'dairy', 'dried-fruit', 'earthy', 'floral', 'herbaceous',
  'hops', 'iodine', 'malt', 'mineral', 'nutty', 'pepper', 'red-fruit', 'smoky', 'spices', 'stone-fruit', 'toasted', 'tobacco-leather',
  'tropical', 'vanilla', 'white-fruit', 'woody', 'yeast',
] as const;
export type AromaGroup = typeof aromaGroups[number];

/** The groups of dishes, each drawn by `i-drinkit-food-<group>` */
export const foodGroups = [
  'aperitif', 'charcuterie', 'cheese', 'chocolate', 'dessert', 'fish', 'game', 'poultry', 'red-meat', 'seafood',
  'spicy', 'vegetarian', 'white-meat',
] as const;
export type FoodGroup = typeof foodGroups[number];

/** How clearly a dish and a drink go together, as the number of segments that draw it, from the clearest */
export const pairingStrengths = { clear: 3, strong: 2, subtle: 1 } as const;
export type PairingStrength = keyof typeof pairingStrengths;
