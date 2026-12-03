import { type Element, Window } from 'happy-dom';

const GRID = '0 0 24 24';
const STROKE_WIDTH = 2;
// The attributes of a Lucide icon, which every shape inherits unless it says otherwise
const LUCIDE_ROOT = {
  'fill': 'none', 'stroke': 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
};
const SHAPES = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect']);
const PRECISION = 0.01;

function scaleOf(element: Element): number {
  const scale = /scale\((?<factor>[\d.]+)\)/.exec(element.getAttribute('transform') ?? '')?.groups?.factor;
  return scale ? Number(scale) : 1;
}

/** Lists what keeps an icon off the Lucide grid: a 24 px view box and strokes of 2 px once scaled */
export function iconProblems(svg: string): string[] {
  const root = new new Window().DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const problems: string[] = [];

  const viewBox = root.getAttribute('viewBox');
  if (viewBox !== GRID) {
    problems.push(`its viewBox is ${viewBox ?? 'missing'}, not ${GRID}`);
  }
  for (const [attribute, value] of Object.entries(LUCIDE_ROOT)) {
    if (root.getAttribute(attribute) !== value) {
      problems.push(`its ${attribute} is not ${value}`);
    }
  }

  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (element.hasAttribute('style')) {
      problems.push(`a ${element.tagName} has a style attribute, which the CSP refuses`);
    }
    if (!SHAPES.has(element.tagName) || element.closest('mask')) {
      continue;
    }

    let width = Number(element.closest('[stroke-width]')?.getAttribute('stroke-width'));
    for (let node: Element | null = element; node; node = node.parentElement) {
      width *= scaleOf(node);
    }
    const stroke = element.closest('[stroke]')?.getAttribute('stroke');
    if (stroke !== 'none' && Math.abs(width - STROKE_WIDTH) > PRECISION) {
      problems.push(`a ${element.tagName} draws a ${String(Number(width.toFixed(2)))} px stroke, not ${String(STROKE_WIDTH)}`);
    }
  }
  return problems;
}
