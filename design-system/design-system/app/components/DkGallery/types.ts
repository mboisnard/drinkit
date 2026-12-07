// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily, DrinkType } from '../../config/vocabulary.ts';

export interface GalleryPhoto {
  src: string;
  /** What the photo shows, which names its button too */
  alt: string;
}

export interface DkGalleryProps {
  /** The photos, oldest first */
  items: GalleryPhoto[];
  /** The family of the drink, whose glyph stands in for a missing photo */
  family: DrinkFamily;
  /** Its type, whose mark the glyph takes */
  type?: DrinkType;
  /** grid: rows of three; strip: one row that scrolls; single: the first photo alone */
  layout?: 'grid' | 'strip' | 'single';
  /** The name of the gallery, such as Photos of the dinner: the name of its list and the title of a photo opened */
  label: string;
}
