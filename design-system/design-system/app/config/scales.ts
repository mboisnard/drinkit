interface Scale {
  /** A symbol, never a word: the layer holds no text */
  unit?: string;
  max?: number;
  /** From the lowest, each from its threshold to the next */
  steps: ReadonlyArray<{ key: string; from: number }>;
  /** False while no source confirms the thresholds, which then come from the design and show only as an indication */
  verified: boolean;
}

/** The scales a Dk component places a value on, such as the dosage of a sparkling wine */
export const scales = {
  // No steps: how strong a drink is depends on its family, such as a port at 20 %, not on a threshold
  abv: { unit: '%', max: 65, steps: [], verified: true },
  dosage: {
    unit: 'g/L',
    steps: [
      { key: 'brutNature', from: 0 }, { key: 'extraBrut', from: 3 }, { key: 'brut', from: 6 }, { key: 'extraDry', from: 12 },
      { key: 'dry', from: 17 }, { key: 'demiSec', from: 32 }, { key: 'sweet', from: 50 },
    ],
    verified: false,
  },
  ibu: {
    unit: 'IBU',
    steps: [{ key: 'light', from: 0 }, { key: 'medium', from: 20 }, { key: 'bitter', from: 40 }, { key: 'veryBitter', from: 60 }],
    verified: false,
  },
  ebc: {
    unit: 'EBC',
    steps: [
      { key: 'straw', from: 4 }, { key: 'blond', from: 8 }, { key: 'amber', from: 20 }, { key: 'brown', from: 60 },
      { key: 'black', from: 100 },
    ],
    verified: false,
  },
  peat: {
    unit: 'ppm',
    steps: [
      { key: 'none', from: 0 }, { key: 'light', from: 1 }, { key: 'medium', from: 10 }, { key: 'peated', from: 30 },
      { key: 'heavilyPeated', from: 50 },
    ],
    verified: false,
  },
  age: {
    steps: [{ key: 'vs', from: 2 }, { key: 'vsop', from: 4 }, { key: 'xo', from: 10 }, { key: 'xxo', from: 14 }],
    verified: false,
  },
  drinkStrength: {
    unit: '%',
    steps: [{ key: 'light', from: 0 }, { key: 'medium', from: 15 }, { key: 'strong', from: 25 }],
    verified: false,
  },
} as const satisfies Record<string, Scale>;
export type ScaleKind = keyof typeof scales;

/** A step of a scale, named by its kind and its key, such as `dosage.brut` */
export type ScaleStep = { [Kind in ScaleKind]: `${Kind}.${typeof scales[Kind]['steps'][number]['key']}` }[ScaleKind];

// A scale without steps, such as the ABV, is drawn in tenths of its max
const TENTHS = 10;

/** The segments a gauge of this scale draws: one per step */
export function segmentsOf(kind: ScaleKind): number {
  return scales[kind].steps.length || TENTHS;
}

/** The segment a value falls in, from 0: a value under the first threshold sits on the first step */
export function segmentOf(kind: ScaleKind, value: number): number {
  const { steps, max = 0 } = scales[kind] as Scale;

  if (!steps.length) {
    return Math.min(TENTHS - 1, Math.max(0, Math.ceil((value / max) * TENTHS) - 1));
  }

  return Math.max(0, steps.findLastIndex((step) => value >= step.from));
}
