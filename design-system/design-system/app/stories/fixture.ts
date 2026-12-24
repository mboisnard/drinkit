// The data of every story, until the bottle API exists: its shape stays out of the API contract, which gets its own
import type { RegionMapCountry, RegionMapMarker } from '../components/DkRegionMap/types.ts';
import type { TrendPoint } from '../config/gauges.ts';
import type { ScaleKind } from '../config/scales.ts';
import type { AromaGroup, FoodGroup, PairingStrength } from '../config/taste.ts';
import type { AlertKind, BottleFormat, DrinkFamily, DrinkingWindow, DrinkType } from '../config/vocabulary.ts';

interface Price {
  /** What one bottle cost, in euros */
  paid: number;
  paidOn: string;
  /** What one bottle is worth today, unknown for a bottle no market quotes */
  quote?: number;
  /** The reading of the same kind a year before */
  previousQuote?: number;
  quotedOn?: string;
  source?: string;
}

interface Rating {
  /** Out of 5, as every rating of DrinkIt */
  mine?: number;
  community?: number;
  reviews: number;
}

/** One line of a taste profile, out of 100: the bottle, the user's own taste and the range of the community */
export interface TasteLine {
  axis: 'body' | 'tannin' | 'sweetness' | 'acidity' | 'peat' | 'smoke' | 'wood' | 'bitterness';
  bottle: number;
  mine?: number;
  community?: { from: number; to: number };
}

export interface Bottle {
  id: string;
  name: string;
  producer: string;
  family: DrinkFamily;
  type: DrinkType;
  region: string;
  appellation?: string;
  /** Absent for a blend of years, such as a non-vintage champagne */
  vintage?: number;
  format: BottleFormat;
  abv: number;
  /** How many the user holds, in every cellar */
  quantity: number;
  /** Absent for a drink with no window, such as a sealed spirit */
  window?: DrinkingWindow;
  price: Price;
  rating?: Rating;
  characteristics: Partial<Record<ScaleKind, number>>;
  taste: TasteLine[];
  aromas: string[];
}

interface Cellar {
  id: string;
  name: string;
  places: string[];
  bottles: number;
  /** What its bottles are worth today, in euros */
  value: number;
}

interface Cocktail {
  name: string;
  /** The ingredients the cellar lacks: none, and the cocktail can be made tonight */
  missing: string[];
  /** Its strength, in % of alcohol */
  strength: number;
}

/** The bottle every story shows first */
export const pontetCanet = {
  id: 'pontet-canet-2016',
  name: 'Château Pontet-Canet',
  producer: 'Château Pontet-Canet',
  family: 'wine',
  type: 'red-wine',
  region: 'Bordeaux',
  appellation: 'Pauillac',
  vintage: 2016,
  format: 'bottle',
  abv: 13.5,
  quantity: 3,
  window: { from: 2026, peakFrom: 2031, peakTo: 2040, to: 2045 },
  price: { paid: 118, paidOn: '2019-03-14', quote: 214, previousQuote: 201, quotedOn: '2026-11-02', source: 'Example Price Index' },
  rating: { mine: 4.5, community: 4.4, reviews: 2310 },
  characteristics: { abv: 13.5 },
  taste: [
    { axis: 'body', bottle: 82, mine: 70, community: { from: 72, to: 88 } },
    { axis: 'tannin', bottle: 74, mine: 60, community: { from: 65, to: 80 } },
    { axis: 'sweetness', bottle: 5, mine: 10, community: { from: 2, to: 10 } },
    { axis: 'acidity', bottle: 58, mine: 55, community: { from: 50, to: 66 } },
  ],
  aromas: ['blackcurrant', 'cedar', 'graphite', 'tobacco', 'violet'],
} satisfies Bottle;

