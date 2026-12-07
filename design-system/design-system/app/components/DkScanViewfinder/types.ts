// Apart from the .vue, which the type-aware lint of a story cannot read
import type { ScanMode } from '../../config/scan.ts';

export interface DkScanViewfinderProps {
  /** The name of each mode, such as Label, Wine list and Barcode */
  modeLabels: Record<ScanMode, string>;
  /** The name of the round button that takes the photo, such as Take a photo */
  captureLabel: string;
  /** The way to add a bottle without the camera, always offered, such as Add without the camera */
  withoutCameraLabel: string;
  /** The name of the torch switch: without it, the device has no torch and the switch hides */
  torchLabel?: string;
  /** A label is in the frame: the frame lights up */
  detected?: boolean;
}
