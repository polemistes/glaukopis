/**
 * What can be done on the pages, as data: the panel beside the pages, the menu of a right click, the
 * keys and the search all read this, so that they never say different things. `ACTIONS` has every
 * action once: its name, its icon and its keys, whether it can be done now, and what does it, which
 * is in the part that it is of. `HAS` says which kind of thing has which, in the order they stand
 * in. What a thing has and cannot be done now is shown grey, and is never left out.
 *
 * What the program cannot do yet has a `can` that says so (`never`), and stands in a list in the
 * test, by the piece of the plan that brings it.
 */

import type { Component } from 'svelte';
import ArrowLeft from '@lucide/svelte/icons/arrow-left';
import ArrowRight from '@lucide/svelte/icons/arrow-right';
import Brackets from '@lucide/svelte/icons/brackets';
import BringToFront from '@lucide/svelte/icons/bring-to-front';
import Captions from '@lucide/svelte/icons/captions';
import ClipboardPaste from '@lucide/svelte/icons/clipboard-paste';
import Copy from '@lucide/svelte/icons/copy';
import CopyPlus from '@lucide/svelte/icons/copy-plus';
import CornerDownRight from '@lucide/svelte/icons/corner-down-right';
import FilePlus from '@lucide/svelte/icons/file-plus';
import FilePlusCorner from '@lucide/svelte/icons/file-plus-corner';
import FileText from '@lucide/svelte/icons/file-text';
import Image from '@lucide/svelte/icons/image';
import Link from '@lucide/svelte/icons/link';
import Minus from '@lucide/svelte/icons/minus';
import Scissors from '@lucide/svelte/icons/scissors';
import SendToBack from '@lucide/svelte/icons/send-to-back';
import SeparatorHorizontal from '@lucide/svelte/icons/separator-horizontal';
import Shapes from '@lucide/svelte/icons/shapes';
import Square from '@lucide/svelte/icons/square';
import Text from '@lucide/svelte/icons/text';
import SquareDashed from '@lucide/svelte/icons/square-dashed';
import Trash2 from '@lucide/svelte/icons/trash-2';
import Undo2 from '@lucide/svelte/icons/undo-2';
import Unlink from '@lucide/svelte/icons/unlink';
import type { Laying, MapBox, TextPlace } from '$lib/api/pages';
import { addCaptions, canAddCaptions, newCaption } from '$lib/document/captions';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import type { KeyId } from '$lib/shell/keys.svelte';
import type { Added } from '../adding/adding';
import { captionedOf, targetOf } from '../adjusting';
import type { Adjusting } from '../adjusting.svelte';
import { boxToLetGo } from '../boxes/letting-go';
import { samePlace } from '../under';
import { endPage, letPageEndGo, pageEndsAt } from '../ending/ending';
import { laying } from '../laying';
import type { Pages } from '../pages.svelte';
import { canGo, moveBy, runName } from '../row/row';
import type { Point, Taking } from '../taking.svelte';
import { goesOn } from '../through/going-on';
import type { GoingOn } from '../through/going-on.svelte';
import { isWhole, tiesAt, wordOf, type Tie, type Word } from '../ties/ties';
import type { Tying } from '../ties/tying.svelte';
import { heldBy, same, thereOn } from '../ways';
import type { Writing } from '../writing/writing.svelte';
import type { On, Thing } from './things';
import { fieldItems } from '$lib/figures/field-view.svelte';
import { insertField } from '$lib/editor/base/commands';
import { openMenu } from '$lib/ui/menu.svelte';

/** What a view of pages lends to what is done on them. */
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
  /** Something is to be drawn on a page. */
  add: (what: Added) => void;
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
  'mark' | 'across' | 'head' | 'copy' | 'word' | 'line' | 'with' | 'seen' | 'isOnMark' | 'takeLine'
>;

export interface Action {
  /** The message with its name; what stands after `.also` there is what it is found by besides. */
  name: string;
  icon: Component<{ size?: number | string }>;
  /** Its entry in the table of keys. */
  keys?: KeyId;
  /** Whether it can be done with something now. */
  can: (lent: Lent, on: On) => boolean;
  run: (lent: Lent, on: On) => void;
  /** Whether it is on, of one that is turned on and off. */
  on?: (lent: Lent, on: On) => boolean;
  /** The ways it can be done with something, by their names, where it is asked in which: a page goes after another or after all of a text. */
  asks?: (lent: Lent, on: On) => readonly { id: string; name: string; run: () => void }[];
}

