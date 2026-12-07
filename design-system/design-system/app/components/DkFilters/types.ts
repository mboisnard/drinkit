// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkFiltersFacet {
  /** Its key, which names its slot `facet-<id>` and its entry in the selection */
  id: string;
  /** Its name, such as Family */
  label: string;
  /** Its values, each with how many results it keeps */
  options: Array<{ value: string; label: string; count?: number }>;
}

export interface DkFiltersProps {
  /** The facets to filter by, each a section of checkboxes unless its slot replaces it */
  facets: DkFiltersFacet[];
  /** sheet: a drawer behind a button, on a phone; panel: a column beside the list, on a desktop */
  layout?: 'sheet' | 'panel';
  /** Its title, and the name of the button that opens the sheet, such as Filters */
  label: string;
  /** The button that closes the sheet, with what the selection keeps, such as See 9 bottles: announced as it changes */
  applyLabel: string;
  /** The button that clears every filter, such as Clear all */
  resetLabel: string;
  /** Its facets as skeletons, while they load */
  loading?: boolean;
}
