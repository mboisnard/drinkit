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

/** The places of a group laid on a circle around it, the gap apart, for a group that zooming cannot split */
export function spreadOf<T extends Placed>(cluster: Cluster<T>, gap: number): Array<Cluster<T>> {
  const { members } = cluster;
  if (members.length < 2) {
    return [cluster];
  }

  const radius = gap / (2 * Math.sin(Math.PI / members.length));
  return members.map((member, index) => {
    const angle = 2 * Math.PI * index / members.length;
    return {
      x: cluster.x + radius * Math.cos(angle),
      y: cluster.y + radius * Math.sin(angle),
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