/** Of what the program cannot do yet. */
const never = () => false;
const nothing = () => {};

// ---- of a page ----

/** The page that something is done with: the one that is taken, or that in view. */
const pageOf = (lent: Lent, { way }: On) => (way ? way.page : lent.pageNow());
const laidOf = (lent: Lent, on: On) => lent.pages.pages[pageOf(lent, on) - 1]?.laid;
/** Something done to a page by hand, where the page can be laid by hand. */
const lays = (what: 'after' | 'before' | 'copy'): Pick<Action, 'can' | 'run'> => ({
  can: (lent, on) => !!laidOf(lent, on),
  run: (lent, on) => lent.lay(pageOf(lent, on), laying(what)),
});
/** A page goes only where it has a place of its own, or is the first of those that repeat. */
const pageCanGo = (lent: Lent, on: On) =>
  !!on.way && canGo(lent.pages.pages, on.way.page, lent.pages.sides);
/** A page is put before the one before it, or after the one after it. */
const moves = (way: 1 | -1): Pick<Action, 'can' | 'run'> => {
  const by = ({ pages }: Lent, on: On) =>
    on.way ? moveBy(pages.pages, on.way.page, way, pages.sides) : null;
  return {
    can: (lent, on) => !!by(lent, on),
    run: (lent, on) => {
      const what = by(lent, on);
      if (what) lent.lay(on.way!.page, what);
    },
  };
};
/** A page is added after this one, or after all that the text goes on on, where it does so on the pages that this is one of. */
const addsWhere: NonNullable<Action['asks']> = (lent, on) => {
  const page = pageOf(lent, on);
  const { pages } = lent.pages;
  if (!pages[page - 1]?.laid?.runs) return [];
  const lays = (what: 'after' | 'afterRun') => () => lent.lay(page, laying(what));
  const name = runName(lent.adjusting.about, pages, page, lent.pages.mapNow(page));
  return [
    { id: 'page', name: t('doing-after-page'), run: lays('after') },
    { id: 'run', name: t('doing-after-run', { name }), run: lays('afterRun') },
  ];
};

// ---- of a box ----

/** Whether something is what is taken now: a menu may have been opened at it before the pages were made anew. */
const isTaken = ({ adjusting }: Lent, { way }: On) =>
  !!way && same(adjusting.now?.way ?? null, way);

/** The box that is taken, where it can be taken away. */
const boxOf = (lent: Lent, on: On): MapBox | null =>
  isTaken(lent, on) ? boxToLetGo(lent.adjusting) : null;

// ---- of words ----

/** The word that is marked, or that the cursor is in, where it is one that can be tied. */
function wordAt(lent: Lent, on: On): Word | null {
  if (!isTaken(lent, on)) return wordOf(on.way);
  const at = on.thing === 'paragraph' ? lent.writing.word() : null;
  const { page, thing } = on.way ?? {};
  if (!at || !page || !thing) return wordOf(on.way);
  return wordOf({ page, thing: { ...thing, place: at }, word: { from: at.from, to: at.to } });
}

/** The tie that is taken, or that the word which is marked, or that the cursor is in, has a half of. */
function tieOf(lent: Lent, on: On): Tie | null {
  const { tying } = lent;
  if (on.thing === 'tie') return tying.tie;
  const word = wordAt(lent, on);
  return (word && tiesAt(tying.ties.filter(isWhole), word)[0]) ?? null;
}

/** What says that the page ends after the line that is taken, or that the cursor is on, and where that is said. */
function endOf(lent: Lent, on: On) {
  const { adjusting, project, pages, writing } = lent;
  const now = adjusting.now;
  if (!now || !isTaken(lent, on)) return null;
  let [target, map] = [targetOf(now), now.map];
  const line = target?.on === 'paragraph' ? writing.line() : null;
  const page = line && pages.pages[line.way.page - 1];
  if (line && page) {
    map = line.map;
    target = targetOf({ way: line.way, map, there: thereOn(line.way, map, page)[0] });
  }
  return target?.on === 'line' ? { target, said: pageEndsAt(project, target, map) } : null;
}

