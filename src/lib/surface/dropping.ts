/**
 * What a drag on a surface will do, and what the surface shows of it before
 * it is let go (`docs/plans/the-surface-without-frames.md`, *What a drag
 * does*). The pointer itself decides what it is over, not the outline of what
 * is dragged:
 *
 * | Over    | Shown                              | Let go                                          |
 * | ------- | ---------------------------------- | ----------------------------------------------- |
 * | ground  | an outline where each will lie     | it lies there; where it is kept is unchanged    |
 * | a stack | a line between two of its lines    | it goes into the stack there, and lies no more  |
 * | a card  | the card lit                       | a new stack of the two where the card is kept   |
 * | pile    | the pile lit                       | it lies on the surface no more                  |
 *
 * There is ground everywhere: nothing is refused. A stack dropped on a card
 * lies on the ground there. Several dragged together lie as they stood to
 * each other; what had no place (a line of a stack, what waits in the pile)
 * lies one under another from the pointer.
 */

import type { SurfaceTarget } from '$lib/project/model/changing/surface';
import { hitAt, letGoAt, lineAt, lineY } from './geometry';
import type { Laid, Point } from './layout';

/** Something dragged: its id, where it lies now (none where it has no place, or is dragged by its line), its size, and whether it is a stack. */
export interface Dragged {
  id: string;
  at: Point | null;
  width: number;
  height: number;
  stack: boolean;
}

/** What the surface shows while something is dragged. */
export type Shown =
  /** An outline where each will lie. */
  | { kind: 'outline'; boxes: { at: Point; width: number; height: number }[] }
  /** A line in a stack, before the line at a place. */
  | { kind: 'line'; stack: string; index: number; y: number }
  /** A card lit, as the stack it will make. */
  | { kind: 'card'; id: string }
  /** The pile lit. */
  | { kind: 'pile' };

/** What letting go does. */
export type Drop =
  | { kind: 'move'; target: SurfaceTarget; ids: string[] }
  /** The card dropped on, and what is dragged, gathered into a new stack, the card first. */
  | { kind: 'gather'; ids: string[] };

/** How far one under another lies, of several that had no place. */
export const UNDER = 30;

export interface DropContext {
  laid: Laid;
  /** Where the pointer is, in pixels of the surface. */
  point: Point;
  /** What is dragged, in the order the surface is read. */
  dragged: readonly Dragged[];
  /** How far the pointer has moved since the press, in pixels of the surface. */
  by: Point;
  /** How far a stack's lines are scrolled. */
  scrollOf: (id: string) => number;
  /** What is passed over, as under the pointer: what is dragged and all under it. */
  leftOut: (id: string) => boolean;
}

/** Where each of what is dragged would lie, let go on ground: those with a place moved as the pointer was, the others from the pointer. */
export function landing(dragged: readonly Dragged[], by: Point, point: Point): Point[] {
  const from = letGoAt(point);
  let loose = 0;
  return dragged.map((d) =>
    d.at
      ? { x: Math.round(d.at.x + by.x), y: Math.round(d.at.y + by.y) }
      : { x: from.x + UNDER * loose, y: from.y + UNDER * loose++ },
  );
}

export function dropAt(c: DropContext): { drop: Drop; shown: Shown } | null {
  if (!c.dragged.length) return null;
  const ids = c.dragged.map((d) => d.id);
  const hit = hitAt(c.laid, c.point, c.leftOut);
  if (hit.kind === 'pile')
    return { drop: { kind: 'move', ids, target: { kind: 'pile' } }, shown: { kind: 'pile' } };
  if (hit.kind === 'thing' && hit.stack) {
    const stack = c.laid.things.find((t) => t.id === hit.id)!;
    const scroll = c.scrollOf(hit.id);
    const index = lineAt(stack, c.point.y, scroll);
    return {
      drop: { kind: 'move', ids, target: { kind: 'stack', parent: hit.id, index } },
      shown: { kind: 'line', stack: hit.id, index, y: lineY(stack, index, scroll) },
    };
  }
  if (hit.kind === 'thing' && !c.dragged.some((d) => d.stack))
    return { drop: { kind: 'gather', ids: [hit.id, ...ids] }, shown: { kind: 'card', id: hit.id } };
  const at = landing(c.dragged, c.by, c.point);
  return {
    drop: {
      kind: 'move',
      ids,
      target: { kind: 'ground', points: Object.fromEntries(ids.map((id, i) => [id, at[i]])) },
    },
    shown: {
      kind: 'outline',
      boxes: c.dragged.map((d, i) => ({ at: at[i], width: d.width, height: d.height })),
    },
  };
}
