/** How sure a reading of a label is: read, to verify by the user, or unread, left empty rather than guessed */
type ScanCertainty = 'read' | 'toVerify' | 'unread';

/** The certainty of a field read with this confidence, from 0 to 1 */
export function certaintyOf(confidence: number): ScanCertainty {
  if (confidence >= 0.9) {
    return 'read';
  }

  return confidence >= 0.6 ? 'toVerify' : 'unread';
}

/** What a scan reads: a label, a wine list or a barcode, each in its frame */
export const scanModes = {
  label: { icon: 'i-lucide-tag' },
  menu: { icon: 'i-lucide-book-open' },
  barcode: { icon: 'i-lucide-scan-barcode' },
} as const;
export type ScanMode = keyof typeof scanModes;
