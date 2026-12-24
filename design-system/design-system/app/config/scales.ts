type Scale = {
  /** A symbol, never a word: the layer holds no text */
  unit?: string;
  max?: number;
  /** False while no source confirms the thresholds or the order of the mentions: they then show as an indication */
  verified: boolean;
} & (
  /** Measured: from the lowest, each from its threshold to the next */
  | { labeled?: false; steps: ReadonlyArray<{ key: string; from: number }> }
  /** Labeled: the mentions in order, picked by what the label declares and never by a figure */
  | { labeled: true; steps: ReadonlyArray<{ key: string }> }
);

/** The scales a Dk component places a value on, such as the dosage of a sparkling wine */
export const scales = {
  // No steps: how strong a drink is depends on its family, such as a port at 20 %, not on a threshold
  abv: { unit: '%', max: 65, steps: [], verified: true },
  // Legal ranges overlap: Regulation (EU) 2019/33, Annex III, Part B
  dosage: {
    unit: 'g/L',
    labeled: true,
    steps: [
      { key: 'brutNature' }, { key: 'extraBrut' }, { key: 'brut' }, { key: 'extraDry' }, { key: 'dry' }, { key: 'demiSec' },
      { key: 'sweet' },
    ],
    verified: true,
  },
  ibu: {
    unit: 'IBU',
    steps: [{ key: 'light', from: 0 }, { key: 'medium', from: 20 }, { key: 'bitter', from: 40 }, { key: 'veryBitter', from: 60 }],
    verified: false,
  },
  // BJCP color reference in SRM, times 1.97: yellow from 3, amber from 6, brown from 19, black from 30
  ebc: {
    unit: 'EBC',
    steps: [
      { key: 'straw', from: 4 }, { key: 'blond', from: 6 }, { key: 'amber', from: 12 }, { key: 'brown', from: 37 },
      { key: 'black', from: 59 },
    ],
    verified: true,
  },
  // The phenols of the malted barley, as distillers give them, not of the whisky in the glass
  peat: {
    unit: 'ppm',
    steps: [
      { key: 'none', from: 0 }, { key: 'light', from: 1 }, { key: 'medium', from: 10 }, { key: 'peated', from: 30 },
      { key: 'heavilyPeated', from: 50 },
    ],
    verified: false,
  },
  // A synonym takes its rank, such as "Hors d'âge" for XO. "Vieux" has none: its age differs between appellations
  age: {
    labeled: true,
    steps: [{ key: 'vs' }, { key: 'vsop' }, { key: 'napoleon' }, { key: 'xo' }, { key: 'xxo' }],
    verified: true,
  },
} as const satisfies Record<string, Scale>;
export type ScaleKind = keyof typeof scales;

/** A step of a scale, named by its kind and its key, such as `dosage.brut` */
export type ScaleStep = { [Kind in ScaleKind]: `${Kind}.${typeof scales[Kind]['steps'][number]['key']}` }[ScaleKind];

/** A mention of a labeled scale, as its label declares it */
export type LabeledStep = typeof scales['dosage' | 'age']['steps'][number]['key'];

// A scale without steps, such as the ABV, is drawn in tenths of its max
const TENTHS = 10;

/** The segments a gauge of this scale draws: one per step */
export function segmentsOf(kind: ScaleKind): number {
  return scales[kind].steps.length || TENTHS;
}

/** The segment to fill up to, from 0, or -1 for none: a measure under the first threshold sits on the first step */
export function segmentOf(kind: ScaleKind, value: number | undefined, step?: LabeledStep): number {
  const scale = scales[kind] as Scale;

  if (scale.labeled) {
    return scale.steps.findIndex(({ key }) => key === step);
  }

  if (value === undefined) {
    return -1;
  }

  if (!scale.steps.length) {
    return Math.min(TENTHS - 1, Math.max(0, Math.ceil((value / (scale.max ?? 0)) * TENTHS) - 1));
  }

  return Math.max(0, scale.steps.findLastIndex(({ from }) => value >= from));
}
