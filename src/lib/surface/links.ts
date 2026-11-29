/**
 * The associations between the cards of a surface, drawn as those of a map
 * are (`project/diagram/lines.ts`), and one being drawn from a card.
 */

import { associationDrawn, type DrawnAssociation } from '$lib/project/diagram/lines';
import { associationCurve, edgePoint } from '$lib/project/diagram/layout';
import type { LinkRecord } from '$lib/project/model/types';
import type { CardBox } from './geometry';
import type { Point } from './layout';

/**
 * The links of which both ends are on the surface, drawn between their
 * boxes: a card's, or a stack's column. An end that is not drawn itself, as
 * what lies in a folded stack, is drawn at what it lies in that is
 * (`drawnAs`); a link of which both ends are drawn as one is not drawn.
 */
export function linksDrawn(
  links: LinkRecord[],
  boxes: Map<string, CardBox>,
  drawnAs: (id: string) => string | null = () => null,
): DrawnAssociation[] {
  const out: DrawnAssociation[] = [];
  const boxOf = (id: string) => boxes.get(id) ?? boxes.get(drawnAs(id) ?? '');
  for (const link of links) {
    const a = boxOf(link.from);
    const b = boxOf(link.to);
    if (a && b && a !== b) out.push(associationDrawn(link, a, b));
  }
  return out;
}

/** A link being drawn from a card: to the card the pointer is over, or to the pointer. */
export function linkBeingDrawn(from: CardBox, pointer: Point, over: CardBox | null): string {
  if (over) return associationCurve(from, over).path;
  const start = edgePoint(from, pointer);
  return `M ${start.x} ${start.y} L ${pointer.x} ${pointer.y}`;
}
