// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkRatingProps {
  /** Whose rating it is, such as My rating or Community */
  label: string;
  /** The rating as the app says it, such as 4.5 / 5, or N/A without a value */
  valueText: string;
  /** display: stars to read; input: five stars to pick the user's own rating, through `v-model:value` */
  mode?: 'display' | 'input';
  /** md: the label above the stars; sm: the stars before the value, in a list, the label for a screen reader only */
  size?: 'sm' | 'md';
  /** In input, the name of each star from 1 to 5, such as 1 star: needed there */
  starLabels?: string[];
}
