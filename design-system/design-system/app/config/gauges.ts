/** The serving temperatures a gauge spans, in °C: from an ice-cold white to a red at room temperature */
export const servingTemperatures = { min: 4, max: 20, unit: '°C' } as const;

/** Under three readings, a trend draws no line: two points say no direction */
export const TREND_MIN_POINTS = 3;

/** The arrow and color of a value that went up, down or stayed: a loss is never said by its color alone */
export const trendStyles = {
  up: { icon: 'i-lucide-trending-up', class: 'text-(--dk-gain)' },
  down: { icon: 'i-lucide-trending-down', class: 'text-(--dk-loss)' },
  flat: { icon: 'i-lucide-arrow-right', class: 'text-muted' },
} as const;

export interface TrendPoint {
  /** The date of the reading, as the source gives it */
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

/** Whether a value went up or down: from the price paid, or from the first reading without it */
export function trendOf(series: TrendPoint[], paid?: number): 'up' | 'down' {
  const first = paid ?? series[0]?.value ?? 0;
  const last = series.at(-1)?.value ?? first;

  return last >= first ? 'up' : 'down';
}

/** The points of a trend line in a box of 100 by 32, the lowest value at the bottom, the price paid included */
export function trendLineOf(series: TrendPoint[], paid?: number): { points: string; paidY?: number } {
  const values = [...series.map((point) => point.value), ...(paid === undefined ? [] : [paid])];
  const min = Math.min(...values);
  const max = Math.max(...values);

  function yOf(value: number): number {
    return 32 - (shareOf(value, min, max) * 32) / 100;
  }
  function xOf(index: number): number {
    return series.length > 1 ? (index / (series.length - 1)) * 100 : 50;
  }

  return {
    points: series.map((point, index) => `${String(xOf(index))},${String(yOf(point.value))}`).join(' '),
    paidY: paid === undefined ? undefined : yOf(paid),
  };
}