export const jacquesson746 = {
  id: 'jacquesson-746',
  name: 'Cuvée 746',
  producer: 'Jacquesson',
  family: 'sparkling',
  type: 'champagne',
  region: 'Champagne',
  appellation: 'Champagne',
  format: 'bottle',
  abv: 12.5,
  quantity: 2,
  window: { from: 2024, peakFrom: 2026, peakTo: 2030, to: 2034 },
  price: { paid: 62, paidOn: '2024-12-02', quote: 68, quotedOn: '2026-11-02', source: 'Example Price Index' },
  rating: { community: 4.3, reviews: 640 },
  characteristics: { abv: 12.5, dosage: 2 },
  taste: [{ axis: 'acidity', bottle: 72, community: { from: 64, to: 78 } }],
  aromas: ['brioche', 'lemon', 'almond'],
} satisfies Bottle;

export const huetLeMont = {
  id: 'huet-le-mont-2019',
  name: 'Le Mont Sec',
  producer: 'Domaine Huet',
  family: 'wine',
  type: 'white-wine',
  region: 'Loire',
  appellation: 'Vouvray',
  vintage: 2019,
  format: 'bottle',
  abv: 13,
  quantity: 4,
  window: { from: 2023, peakFrom: 2027, peakTo: 2035, to: 2040 },
  price: { paid: 34, paidOn: '2021-06-20', quote: 41, quotedOn: '2026-11-02', source: 'Example Price Index' },
  rating: { mine: 4, community: 4.2, reviews: 410 },
  characteristics: { abv: 13 },
  taste: [{ axis: 'acidity', bottle: 80 }, { axis: 'sweetness', bottle: 8 }],
  aromas: ['quince', 'honey', 'chalk'],
} satisfies Bottle;

export const rougeardLeBourg = {
  id: 'rougeard-le-bourg-2014',
  name: 'Le Bourg',
  producer: 'Clos Rougeard',
  family: 'wine',
  type: 'red-wine',
  region: 'Loire',
  appellation: 'Saumur-Champigny',
  vintage: 2014,
  format: 'bottle',
  abv: 13,
  quantity: 1,
  window: { from: 2020, peakFrom: 2022, peakTo: 2025, to: 2028 },
  price: { paid: 190, paidOn: '2017-10-05', quote: 420, quotedOn: '2026-11-02', source: 'Example Price Index' },
  rating: { community: 4.6, reviews: 180 },
  characteristics: { abv: 13 },
  taste: [{ axis: 'body', bottle: 70 }, { axis: 'tannin', bottle: 66 }],
  aromas: ['raspberry', 'graphite'],
} satisfies Bottle;

export const lagavulin16 = {
  id: 'lagavulin-16',
  name: 'Lagavulin 16 years',
  producer: 'Lagavulin',
  family: 'whisky',
  type: 'single-malt',
  region: 'Islay',
  format: 'bottle',
  abv: 43,
  quantity: 1,
  price: { paid: 79, paidOn: '2025-02-11', quote: 85, quotedOn: '2026-11-02', source: 'Example Auction Index' },
  rating: { mine: 4.5, community: 4.5, reviews: 5120 },
  characteristics: { abv: 43, peat: 35 },
  taste: [
    { axis: 'peat', bottle: 90, mine: 70 },
    { axis: 'smoke', bottle: 85, mine: 65 },
    { axis: 'sweetness', bottle: 30, mine: 40 },
    { axis: 'wood', bottle: 60, mine: 55 },
  ],
  aromas: ['peat smoke', 'iodine', 'dried fruit'],
} satisfies Bottle;

export const jmBlanc = {
  id: 'jm-blanc-50',
  name: 'Rhum Blanc 50°',
  producer: 'J.M',
  family: 'rum',
  type: 'agricole-rum',
  region: 'Martinique',
  appellation: 'Martinique',
  format: 'bottle',
  abv: 50,
  quantity: 1,
  price: { paid: 32, paidOn: '2025-07-30' },
  characteristics: { abv: 50 },
  taste: [],
  aromas: ['sugar cane', 'pepper'],
} satisfies Bottle;

