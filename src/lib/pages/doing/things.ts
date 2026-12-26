/**
 * The kinds of things on the pages, as far as what can be done with them goes: what is taken
 * (`ways.ts`), told as one of a few. A line and a small sign are of their paragraph, and the space between two words of the
 * words. What each has is in `actions.ts`.
 */

import { stepOf, type There, type Way } from '../ways';

export const THINGS = [
  'document',
  'page',
  'box',
  'image',
  'table',
  'equation',
  'cell',
  'paragraph',
  'word',
  // A line that a box prints itself where its text goes on, while it is written in: what is said of it is said of the box.
  'onward',
  // The number of an element, which can stand in a box by itself, apart from its name.
  'number',
  // Two words of two texts that are tied to each other (`ties/`).
  'tie',
  // Several boxes that are taken together.
  'several',
] as const;
export type Thing = (typeof THINGS)[number];

/** What something is done with: what it is, and the way to it, where it has one. */
export interface On {
  /** Nothing of how something looks wherever it is, as a kind of paragraph or a level: that is no thing on a page. */
  thing: Thing | null;
  /** Nothing where nothing is taken, or words are marked, or a tie or several boxes are taken. */
  way: Way | null;
  /** What is marked goes over more than one text: it can be copied, and nothing is said of it. */
  marked?: boolean;
}

/** What a way leads to; `there` is where it stands, by which a box with a number is told from others. */
export function thingOf(way: Way | null, there?: There): Thing | null {
  if (!way) return 'document';
  switch (stepOf(way)) {
    case 'document':
    case 'element':
      return 'document';
    case 'kind':
    case 'level':
      return null;
    case 'page':
      return 'page';
    case 'box':
      return there?.box?.carries === 'number' ? 'number' : 'box';
    case 'table':
      return 'table';
    case 'cell':
      return 'cell';
    case 'thing': {
      const { kind, place } = way.thing!;
      if (kind === 'picture') return 'image';
      if (kind === 'formula') return 'equation';
      return place.steps.length === 1 && place.steps[0] === 'number' ? 'number' : 'paragraph';
    }
    case 'line':
    case 'sign':
      return 'paragraph';
    case 'word':
    case 'space':
      return 'word';
  }
}
