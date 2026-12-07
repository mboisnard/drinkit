// Apart from the .vue, which the type-aware lint of a story cannot read

export interface ScanField {
  /** Its key, such as vintage */
  id: string;
  /** Its name, such as Vintage */
  label: string;
  /** What the device read, absent when it read nothing */
  value?: string;
  /** How sure the reading is, from 0 to 1: `certaintyOf` of `config/scan` tells read, to verify and unread apart */
  confidence: number;
}

export interface DkScanResultProps {
  /** The fields read on the label */
  fields: ScanField[];
  /** reading: a skeleton; ready: the fields to check; error: nothing could be read */
  status?: 'reading' | 'ready' | 'error';
  /** What the device read, such as Domaine Huet, Le Mont Sec */
  label: string;
  /** Announced as it changes, such as Reading the label…, Result ready, 1 field to verify, or the failure */
  summary: string;
  /** The words beside a field read for sure, such as Read */
  readLabel: string;
  /** The words of the AI mention on a field to verify, such as To verify */
  toVerifyLabel: string;
  /** The button that keeps the value of a field to verify, such as It is right */
  confirmLabel: string;
  /** The button that adds the bottle once every field is read, checked or typed in, such as Add to my cellar */
  submitLabel: string;
}