export const laubadeXo = {
  id: 'laubade-xo',
  name: 'XO',
  producer: 'Château de Laubade',
  family: 'cognac-armagnac',
  type: 'armagnac',
  region: 'Gascony',
  appellation: 'Bas-Armagnac',
  format: 'bottle',
  abv: 40,
  quantity: 1,
  price: { paid: 95, paidOn: '2023-12-18' },
  characteristics: { abv: 40, age: 10 },
  taste: [{ axis: 'wood', bottle: 70 }],
  aromas: ['prune', 'vanilla'],
} satisfies Bottle;

export const monkey47 = {
  id: 'monkey-47',
  name: 'Monkey 47',
  producer: 'Black Forest Distillers',
  family: 'clear-spirits',
  type: 'gin',
  region: 'Black Forest',
  format: 'demi',
  abv: 47,
  quantity: 1,
  price: { paid: 39, paidOn: '2024-05-04' },
  characteristics: { abv: 47 },
  taste: [],
  aromas: ['juniper', 'lingonberry'],
} satisfies Bottle;

export const tarasBoulba = {
  id: 'taras-boulba',
  name: 'Taras Boulba',
  producer: 'Brasserie de la Senne',
  family: 'beer',
  type: 'blonde-beer',
  region: 'Brussels',
  format: 'demi',
  abv: 4.5,
  quantity: 4,
  price: { paid: 3.2, paidOn: '2026-10-08' },
  characteristics: { abv: 4.5, ibu: 35, ebc: 9 },
  taste: [{ axis: 'bitterness', bottle: 65 }],
  aromas: ['hops', 'citrus'],
} satisfies Bottle;

export const tempierRose = {
  id: 'tempier-rose-2023',
  name: 'Bandol rosé',
  producer: 'Domaine Tempier',
  family: 'rose',
  type: 'rose-wine',
  region: 'Provence',
  appellation: 'Bandol',
  vintage: 2023,
  format: 'bottle',
  abv: 13.5,
  quantity: 3,
  window: { from: 2024, peakFrom: 2025, peakTo: 2027, to: 2029 },
  price: { paid: 32, paidOn: '2024-06-15', quote: 29, previousQuote: 32, quotedOn: '2026-11-02', source: 'Example Price Index' },
  rating: { community: 4.1, reviews: 300 },
  characteristics: { abv: 13.5 },
  taste: [{ axis: 'acidity', bottle: 62 }],
  aromas: ['peach', 'garrigue'],
} satisfies Bottle;

export const bottles: Bottle[] = [
  pontetCanet, jacquesson746, huetLeMont, rougeardLeBourg, lagavulin16, jmBlanc, laubadeXo, monkey47, tarasBoulba,
  tempierRose,
];

export const cellars = [
  { id: 'paris', name: 'Paris', places: ['Vaulted room', 'Pantry'], bottles: 86, value: 9240 },
  { id: 'south', name: 'South', places: ['Mas'], bottles: 31, value: 3410 },
] satisfies Cellar[];

export const oldFashioned = { name: 'Old Fashioned', missing: [], strength: 32 } satisfies Cocktail;

export const cocktails = [
  oldFashioned,
  { name: 'Gin Tonic', missing: [], strength: 10 },
  { name: 'Kir Royal', missing: [], strength: 12 },
  { name: 'Mai Tai', missing: ['Orgeat syrup'], strength: 24 },
] satisfies Cocktail[];

/** What a scan read on a label: each field with how sure the reading is, from 0 to 1 */

export interface LabelScan {
  bottleId: string;
  fields: Array<{ id: 'producer' | 'vintage' | 'appellation' | 'format'; value?: string; confidence: number }>;
}

export const pontetCanetScan = {
  bottleId: pontetCanet.id,
  fields: [
    { id: 'producer', value: pontetCanet.producer, confidence: 0.98 },
    { id: 'vintage', value: String(pontetCanet.vintage), confidence: 0.96 },
    { id: 'appellation', value: pontetCanet.appellation, confidence: 0.97 },
    { id: 'format', value: '75 cl', confidence: 0.94 },
  ],
} satisfies LabelScan;

