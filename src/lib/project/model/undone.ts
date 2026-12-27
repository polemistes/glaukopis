/**
 * Where an undo or a redo changed something, so that the views can go there.
 *
 * A step that was made in an editor remembers where the cursor was before it
 * and after it (`remember`): an undo goes to the one, and a redo to the other.
 * Of any other step the place is read out of what was changed as it was
 * undone: the first element in the order of the tree, and in its text the
 * first place there. What is said of the pages alone is at no place, but for
 * what was adjusted at one in the text. A box or a page that was adjusted has
 * a letter too, by which its page is found, and is not in the text.
 */

import * as Y from 'yjs';
import type { Spot } from '$lib/api/pages';
import { ADJUSTED, isOfPages, type Adjustable } from './changing/designs';
import type { Project } from './project.svelte';
import { shared, spotOf, standingsOf, type Parts } from './spots';

/** What is selected in a text, by places of the shared document. `node` for a thing, as an image, or where the block that stands there is meant. */
export interface Selected {
  type: string;
  anchor: Y.RelativePosition;
  head: Y.RelativePosition;
}

/** Where the cursor was when a step was made in a text, before it and after it. */
interface Stood {
  before: Selected | null;
  after: Selected | null;
}

type Step = { meta: Map<unknown, unknown> };

/** What an undo manager says of a step that was undone or done again. */
export interface Popped {
  stackItem: Step;
  type: 'undo' | 'redo';
}

const STOOD = 'stood';

/** Has a step remember where the cursor was before it, unless it does, and where it is after it. */
export function remember(step: Step, before: Selected | null, after: Selected | null) {
  const stood = step.meta.get(STOOD) as Stood | undefined;
  step.meta.set(STOOD, { before: stood ? stood.before : before, after });
}

/** Where the cursor goes as a step is undone or done again, if that was made in a text. The step that takes its place on the other stack remembers the same. */
export function stoodAt(undoManager: Y.UndoManager, { stackItem, type }: Popped): Selected | null {
  const stood = stackItem.meta.get(STOOD) as Stood | undefined;
  if (!stood) return null;
  const instead = type === 'undo' ? undoManager.redoStack : undoManager.undoStack;
  instead.at(-1)?.meta.set(STOOD, stood);
  return type === 'undo' ? stood.before : stood.after;
}

/** Where one goes after an undo or a redo. */
export interface Undone {
  /** The elements that were changed and are there, the first of the tree first. */
  elements: string[];
  /** The text or the name of the first of them, where the change was there, and what to select in it; null where it was at a box or a page, whose page `spot` is on. */
  text: { part: 'title' | 'body'; selected: Selected } | null;
  /** The same as the pages know it: from a letter to another in one text. */
  spot: (Spot & { to: number }) | null;
}

/** What a change did in the texts of a project, read while it is told of. */
export interface Changed {
  elements: string[];
  /** The place in the text of each. */
  places: Map<string, Y.RelativePosition>;
  /** Those of which the place is only that by which a box or a page is found. */
  onPages: Set<string>;
}

/** What is adjusted on a page, and not in the text there. */
const ON_PAGES: readonly Adjustable[] = ['box', 'page', 'after', 'kept', 'numbers'];

type Text = Y.XmlFragment | Y.XmlElement | Y.XmlText;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = Y.AbstractType<any>;

const isHolder = (type: unknown): type is Y.XmlFragment | Y.XmlElement =>
  type instanceof Y.XmlFragment;

/** What of an element a part of the document is in: its id, and the way down to the part, by the numbers of what stands in each. */
function wayTo(p: Project, type: Text): { element: string; way: number[] } | null {
  const way: number[] = [];
  let at: Any = type;
  while (at.parent) {
    const parent = at.parent as Any;
    if (parent === p.yNodes) return { element: at._item!.parentSub!, way: way.reverse() };
    if (isHolder(parent)) way.push(parent.toArray().indexOf(at as Y.XmlElement));
    at = parent;
  }
  return null;
}

/** Where in a line or a text it was changed first; at the end of what came there where that is `after`. */
function changedAt(event: Y.YEvent<Text>, after: boolean): number | null {
  let index = 0;
  let first: number | null = null;
  for (const op of event.changes.delta) {
    const { retain, insert, delete: gone } = op;
    if (retain !== undefined) {
      // Letters that look otherwise.
      if ('attributes' in op) first ??= index;
      index += retain;
      continue;
    }
    first ??= index;
    if (gone !== undefined) continue;
    if (after) return index + (typeof insert === 'string' ? insert.length : 0);
  }
  return first;
}

