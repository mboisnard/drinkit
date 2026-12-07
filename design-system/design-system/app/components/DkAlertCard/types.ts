// Apart from the .vue, which the type-aware lint of a story cannot read
import type { AlertKind } from '../../config/vocabulary.ts';

export interface DkAlertCardProps {
  /** What the alert is about, which gives its icon and its color */
  kind: AlertKind;
  /** What happened, such as Le Bourg 2014 is to drink soon */
  label: string;
  /** A line of detail, such as Its window ends in 2028 */
  description?: string;
  /** The word that marks an alert not read yet, such as New: absent once it is read */
  unreadLabel?: string;
}
