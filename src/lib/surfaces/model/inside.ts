/**
 * An expanded card on a surface of cards, laid out inside
 * (`docs/plans/the-inbox-and-surfaces.md`, stage 2, *On a surface*): under
 * its own text the elements it holds, as cards inside it in their order,
 * each collapsed or expanded by itself, and an expanded one showing those
 * under it inside it the same way, as deep as it goes.
 *
 * A card may hold a book, or the three hundred pages of a scan, so only
 * what is in view inside it is drawn (`CLAUDE.md`, *Many of a thing*). For
 * that the cards inside are no boxes within boxes on the page: they are laid
 * out here as one flat list, each with where it stands from the top of what
 * scrolls and how high it is, an expanded one as a frame with the cards it
 * holds drawn over it. A card inside is as high as what it shows: its height
 * is measured once it is drawn (`surfaces/measured.svelte.ts`, all that was drawn
 * together), and reckoned from its words until then. Nothing here reads the
 * page.
 *
 * What a drag over the inside of a card will do is here too (`targetInside`):
 * between two cards inside another, where a line shows, it stands there;
 * over the middle of a collapsed one that holds elements it goes into it.
 */

/** The head of a card: its arrow, its name and how many it holds. */
export const HEAD = 28;
/** The room at the sides of the cards inside a card, and under the last. */
export const PAD = 8;
/** The room between two cards inside a card. */
export const GAP = 6;
/** The most that the text of a collapsed card inside another is high: how it begins. */
export const BEGINS = 84;
/** The most a picture is high on a card inside another. */
export const PICTURE_MOST = 240;
/** The room round a picture on its card, as on the ground. */
const PICTURE_INSET = 4;
/** The row of the name over a picture. */
const PICTURE_NAME = 26;
/** No card inside is drawn narrower than this, however deep it stands. */
export const NARROWEST = 80;
/** A line of text on a card, and the room over and under a text. */
const TEXT_LINE = 20;
const TEXT_ROOM = 12;
/** The two edges of a card, which its height holds besides what it shows. */
export const EDGES = 2;

/** What is measured of a card: its head and text collapsed, the same shown whole, or the text of the card on the ground. */
export type Measure = 'collapsed' | 'whole' | 'ground';

/** The name the height of something measured is kept under. */
export function measureKey(id: string, what: Measure): string {
  return `${what === 'collapsed' ? 'c' : what === 'whole' ? 'w' : 'g'}:${id}`;
}

/** What an element has to show on its card. */
export interface Says {
  /** Whether it has a name. */
  named: boolean;
  /** How many words its own text has; none where it has no text. */
  words: number;
  /** Whether its text is one picture and nothing else, and the picture's width over its height where that is known. */
  picture: { ratio: number | null } | null;
}

/** What the layout inside a card reads. */
export interface InsideSource {
  /** What stands directly under an element, in the order of the tree. */
  under: (id: string) => readonly string[];
  /** Whether the card of an element is expanded, as is kept with it. */
  expanded: (id: string) => boolean;
  says: (id: string) => Says;
  /** The height measured of something drawn, by `measureKey`; none where it was never drawn. */
  measured: (key: string) => number | undefined;
}

/** A card inside another, where it stands in what scrolls. */
export interface InsideBox {
  id: string;
  /** The element it stands directly under, and its place among what that holds. */
  parent: string;
  index: number;
  /** How deep it stands: 1 directly under the card on the ground. */
  depth: number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Expanded with elements under it: a frame, over which the cards it holds are drawn. */
  frame: boolean;
  /** Whether it is expanded: its text shown whole. */
  expanded: boolean;
  /** How high its head and own text are. */
  own: number;
  /** How many it holds directly. */
  holds: number;
}

export interface Inside {
  /** How high the own text of the card on the ground is, over the cards it holds. */
  own: number;
  /** The cards inside, each before those it holds, in the order of the tree. */
  boxes: InsideBox[];
  /** How high all of it is. */
  height: number;
}

/** Whether a card has more to show than it shows collapsed: elements under it, or a text that is no picture. */
export function expandable(says: Says, holds: number): boolean {
  return holds > 0 || (says.words > 0 && !says.picture);
}

/** How many lines so many words make at a width, as near as can be told before they are drawn. */
export function linesOf(words: number, width: number): number {
  if (words <= 0) return 0;
  const perLine = Math.max(2, Math.floor((width - 28) / 7 / 6));
  return Math.ceil(words / perLine);
}

/** How high a text of so many words is at a width, reckoned; nothing where there are no words. */
export function textHeight(words: number, width: number): number {
  const lines = linesOf(words, width);
  return lines ? lines * TEXT_LINE + TEXT_ROOM : 0;
}

/** How high a picture is on a card of a width inside another. */
export function pictureHeight(ratio: number | null, width: number): number {
  const high = ratio && ratio > 0 ? (width - 2 * PICTURE_INSET) / ratio : 120;
  return Math.round(Math.min(PICTURE_MOST, high)) + 2 * PICTURE_INSET;
}

/** How high the head and text of a card inside are, reckoned where they were never measured. */
function ownHeight(source: InsideSource, id: string, width: number, expanded: boolean): number {
  const says = source.says(id);
  if (says.picture)
    return (says.named ? PICTURE_NAME : 0) + pictureHeight(says.picture.ratio, width);
  const measured = source.measured(measureKey(id, expanded ? 'whole' : 'collapsed'));
  if (measured) return measured;
  const text = textHeight(says.words, width);
  return HEAD + (expanded ? text : Math.min(BEGINS, text));
}

