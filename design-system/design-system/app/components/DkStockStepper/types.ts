// Apart from the .vue, which the type-aware lint of a story cannot read

export interface DkStockStepperProps {
  /** Where the remove button turns off: 0 by default */
  min?: number;
  /** Where the add button turns off: 99 by default */
  max?: number;
  /** What the quantity counts, such as Bottles of this wine: the name of the field */
  label: string;
  /** The quantity as the app says it, such as 3 bottles: read out at each change */
  valueText: string;
  /** The name of the button that removes a bottle, such as Remove a bottle */
  removeLabel: string;
  /** The name of the button that adds a bottle, such as Add a bottle */
  addLabel: string;
  /** What a removal did, such as 1 bottle removed, shown with the undo button until the next change */
  removedText: string;
  /** The words of the button that puts the bottle back, such as Undo */
  undoLabel: string;
}
