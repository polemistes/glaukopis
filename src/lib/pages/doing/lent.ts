/**
 * What a view of pages lends to what is done on them: to the actions (`actions.ts`), and to what does them.
 */

import type { Laying, TextPlace } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import type { Adds } from '../adding/adding';
import type { Adjusting } from '../adjusting.svelte';
import type { Rect } from '../drawn-boxes';
import type { Moving } from '../moving/moving.svelte';
import type { NumbersOnPages } from '../numberings/on-pages.svelte';
import type { Pages } from '../pages.svelte';
import type { Point, Taking } from '../taking.svelte';
import type { EditingPoints } from '../shapes/editing-points.svelte';
import type { GoingOn } from '../through/going-on.svelte';
import type { Tying } from '../ties/tying.svelte';
import type { Writing } from '../writing/writing.svelte';

export interface Lent {
  project: Project;
  /** The document: the element whose pages they are. */
  at: string;
  pages: Pages;
  taking: Taking;
  adjusting: Adjusting;
  /** What is written in, as far as something is done with it. */
  writing: Writes;
  tying: Tying;
  goingOn: GoingOn;
  /** The page in view, counted from 1. */
  pageNow: () => number;
  /** Does something to a page by hand, and goes to where it is then to be seen. */
  lay: (page: number, what: Laying) => void;
  /** The middle of what is seen of a page, in points of it; of one that is out of view its own. */
  middleOf: (page: number) => { x: number; y: number };
  /** Brings a part of a page into view, where it is not. */
  show: (page: number, area: Rect) => void;
  /** Goes to a page, and turns to the next or the one before. */
  toPage: (page: number) => void;
  turn: (way: 1 | -1) => void;
  /** Takes all boxes of the page that is taken or in view, but what the others stand on. */
  takeAllOn: () => void;
  /** What moves boxes, as far as it is done by a key or a button (`moving/moving.svelte.ts`). */
  moving: Pick<Moving, 'boxes' | 'nudge' | 'centre' | 'canCentre'>;
  /** The numbers along the texts, as they stand on the pages. */
  numbers: Pick<NumbersOnPages, 'menu' | 'selected'>;
  /** Asks for the words beside the line that the cursor is on. */
  annotate: () => void;
  /** Something is to be drawn on a page. */
  add: (what: Adds) => void;
  /** The points of the shape that is taken, as they are changed on the page. */
  points: Pick<EditingPoints, 'can' | 'on' | 'edit'>;
  /** Puts the cursor in the text of an element that the box which is taken was just given. */
  write: (element: string) => void;
  /** A point of a page is pressed, as by a click there. */
  press: (point: Point) => Promise<void>;
  /** Shows in the text what stands at a place there, up to another. */
  toText: (place: TextPlace, from: number, to: number) => void;
}

/** What is written in on the pages, as far as what is done with it goes (`writing/writing.svelte.ts`). */
export type Writes = Pick<
  Writing,
  | 'empty'
  | 'first'
  | 'mark'
  | 'across'
  | 'head'
  | 'copy'
  | 'paste'
  | 'word'
  | 'line'
  | 'inLine'
  | 'onward'
  | 'printed'
  | 'with'
  | 'seen'
  | 'isOnMark'
  | 'takeLine'
  | 'paragraphs'
>;
