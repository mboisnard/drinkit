// Apart from the .vue, which the type-aware lint of a story cannot read
import type { DrinkFamily } from '../../config/vocabulary.ts';

export interface RegionMapCountry {
  /** Its ISO 3166-1 numeric code, such as 250 for France, as the countries of the map name it */
  id: string;
  /** Its name, such as France */
  label: string;
  /** The bottles that come from it, which deepen its tint */
  count: number;
}

export interface RegionMapMarker {
  id: string;
  /** What it stands for, such as Pauillac */
  label: string;
  family: DrinkFamily;
  count: number;
  longitude: number;
  latitude: number;
}

export interface DkRegionMapProps {
  /** The countries with bottles: a country left out stays plain */
  countries: RegionMapCountry[];
  /** The places of the bottles, such as their appellations, grouped into one pin where they crowd */
  markers?: RegionMapMarker[];
  /** The name of the map, such as Where the cellar comes from */
  label: string;
  /** The word of the button that shows every pin again, what shows when the countries do not load, the name of the
   * list under the map, and how a count reads, such as 3 bottles */
  labels: {
    recenter: string;
    unavailable: string;
    list: string;
    count: (count: number) => string;
  };
}
