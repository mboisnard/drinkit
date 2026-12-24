import { drinkFamilies } from '../../config/vocabulary.ts';
import type { DrinkFamily } from '../../config/vocabulary.ts';

interface Placed {
  x: number;
  y: number;
  count: number;
}

export interface Cluster<T extends Placed> extends Placed {
  members: T[];
}

export interface RingSegment {
  family: DrinkFamily;
  length: number;
  offset: number;
}

/** The places grouped where they sit closer than the radius on the screen, each group at the first of them */
export function clustersOf<T extends Placed>(places: T[], radius: number): Array<Cluster<T>> {
  const clusters: Array<Cluster<T>> = [];
  for (const place of places) {
    const near = clusters.find((cluster) => Math.hypot(cluster.x - place.x, cluster.y - place.y) < radius);
    if (near) {
      near.count += place.count;
      near.members.push(place);
    } else {
      clusters.push({ x: place.x, y: place.y, count: place.count, members: [place] });
    }
  }
  return clusters;
}

/** The distance two pins keep, in the units of the map, for their hit areas not to overlap on screen */
export function pinGapOf(
  { target, drawn, width, viewWidth }: { target: number; drawn: number; width: number; viewWidth: number },
): number {
  return width ? Math.max(drawn, target * viewWidth / width) : drawn;
}

/**
 * The places of a group laid on a circle around it, the gap apart, for a group that zooming cannot split. The circle
 * stays inside the map, its pins closer than the gap when they are too many for it.
 */
export function spreadOf<T extends Placed>(
  cluster: Cluster<T>,
  gap: number,
  view: { width: number; height: number },
): Array<Cluster<T>> {
  const { members } = cluster;
  if (members.length < 2) {
    return [cluster];
  }

  // shortcut: one ring capped by the map, whose pins on a phone fall under the 44 px target past some thirteen places
  // at one spot and under the 24 px of WCAG past some twenty, add rings then
  const margin = gap / 2;
  const fits = Math.min(view.width, view.height) / 2 - margin;
  const radius = Math.min(gap / (2 * Math.sin(Math.PI / members.length)), fits);
  const edge = radius + margin;
  const x = Math.min(Math.max(cluster.x, edge), view.width - edge);
  const y = Math.min(Math.max(cluster.y, edge), view.height - edge);
  return members.map((member, index) => {
    const angle = 2 * Math.PI * index / members.length;
    return {
      x: x + radius * Math.cos(angle),
      y: y + radius * Math.sin(angle),
      count: member.count,
      members: [member],
    };
  });
}

/** The ring of a pin cut into the share of each family, as dashes along its circumference */
export function ringOf(members: Array<{ family: DrinkFamily; count: number }>, circumference: number): RingSegment[] {
  const total = members.reduce((sum, member) => sum + member.count, 0);
  let offset = 0;

  return drinkFamilies.flatMap((family) => {
    const count = members.filter((member) => member.family === family).reduce((sum, member) => sum + member.count, 0);
    if (!count) {
      return [];
    }

    const segment = { family, length: count / total * circumference, offset };
    offset += segment.length;
    return [segment];
  });
}
