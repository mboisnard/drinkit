// Apart from the .vue, which the type-aware lint of a story cannot read
import type { TrendPoint } from '../../config/gauges.ts';

export interface DkValueTrendProps {
  /** The readings of the quote, oldest first, all of the kind `basis` names: under three, no line is drawn */
  series: TrendPoint[];
  /** What one bottle cost: a dashed line across the quote for reference, which never says up or down */
  paid?: number;
  /** The trend in a sentence, such as Up 81 % since 2019: shown above the line, and its text alternative */
  summary: string;
  /** The kind of reading the series holds, such as Average asking price, taxes included: absent without a quote */
  basis?: string;
  /** The change as a figure, such as +81 %, written beside its arrow */
  deltaText?: string;
  /** md: the summary above a line across its width; sm: a short line in a list row, the summary for a screen reader */
  size?: 'sm' | 'md';
}
