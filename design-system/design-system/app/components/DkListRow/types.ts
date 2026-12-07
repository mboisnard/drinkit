// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkListRowProps {
  /** Where the row leads: the whole row but its action is one link, and without it the row is plain */
  to?: string;
  /** A skeleton of the same height while the row loads */
  loading?: boolean;
}