/** What a change did, asked for while it is told of: what was put in and taken out is not known afterwards. */
export function changedBy(p: Project, change: Y.Transaction): Changed {
  const elements = new Set<string>();
  const found = new Map<string, { way: number[]; at: Y.RelativePosition; onPage?: boolean }>();
  const events = [...(change.changedParentTypes.get(p.yNodes as never) ?? [])];
  // Where paragraphs were put in or taken out too, a text is read from where it was changed on.
  const structure = events.some(
    ({ target, changes }) => target instanceof Y.XmlFragment && changes.delta.length > 0,
  );
  for (const event of events) {
    const { target } = event;
    if ((target as unknown) === p.yNodes) {
      for (const [id] of event.changes.keys) elements.add(id);
      continue;
    }
    if (!(target instanceof Y.XmlFragment || target instanceof Y.XmlText)) {
      // A value of an element, or something within one.
      let of = target as Any;
      while (of.parent && (of.parent as Any) !== p.yNodes) of = of.parent as Any;
      const id = of._item?.parentSub;
      if (id && [...event.changes.keys.keys()].some((key) => !isOfPages(key))) elements.add(id);
      const node = target as unknown as Y.Map<unknown>;
      for (const key of of === target ? event.changes.keys.keys() : []) {
        const held = key.startsWith(ADJUSTED)
          ? (node.get(key) as { on?: Adjustable; from?: unknown } | undefined)
          : null;
        const from = held?.from;
        const onPage = !!held?.on && ON_PAGES.includes(held.on);
        const before = id && found.get(id);
        if (id && from instanceof Uint8Array && (!before || (before.onPage && !onPage))) {
          elements.add(id);
          found.set(id, { way: [Infinity], at: Y.decodeRelativePosition(from), onPage });
        }
      }
      continue;
    }
    const to = wayTo(p, target);
    if (!to) continue;
    elements.add(to.element);
    const index = changedAt(event as Y.YEvent<Text>, target instanceof Y.XmlText && !structure);
    // What is said of a paragraph or a thing, and not what stands in it.
    const { parent } = target;
    const [holder, n] =
      index === null && isHolder(parent) ? [parent, to.way.at(-1)!] : [target, index ?? 0];
    const way = index === null ? to.way : [...to.way, index];
    const before = found.get(to.element);
    if (before && !isBefore(way, before.way)) continue;
    found.set(to.element, { way, at: Y.createRelativePositionFromTypeIndex(holder, n) });
  }
  return {
    elements: [...elements],
    places: new Map([...found].map(([id, { at }]) => [id, at])),
    onPages: new Set([...found].filter(([, { onPage }]) => onPage).map(([id]) => id)),
  };
}

const isBefore = (a: readonly number[], b: readonly number[]) => {
  const n = a.findIndex((step, i) => step !== b[i]);
  return n >= 0 && (n >= b.length ? false : a[n] < b[n]);
};

/** The element whose name or text a place is in, and which of the two it is. */
function partOf(p: Project, at: Y.RelativePosition) {
  let type: Any | null = Y.createAbsolutePositionFromRelativePosition(at, p.doc)?.type ?? null;
  while (type && !((type.parent as Any) instanceof Y.Map)) type = type.parent as Any | null;
  if (!type?._item || type._item.deleted) return null;
  const part = (['title', 'body'] as const).find((one) => one === type._item!.parentSub);
  const element = p.ownerOf(type as Y.XmlFragment);
  return element && part ? { element, part } : null;
}

/** A place in the text of an element as the pages know it. */
function spotAt(p: Project, element: string, at: Y.RelativePosition) {
  const parts: Parts = { title: p.fragment(element, 'title'), body: p.fragment(element, 'body') };
  const standings = standingsOf(parts);
  const spot = spotOf(p.doc, parts, at, false, standings);
  if (spot) return { steps: spot.place, at: spot.at };
  // Between two blocks: that which stands after the place, or the last.
  const now = Y.createAbsolutePositionFromRelativePosition(at, p.doc);
  if (!now || !isHolder(now.type)) return null;
  const within = shared.within(now.type as Y.XmlFragment);
  const block = within[Math.min(now.index, within.length - 1)];
  const one = block && (standings(block, 'thing') ?? standings(block, 'text'));
  return one ? { steps: one.steps, at: 0 } : null;
}

/** Where one goes after an undo or a redo: to where the cursor stood, where that is remembered, else to what was changed. */
export function undoneAt(p: Project, stood: Selected | null, changed: Changed): Undone | null {
  const of = stood && partOf(p, stood.head);
  const order = p.tree().sequence;
  const there = new Set(changed.elements.filter((id) => p.yNodes.has(id)));
  const elements = order.filter((id) => there.has(id));
  const element = of?.element ?? elements[0];
  if (!element) return null;
  const place = changed.places.get(element);
  const selected: Selected | null =
    of && stood ? stood : place ? { type: 'node', anchor: place, head: place } : null;
  const inText = !!of || !changed.onPages.has(element);
  const part = inText ? (of?.part ?? (place && partOf(p, place)?.part)) : null;
  const from = selected && spotAt(p, element, selected.anchor);
  const head = selected && spotAt(p, element, selected.head);
  const oneText = from && head && JSON.stringify(from.steps) === JSON.stringify(head.steps);
  const [at, to] = oneText
    ? [from.at, head.at].sort((a, b) => a - b)
    : [head?.at ?? 0, head?.at ?? 0];
  return {
    elements: [element, ...elements.filter((id) => id !== element)],
    text: selected && part ? { part, selected } : null,
    spot: head ? { element, steps: head.steps, at, to } : null,
  };
}