// ---- of a text ----

/** Whether a field can be put in where the cursor is. */
const takesField = ({ writing }: Lent): boolean => {
  let can = false;
  writing.with((view) => (can = insertField({ says: 'page' })(view.state)));
  return can;
};

/** Where in the text something that is taken stands: at the cursor, where that is in it. */
function placeOf(
  { writing }: Lent,
  { way }: On,
): { place: TextPlace; from: number; to: number } | null {
  const { mark, head } = writing;
  const place = way ? heldBy(way)?.place : null;
  if (!way || !place?.element) return null;
  if (mark && samePlace(mark.from, place)) return { place, from: mark.from.at, to: mark.to.at };
  const at = head && samePlace(head, place) ? head.at : 0;
  // A cell that is taken is opened at its beginning.
  const steps = way.cell && !way.thing ? [{ cell: way.cell }, { block: 0 }] : [];
  return { place: { ...place, steps: [...place.steps, ...steps] }, from: at, to: at };
}

// ---- of what can have a caption ----

const captionedIn = ({ way }: On) => (way ? captionedOf({ way }) : null);

export const ACTIONS = {
  add: { name: 'doing-add', icon: FilePlus, ...lays('after'), asks: addsWhere },
  addBefore: { name: 'doing-add-before', icon: FilePlusCorner, ...lays('before') },
  duplicate: { name: 'doing-duplicate', icon: CopyPlus, ...lays('copy') },
  cut: { name: 'doing-cut', icon: Scissors, keys: 'pages-cut', can: never, run: nothing },
  copy: {
    name: 'doing-copy',
    icon: Copy,
    keys: 'pages-copy',
    can: ({ writing }, { thing }) => thing === 'word' && !!writing.mark,
    run: ({ writing }) => writing.copy(),
  },
  paste: {
    name: 'doing-paste',
    icon: ClipboardPaste,
    keys: 'pages-paste',
    can: never,
    run: nothing,
  },
  delete: {
    name: 'doing-delete',
    icon: Trash2,
    keys: 'pages-delete',
    can: (lent, on) => (on.thing === 'page' ? pageCanGo(lent, on) : !!boxOf(lent, on)),
    run: (lent, on) => {
      if (on.thing === 'page') lent.lay(pageOf(lent, on), laying('away'));
      else void lent.adjusting.letBoxGo();
    },
  },
  front: { name: 'doing-front', icon: BringToFront, can: never, run: nothing },
  back: { name: 'doing-back', icon: SendToBack, can: never, run: nothing },
  goOn: {
    name: 'doing-go-on',
    icon: CornerDownRight,
    can: (lent, on) => isTaken(lent, on) && !!goesOn(lent.adjusting.there?.box),
    // Pressed again while the other box is waited for, it goes on nowhere.
    run: ({ goingOn, adjusting }, { way }) => {
      const box = adjusting.there?.box;
      if (goingOn.from) goingOn.giveUp();
      else if (way && box) goingOn.start(way.page, box);
    },
    on: ({ goingOn }) => !!goingOn.from,
  },
  earlier: { name: 'doing-earlier', icon: ArrowLeft, ...moves(-1) },
  later: { name: 'doing-later', icon: ArrowRight, ...moves(1) },
  // A switch: the caption is a paragraph beside the thing, which stands there or not.
  caption: {
    name: 'doing-caption',
    icon: Captions,
    can: (_, on) => !!captionedIn(on),
    run: (lent, on) => {
      const { project, adjusting, taking } = lent;
      const it = captionedIn(on);
      if (!it) return;
      const { element, steps, of } = it;
      const caption = project.hasCaption(element, steps) ? null : newCaption(project, element, of);
      const was = isTaken(lent, on);
      let now = steps;
      adjusting.change(() => (now = project.setCaption(element, steps, caption)));
      if (was) taking.standsAt(now);
    },
    on: ({ project }, on) => {
      const it = captionedIn(on);
      return !!it && !!project.hasCaption(it.element, it.steps);
    },
  },
  captions: {
    name: 'doing-captions',
    icon: Captions,
    can: ({ project, at }) => canAddCaptions(project, at),
    run: ({ project, at, adjusting }) => adjusting.change(() => addCaptions(project, at)),
  },
  // What it can be is asked beside the cursor, where it comes.
  field: {
    name: 'doing-field',
    icon: Brackets,
    can: (lent) => takesField(lent),
    run: ({ writing }) =>
      void writing.with((view) => {
        const at = writing.seen();
        if (at) openMenu(at, fieldItems(view));
      }),
  },
  tie: {
    name: 'pages-tie',
    icon: Link,
    can: (lent, on) => !!wordAt(lent, on),
    // Pressed again while the other word is waited for, nothing is tied.
    run: (lent, on) => {
      const word = wordAt(lent, on);
      if (lent.tying.waiting) lent.tying.giveUp();
      else if (word) lent.tying.begin(word);
    },
    on: ({ tying }) => !!tying.waiting,
  },
  untie: {
    name: 'doing-untie',
    icon: Unlink,
    can: (lent, on) => !!tieOf(lent, on),
    run: (lent, on) => {
      const tie = tieOf(lent, on);
      if (tie) lent.tying.untie(tie);
    },
  },
  pageEnds: {
    name: 'pages-page-ends',
    icon: SeparatorHorizontal,
    can: (lent, on) => !!endOf(lent, on),
    run: (lent, on) => {
      const { project, adjusting } = lent;
      const end = endOf(lent, on);
      if (!end) return;
      const { target, said } = end;
      adjusting.change(() =>
        said.length ? letPageEndGo(project, said) : endPage(project, target),
      );
    },
    on: (lent, on) => !!endOf(lent, on)?.said.length,
  },
  goToText: {
    name: 'doing-go-to-text',
    icon: Text,
    can: (lent, on) => !!placeOf(lent, on),
    run: (lent, on) => {
      const at = placeOf(lent, on);
      if (at) lent.toText(at.place, at.from, at.to);
    },
  },
  // The number of an element stands with its name again.
  toName: {
    name: 'pages-back-to-name',
    icon: Undo2,
    can: (lent, on) => isTaken(lent, on) && !!lent.adjusting.numberApart,
    run: ({ adjusting }) => adjusting.backToTheName(),
  },
} as const satisfies Record<string, Action>;
export type ActionId = keyof typeof ACTIONS;
/** An action by its name, as all others are told. */
export const actionOf = (id: ActionId): Action => ACTIONS[id];

