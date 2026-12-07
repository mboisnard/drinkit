// Apart from the .vue, which the type-aware lint of a story cannot read
import type { TrendPoint } from '../../config/gauges.ts';

export interface DkValueTrendProps {
  /** The readings of the quote, oldest first: under three, no line is drawn */
  series: TrendPoint[];
  /** What one bottle cost: a dashed line under the quote, and where the trend starts from */
  paid?: number;
  /** The trend in a sentence, such as Up 81 % since purchase: shown above the line, and its text alternative */
  summary: string;
  /** The change as a figure, such as +81 %, written beside its arrow */
  deltaText?: string;
  /** md: the summary above a line across its width; sm: a short line in a list row, the summary for a screen reader */
  size?: 'sm' | 'md';
}