/** Its vintage read with a low confidence: to verify */
export const huetLeMontScan = {
  bottleId: huetLeMont.id,
  fields: [
    { id: 'producer', value: huetLeMont.producer, confidence: 0.97 },
    { id: 'vintage', value: String(huetLeMont.vintage), confidence: 0.72 },
    { id: 'appellation', value: huetLeMont.appellation, confidence: 0.95 },
    { id: 'format', value: '75 cl', confidence: 0.93 },
  ],
} satisfies LabelScan;

/** Its vintage hidden under a fold of the label: unread, left empty */
export const huetLeMontBlurredScan = {
  bottleId: huetLeMont.id,
  fields: [
    { id: 'producer', value: huetLeMont.producer, confidence: 0.95 },
    { id: 'vintage', confidence: 0.3 },
    { id: 'appellation', value: huetLeMont.appellation, confidence: 0.92 },
    { id: 'format', value: '75 cl', confidence: 0.91 },
  ],
} satisfies LabelScan;

interface Serving {
  /** In °C */
  temperature: { min: number; max: number };
  glass: DrinkType;
  /** How long it breathes in a decanter, none without it */
  decantMinutes?: number;
}

interface Photo {
  src: string;
  alt: string;
}

interface Alert {
  kind: AlertKind;
  /** The id of the bottle it is about */
  bottle: string;
  unread: boolean;
}

export const pontetCanetServing = {
  temperature: { min: 16, max: 18 },
  glass: 'red-wine',
  decantMinutes: 60,
} satisfies Serving;

export const jacquesson746Serving = { temperature: { min: 8, max: 10 }, glass: 'champagne' } satisfies Serving;

/** One quote a year since the purchase, in euros */
export const pontetCanetQuotes = [
  { at: '2019', value: 118 }, { at: '2020', value: 126 }, { at: '2021', value: 139 }, { at: '2022', value: 158 },
  { at: '2023', value: 171 }, { at: '2024', value: 186 }, { at: '2025', value: 201 }, { at: '2026', value: 214 },
] satisfies TrendPoint[];

export const laubadeXoQuotes = [
  { at: '2023', value: 95 }, { at: '2024', value: 93 }, { at: '2025', value: 90 }, { at: '2026', value: 89 },
] satisfies TrendPoint[];