/** Which kind of thing has which, in the order they stand in. */
export const HAS: Readonly<Record<Thing, readonly ActionId[]>> = {
  document: ['add', 'paste', 'captions'],
  page: ['add', 'addBefore', 'duplicate', 'copy', 'paste', 'delete', 'earlier', 'later'],
  box: ['cut', 'copy', 'paste', 'delete', 'front', 'back', 'goOn'],
  image: ['caption', 'cut', 'copy', 'paste', 'delete', 'goToText'],
  table: ['caption', 'cut', 'copy', 'paste', 'delete', 'goToText'],
  equation: ['caption', 'cut', 'copy', 'paste', 'delete', 'goToText'],
  cell: ['goToText'],
  paragraph: ['field', 'tie', 'untie', 'pageEnds', 'goToText'],
  word: ['field', 'copy', 'tie', 'untie', 'goToText'],
  number: ['toName', 'cut', 'copy', 'paste', 'delete', 'front', 'back'],
  tie: ['untie'],
  several: ['cut', 'copy', 'paste', 'delete', 'front', 'back'],
};

/**
 * What can be drawn on a page: what it is called in the menu *Add*, and what it is found by in the
 * search, where nothing over it says that it is added. It is done wherever there is a page.
 */
export const ADDS: readonly {
  what: Added;
  name: string;
  found: string;
  icon: Action['icon'];
}[] = [
  { what: 'box', name: 'pages-add-box', found: 'doing-add-box', icon: Square },
  { what: 'picture', name: 'pages-add-picture', found: 'doing-add-picture', icon: Image },
  { what: 'line', name: 'pages-add-line', found: 'doing-add-line', icon: Minus },
  { what: 'shape', name: 'pages-add-shape', found: 'doing-add-shape', icon: Shapes },
  {
    what: 'image-frame',
    name: 'pages-add-image-frame',
    found: 'doing-add-image-frame',
    icon: SquareDashed,
  },
  {
    what: 'element-frame',
    name: 'pages-add-element-frame',
    found: 'doing-add-element-frame',
    icon: FileText,
  },
];
