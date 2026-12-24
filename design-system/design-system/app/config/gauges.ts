import type { DrinkFamily } from './vocabulary.ts';

interface Bounds {
  min: number;
  max: number;
}

export const SERVING_UNIT = '°C';

/** The serving temperatures a gauge spans, in °C: from an ice-cold white to a red at room temperature */
const servingBounds: Bounds = { min: 4, max: 20 };

/** The families served warmer or colder than that: freezer pours, frozen and hot cocktails, sake up to tobikiri-kan */
const servingBoundsByFamily: Partial<Record<DrinkFamily, Bounds>> = {
  'asian': { min: 4, max: 55 },
  'clear-spirits': { min: -18, max: 20 },
  'cocktail': { min: -6, max: 70 },
  'liqueur-bitter': { min: -18, max: 20 },
};

/** The bounds of the serving gauge of a family, stretched to the range it shows: a range is never clamped */
export function gaugeBoundsOf(family: DrinkFamily, range?: Bounds): Bounds {
  const { min, max } = servingBoundsByFamily[family] ?? servingBounds;

  return { min: Math.min(min, range?.min ?? min), max: Math.max(max, range?.max ?? max) };
}

/** Under three readings, a trend draws no line: two points say no direction */
export const TREND_MIN_POINTS = 3;

/** The arrow and color of a value that went up, down or stayed: a loss is never said by its color alone */
export const trendStyles = {
  up: { icon: 'i-lucide-trending-up', class: 'text-(--dk-gain)' },
  down: { icon: 'i-lucide-trending-down', class: 'text-(--dk-loss)' },
  flat: { icon: 'i-lucide-arrow-right', class: 'text-muted' },
} as const;

export interface TrendPoint {
  /** The date of the reading in ISO 8601, as `Date.parse` reads it: `2026`, `2026-11` or `2026-11-02` */
  at: string;
  value: number;
}

/** Where a value sits between two bounds, in % of the way, kept inside them */
export function shareOf(value: number, min: number, max: number): number {
  if (max === min) {
    return 50;
  }

  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
}

/** Which way a value went, from its first reading to its last: both of one kind, never from the price paid */
export function trendOf(series: Array<Pick<TrendPoint, 'value'>>): keyof typeof trendStyles {
  const first = series[0]?.value ?? 0;
  const last = series.at(-1)?.value ?? first;

  if (last === first) {
    return 'flat';
  }

  return last > first ? 'up' : 'down';
}

/** The points of a trend line in a box of 100 by 32: each reading at its date, oldest first, the lowest value at the
 * bottom, the price paid included */
export function trendLineOf(series: TrendPoint[], paid?: number): { points: string; paidY?: number } {
  const values = [...series.map((point) => point.value), ...(paid === undefined ? [] : [paid])];
  const min = Math.min(...values);
  const max = Math.max(...values);

  function yOf(value: number): number {
    return 32 - (shareOf(value, min, max) * 32) / 100;
  }

  const from = Date.parse(series[0]?.at ?? '');
  const to = Date.parse(series.at(-1)?.at ?? '');

  function xOf(at: string): number {
    return shareOf(Date.parse(at), from, to);
  }

  return {
    points: series.map((point) => `${String(xOf(point.at))},${String(yOf(point.value))}`).join(' '),
    paidY: paid === undefined ? undefined : yOf(paid),
  };
}