// Drawn in place, since the stories fetch nothing from the network
function photo(sky: string, ground: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${sky}"/>`
    + `<circle cx="84" cy="34" r="14" fill="#f4e4c1"/><rect y="78" width="120" height="42" fill="${ground}"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const dinnerPhotos = [
  { src: photo('#6b2737', '#3b1d1a'), alt: 'The table set for six, two bottles open' },
  { src: photo('#8a5a2b', '#4a2f1b'), alt: 'Camille pouring the Pontet-Canet' },
  { src: photo('#2f4858', '#1d2b35'), alt: 'The label of the Cuvée 746' },
  { src: photo('#7d6b3d', '#3f3520'), alt: 'Hugo and Marc at the end of the dinner' },
] satisfies Photo[];

export const alerts = [
  { kind: 'drinkSoon', bottle: 'rougeard-le-bourg-2014', unread: true },
  { kind: 'windowEnd', bottle: 'tempier-rose-2023', unread: false },
  { kind: 'priceUp', bottle: 'pontet-canet-2016', unread: true },
  { kind: 'lastBottle', bottle: 'lagavulin-16', unread: false },
] satisfies Alert[];

interface RecipeStep {
  text: string;
  /** Written as the app says it, such as 30 s */
  duration?: string;
}

interface Dish {
  id: string;
  name: string;
  food: FoodGroup;
  strength: PairingStrength;
}

/** The group of each aroma the bottles of the fixture name, whose pictogram it takes */
export const aromaGroupOf: Record<string, AromaGroup> = {
  'blackcurrant': 'black-fruit',
  'cedar': 'woody',
  'graphite': 'mineral',
  'tobacco': 'tobacco-leather',
  'violet': 'floral',
  'peat smoke': 'smoky',
  'iodine': 'iodine',
  'dried fruit': 'dried-fruit',
  'juniper': 'herbaceous',
  'lingonberry': 'red-fruit',
  'brioche': 'yeast',
  'lemon': 'citrus',
  'almond': 'dried-fruit',
  'quince': 'white-fruit',
  'honey': 'caramel-honey',
  'chalk': 'mineral',
  'raspberry': 'red-fruit',
  'sugar cane': 'herbaceous',
  'pepper': 'pepper',
  'prune': 'dried-fruit',
  'vanilla': 'vanilla',
  'hops': 'hops',
  'citrus': 'citrus',
  'peach': 'white-fruit',
  'garrigue': 'herbaceous',
};

export const oldFashionedSteps: RecipeStep[] = [
  { text: 'Pour the sugar and the bitters into the glass.', duration: '10 s' },
  { text: 'Add a dash of water and stir until the sugar dissolves.', duration: '30 s' },
  { text: 'Add the bourbon and one large ice cube.', duration: '15 s' },
  { text: 'Stir, then twist an orange zest over the glass.' },
];

/** The dishes that go with the reference bottle, in no order */
export const pontetCanetDishes: Dish[] = [
  { id: 'cheese', name: 'Aged Comté', food: 'cheese', strength: 'strong' },
  { id: 'lamb', name: 'Roast lamb', food: 'red-meat', strength: 'clear' },
  { id: 'mushrooms', name: 'Mushroom risotto', food: 'vegetarian', strength: 'subtle' },
];

/** The bottles of the cellar that go with roast lamb */
export const lambBottles: Array<{ bottle: Bottle; strength: PairingStrength }> = [
  { bottle: lagavulin16, strength: 'subtle' },
  { bottle: pontetCanet, strength: 'clear' },
];

/** The cocktails the gin of the fixture makes possible */
export const ginCocktails: Array<Pick<Cocktail, 'name'>> = [
  { name: 'Negroni' }, { name: 'Gin Tonic' }, { name: 'Martini' }, { name: 'Gimlet' },
];

export const ginBottle = monkey47;

/** The countries the bottles of a fuller cellar come from, with how many */
export const cellarCountries: RegionMapCountry[] = [
  { id: '250', label: 'France', count: 56 },
  { id: '380', label: 'Italy', count: 8 },
  { id: '724', label: 'Spain', count: 4 },
  { id: '620', label: 'Portugal', count: 3 },
];

/** The appellations of those bottles, where they sit on the map */
export const cellarPlaces: RegionMapMarker[] = [
  { id: 'pauillac', label: 'Pauillac', family: 'wine', count: 3, longitude: -0.75, latitude: 45.2 },
  { id: 'margaux', label: 'Margaux', family: 'wine', count: 2, longitude: -0.67, latitude: 45.04 },
  { id: 'saint-emilion', label: 'Saint-Émilion', family: 'wine', count: 9, longitude: -0.16, latitude: 44.89 },
  { id: 'meursault', label: 'Meursault', family: 'wine', count: 12, longitude: 4.77, latitude: 46.98 },
  { id: 'champagne', label: 'Champagne', family: 'sparkling', count: 9, longitude: 4.02, latitude: 49.04 },
  { id: 'chateauneuf', label: 'Châteauneuf-du-Pape', family: 'wine', count: 9, longitude: 4.83, latitude: 44.06 },
  { id: 'bandol', label: 'Bandol', family: 'rose', count: 6, longitude: 5.75, latitude: 43.14 },
  { id: 'vouvray', label: 'Vouvray', family: 'wine', count: 5, longitude: 0.8, latitude: 47.41 },
  { id: 'bas-armagnac', label: 'Bas-Armagnac', family: 'cognac-armagnac', count: 1, longitude: -0.1, latitude: 43.9 },
  { id: 'barolo', label: 'Barolo', family: 'wine', count: 5, longitude: 7.93, latitude: 44.61 },
  { id: 'prosecco', label: 'Prosecco', family: 'sparkling', count: 3, longitude: 12.24, latitude: 45.86 },
  { id: 'rioja', label: 'Rioja', family: 'wine', count: 4, longitude: -2.45, latitude: 42.47 },
  { id: 'porto', label: 'Porto', family: 'wine', count: 3, longitude: -7.79, latitude: 41.16 },
];