/**
 * Lays out what an expanded card on the ground holds, in a room of a width:
 * its own text first (`own`, as it was measured, or reckoned), then each
 * element under it as a card, an expanded one followed by those it holds,
 * a little narrower.
 */
export function layInside(source: InsideSource, root: string, width: number): Inside {
  const boxes: InsideBox[] = [];
  const says = source.says(root);
  const own = source.measured(measureKey(root, 'ground')) ?? textHeight(says.words, width);

  /** Places the cards an element holds from a height down; gives the height under the last. */
  const place = (parent: string, depth: number, left: number, wide: number, from: number) => {
    let y = from;
    const ids = source.under(parent);
    ids.forEach((id, index) => {
      const holds = source.under(id);
      const can = expandable(source.says(id), holds.length);
      const expanded = can && source.expanded(id);
      const frame = expanded && holds.length > 0;
      const ownHigh = ownHeight(source, id, wide, expanded);
      const box: InsideBox = {
        id,
        parent,
        index,
        depth,
        left,
        top: y,
        width: wide,
        height: ownHigh + EDGES,
        frame,
        expanded,
        own: ownHigh,
        holds: holds.length,
      };
      boxes.push(box);
      if (frame) {
        const narrower = Math.max(NARROWEST, wide - 2 * PAD);
        const under = place(id, depth + 1, left + (wide - narrower) / 2, narrower, y + ownHigh + 1);
        box.height = under - y + PAD + 1;
      }
      y += box.height + GAP;
    });
    return ids.length ? y - GAP : y;
  };

  const inner = Math.max(NARROWEST, width - 2 * PAD);
  const under = place(root, 1, (width - inner) / 2, inner, own + (own ? 0 : PAD));
  return { own, boxes, height: source.under(root).length ? under + PAD : own };
}

/** The cards inside that a stretch of what scrolls shows, from a height to another, in their order. */
export function boxesIn(inside: Inside, from: number, to: number): InsideBox[] {
  return inside.boxes.filter((b) => b.top < to && b.top + b.height > from);
}

/** Where something dragged over the inside of a card would go. */
export type InsideTarget =
  /** Between two cards, under an element at a place among what it holds: a line shows there. */
  | { kind: 'line'; parent: string; index: number; y: number; left: number; width: number }
  /** Into a collapsed card that holds elements, at its end: the card is lit. */
  | { kind: 'into'; id: string };

/**
 * Where something dragged would go, the pointer at a height of what scrolls
 * inside the card `root`: over the upper half of a card before it, over the
 * lower half after it; over the middle of a collapsed card that holds
 * elements, into it; in an expanded one, between the two nearest of what it
 * holds, and over the upper half of its head before it. What is left out
 * (what is dragged, and all under it) is passed over.
 */
export function targetInside(
  inside: Inside,
  root: string,
  y: number,
  leftOut: (id: string) => boolean = () => false,
): InsideTarget {
  // The deepest card under the pointer, of those not left out.
  let over: InsideBox | null = null;
  let skipping = Infinity;
  for (const b of inside.boxes) {
    if (b.depth > skipping) continue;
    skipping = Infinity;
    if (leftOut(b.id)) {
      skipping = b.depth;
      continue;
    }
    if (y >= b.top && y <= b.top + b.height) over = b;
  }

  /** The line before a card, or after it. */
  const beside = (b: InsideBox, after: boolean): Extract<InsideTarget, { kind: 'line' }> => ({
    kind: 'line',
    parent: b.parent,
    index: b.index + (after ? 1 : 0),
    y: after ? b.top + b.height + GAP / 2 : b.top - GAP / 2,
    left: b.left,
    width: b.width,
  });

  /** The line between the two cards an element holds that are nearest the pointer. */
  const between = (parent: string, frame: InsideBox | null): InsideTarget => {
    const held = inside.boxes.filter((b) => b.parent === parent);
    const shown = held.filter((b) => !leftOut(b.id));
    const next = shown.find((b) => b.top + b.height / 2 > y);
    if (next) return beside(next, false);
    const last = shown[shown.length - 1];
    if (last) return { ...beside(last, true), index: held.length };
    // It holds nothing that is shown: the line stands under its own text.
    if (!frame) {
      const first = held[0];
      return {
        kind: 'line',
        parent,
        index: held.length,
        y: inside.own + GAP / 2,
        left: first?.left ?? PAD,
        width: first?.width ?? 0,
      };
    }
    const wide = Math.max(NARROWEST, frame.width - 2 * PAD);
    return {
      kind: 'line',
      parent,
      index: held.length,
      y: frame.top + frame.own + 1 + GAP / 2,
      left: frame.left + (frame.width - wide) / 2,
      width: wide,
    };
  };

  if (!over) return between(root, null);
  if (over.frame) {
    if (y < over.top + Math.min(over.own, HEAD) / 2) return beside(over, false);
    return between(over.id, over);
  }
  if (over.holds > 0) {
    if (y < over.top + over.height / 4) return beside(over, false);
    if (y > over.top + (over.height * 3) / 4) return beside(over, true);
    return { kind: 'into', id: over.id };
  }
  return beside(over, y > over.top + over.height / 2);
}
