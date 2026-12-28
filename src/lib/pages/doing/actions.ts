/**
 * What can be done on the pages, as data: the panel beside the pages, the menu of a right click, the
 * keys and the search all read this, so that they never say different things. `ACTIONS` has every
 * action once: its name, its icon and its keys, whether it can be done now, and what does it, which
 * is in the part that it is of. `HAS` says which kind of thing has which, in the order they stand
 * in. What a thing has and cannot be done now is shown grey, and is never left out.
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
import ListChecks from '@lucide/svelte/icons/list-checks';
import ListOrdered from '@lucide/svelte/icons/list-ordered';
import Milestone from '@lucide/svelte/icons/milestone';
import Minus from '@lucide/svelte/icons/minus';
import PanelRight from '@lucide/svelte/icons/panel-right';
import Scissors from '@lucide/svelte/icons/scissors';
import SendToBack from '@lucide/svelte/icons/send-to-back';
import SeparatorHorizontal from '@lucide/svelte/icons/separator-horizontal';
import Shapes from '@lucide/svelte/icons/shapes';
import SplinePointer from '@lucide/svelte/icons/spline-pointer';
import Spline from '@lucide/svelte/icons/spline';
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
import type { Adds } from '../adding/adding';
import { captionedOf, targetOf } from '../adjusting';
import { boxToLetGo } from '../boxes/letting-go';
import { samePlace } from '../under';
import { endPage, letPageEndGo, pageEndsAt } from '../ending/ending';
import { laying } from '../laying';
import { canGo, moveBy, runName } from '../row/row';
import { goesOn } from '../through/going-on';
import { isWhole, tiesAt, wordOf, type Tie, type Word } from '../ties/ties';
import { heldBy, same, stepOf, thereOn, type Way } from '../ways';
import { canGoHere, goingHere, isForTextIn } from '../boxes/going';
import { isOnly } from '../boxes/here';
import type { Lent } from './lent';
import { clip } from './clip.svelte';
import { canCopyWay, canPaste, copyForTexts, copyWays, pasteOn } from './copying';
import { takeOutside } from './outside';
import { bringToEnd, ordersToEnd } from './pile';
import { isMade } from '$lib/project/model/spots';
import type { On, Thing } from './things';
import { fieldItems } from '$lib/figures/field-view.svelte';
import type { EditorView } from 'prosemirror-view';
import { insertField } from '$lib/editor/base/commands';
import { annotationAsked } from '$lib/editor/annotations';
import { numbersLikeThis, numbersToPlace, numberToInsert } from '$lib/editor/numbers-put';
import { putField, type FieldOf } from '../fields/fields-text';
import { clipboardNow } from '$lib/shell/paste';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';

/** One of the ways that something can be done in; `on` where it is turned on and off. */
export interface AskedWay {
  id: string;
  name: string;
  on?: boolean;
  run: () => void;
}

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
  asks?: (lent: Lent, on: On) => readonly AskedWay[];
}

// ---- of a page ----

/** The page that something is done with: the one that is taken, or that in view. */
const pageOf = (lent: Lent, { way }: On) => (way ? way.page : lent.pageNow());
const laidOf = (lent: Lent, on: On) => lent.pages.pages[pageOf(lent, on) - 1]?.laid;
/** Something done to a page by hand, where the page can be laid by hand. */
const lays = (what: 'before' | 'copy'): Pick<Action, 'can' | 'run'> => ({
  can: (lent, on) => !!laidOf(lent, on),
  run: (lent, on) => lent.lay(pageOf(lent, on), laying(what)),
});
/** The page that one is added after: the one that is taken or in view; nothing where there is none such. */
const addedAfter = (lent: Lent, on: On): number | null =>
  lent.pages.pages.slice(0, pageOf(lent, on)).findLastIndex(({ laid }) => !!laid) + 1 || null;
/**
 * Where a page is added, and how. A page that is left empty, so that what comes after it begins at its side of the spine, is
 * no page of anything: the new one comes after the nearest before it, where the empty one stood, or before the first that there is.
 */
function adding(lent: Lent, on: On): { page: number; what: Laying } | null {
  const { pages, hasNone } = lent.pages;
  const after = hasNone ? pageOf(lent, on) : addedAfter(lent, on);
  if (after !== null) return { page: after, what: laying('after') };
  const next = pages.findIndex(({ laid }) => !!laid);
  return next < 0 ? null : { page: next + 1, what: laying('before') };
}
/** A page goes unless a text needs it. */
const pageCanGo = (lent: Lent, on: On) => !!on.way && canGo(lent.pages.pages, on.way.page);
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
  const page = addedAfter(lent, on);
  const { pages } = lent.pages;
  if (!page || !pages[page - 1]?.laid?.runs) return [];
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

/** The ways to what something is done with: that to it, or those to the boxes that are taken together. */
const waysOf = ({ taking }: Lent, on: On): readonly Way[] =>
  on.thing === 'several' ? taking.several : on.way ? [on.way] : [];

/** The boxes that something is done with, by the names they have on their pages; nothing where that is no box. */
const namesOf = (lent: Lent, on: On) =>
  waysOf(lent, on).flatMap((way) =>
    stepOf(way) === 'box' && way.box ? [{ page: way.page, name: way.box.name }] : [],
  );

const mapOf = ({ pages, taking }: Lent, page: number) =>
  pages.mapNow(page) ?? taking.maps.get(page);

/** In front of all else on its page, or behind it. */
const toEnd = (front: boolean): Pick<Action, 'can' | 'run'> => ({
  can: (lent, on) => {
    const boxes = namesOf(lent, on);
    return [...new Set(boxes.map(({ page }) => page))].some((page) => {
      const map = mapOf(lent, page);
      const names = boxes.filter((box) => box.page === page).map(({ name }) => name);
      return !!map && ordersToEnd(map, names, front).size > 0;
    });
  },
  run: (lent, on) => void bringToEnd(lent, namesOf(lent, on), front),
});

// ---- of an image, a table or an equation ----

/** Takes out of its text what a box shows that was placed, as part of a change. */
function imageOut(project: Project, { carries, said }: MapBox) {
  const there = carries === 'figure' && said ? project.whereIsThing(said) : null;
  if (there) project.removeThing(there.element, there.steps);
}

/** Where one stands in a text of the writer's, by the way to it. */
function thingIn({ project }: Lent, way: Way | null) {
  const place = way && ['thing', 'table'].includes(stepOf(way)) ? heldBy(way)?.place : null;
  if (!place?.element || isMade(place.steps)) return null;
  const { element, steps } = place;
  return project.thingAt(element, steps).length ? { element, steps } : null;
}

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

/** Whether it is a text that something is done with, or a box in which the first letter is waited for. */
const isInText = (lent: Lent, on: On) =>
  on.thing === 'paragraph' ||
  on.thing === 'word' ||
  (on.thing === 'box' && !!lent.writing.empty && isTaken(lent, on));
/** Whether the cursor is there. */
const writes = (lent: Lent, on: On): boolean =>
  !!lent.writing.empty || (!on.marked && isTaken(lent, on) && lent.writing.with(() => {}));

/** What is done where the cursor is as an item of a menu of the text does it: the same item, which may have several numberings to choose among. */
function asInText(
  item: (view: EditorView) => MenuItem,
): Pick<Action, 'can' | 'run' | 'asks'> & Required<Pick<Action, 'on'>> {
  const now = (lent: Lent, on: On) => {
    let is: MenuItem | null = null;
    if (isInText(lent, on) && isTaken(lent, on) && lent.writing.paragraphs)
      lent.writing.with((view) => (is = item(view)));
    return is as MenuItem | null;
  };
  return {
    can: (lent, on) => {
      const is = now(lent, on);
      return !!is && !('disabled' in is && is.disabled);
    },
    run: (lent, on) => {
      const is = now(lent, on);
      if (is && 'action' in is) is.action();
    },
    on: (lent, on) => {
      const is = now(lent, on);
      const all = is && 'items' in is ? is.items : [is];
      return all.some((one) => !!one && 'checked' in one && !!one.checked);
    },
    asks: (lent, on) => {
      const is = now(lent, on);
      const all = is && 'items' in is ? is.items : [];
      return all.flatMap((one) =>
        'action' in one
          ? [{ id: one.label, name: one.label, on: one.checked, run: one.action }]
          : [],
      );
    },
  };
}

/** The same of one that is no switch. */
function asInserted(item: (view: EditorView) => MenuItem): Pick<Action, 'can' | 'run' | 'asks'> {
  const { can, run, asks } = asInText(item);
  return { can, run, asks };
}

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

// ---- of anything that is taken ----

const COPY: Pick<Action, 'can' | 'run'> = {
  can: (lent, on): boolean =>
    on.thing === 'word' || on.thing === 'onward'
      ? !!lent.writing.mark
      : waysOf(lent, on).some((way) => canCopyWay(lent, way)),
  run: (lent, on) => {
    if (on.thing === 'word' || on.thing === 'onward') return lent.writing.copy();
    if (on.way) copyForTexts(lent, on.way);
    void copyWays(lent, waysOf(lent, on));
  },
};

/** The boxes that are taken together, by their pages. Of one page alone that can be laid by hand: more of them are not at once. */
function goingOf(lent: Lent) {
  const those = lent.taking.several;
  const { pages } = lent.pages;
  const numbers = [...new Set(those.map((way) => way.page))];
  return numbers.map((n) => {
    const map = mapOf(lent, n);
    const names = those.flatMap((way) => (way.page === n && way.box?.name) || []);
    const boxes = map?.boxes.filter((box) => names.includes(box.name)) ?? [];
    const lays = numbers.length === 1 && !!pages[n - 1]?.laid;
    return { page: pages[n - 1], map, boxes, of: { lays, only: !!map && isOnly(pages, map) } };
  });
}

/** Takes them away from their pages, and the images that were placed out of the document: one step of undo. */
async function severalGo(lent: Lent) {
  const { project, at, pages, adjusting, taking } = lent;
  const all = goingOf(lent);
  const go = await Promise.all(
    all.flatMap(({ page, map, boxes, of }) =>
      map ? [goingHere(project, at, pages.key, page, map, boxes, of)] : [],
    ),
  );
  adjusting.change(() => {
    for (const { boxes } of all) boxes.forEach((box) => imageOut(project, box));
    go.forEach((goes) => goes());
  });
  taking.letGo();
}

const DELETE: Pick<Action, 'can' | 'run'> = {
  can: (lent, on): boolean => {
    if (on.thing === 'page') return pageCanGo(lent, on);
    if (on.thing === 'several') {
      const all = goingOf(lent);
      const { project, at } = lent;
      return all.every(
        ({ page, map, boxes, of }) =>
          !!map &&
          canGoHere(project, at, map, boxes, of) &&
          !boxes.some((box) => isForTextIn(page, map, box)),
      );
    }
    const box = boxOf(lent, on);
    if (!box) return !!thingIn(lent, on.way);
    const map = mapOf(lent, on.way!.page);
    // Of more pages than this one it can go.
    const { place } = lent.adjusting;
    const isHere = !place || place.at === 'here' || !!place.alone;
    return !isHere || !map || !isForTextIn(lent.pages.pages[on.way!.page - 1], map, box);
  },
  run: (lent, on) => {
    const { project, adjusting, taking } = lent;
    if (on.thing === 'page') return lent.lay(pageOf(lent, on), laying('away'));
    if (on.thing === 'several') return void severalGo(lent);
    const box = boxOf(lent, on);
    // An image that was placed is what is deleted, and its box with it. Nothing is taken then: the box of the main text
    // would else be found on the page that its text has come to, and the key pressed again would delete that too.
    if (box) {
      const { taken } = taking;
      const went = adjusting.letBoxGo(() => imageOut(project, box));
      return void went.then(() => taking.taken === taken && taking.letGo());
    }
    const it = thingIn(lent, on.way);
    if (!it) return;
    adjusting.change(() => project.removeThing(it.element, it.steps));
    taking.letGo();
  },
};

export const ACTIONS = {
  add: {
    name: 'doing-add',
    icon: FilePlus,
    // Where there are no pages one can be added all the same.
    can: (lent, on) => !!adding(lent, on),
    run: (lent, on) => {
      const added = adding(lent, on);
      if (added) lent.lay(added.page, added.what);
    },
    asks: addsWhere,
  },
  addBefore: { name: 'doing-add-before', icon: FilePlusCorner, ...lays('before') },
  duplicate: { name: 'doing-duplicate', icon: CopyPlus, ...lays('copy') },
  cut: {
    name: 'doing-cut',
    icon: Scissors,
    keys: 'pages-cut',
    can: (lent, on) => COPY.can(lent, on) && DELETE.can(lent, on),
    run: (lent, on) => {
      const ways = waysOf(lent, on);
      if (on.way) copyForTexts(lent, on.way);
      void copyWays(lent, ways, true).then((held) => held && DELETE.run(lent, on));
    },
  },
  copy: {
    name: 'doing-copy',
    icon: Copy,
    keys: 'pages-copy',
    ...COPY,
  },
  paste: {
    name: 'doing-paste',
    icon: ClipboardPaste,
    keys: 'pages-paste',
    can: (lent, on) => (isInText(lent, on) ? writes(lent, on) : canPaste(lent, pageOf(lent, on))),
    run: async (lent, on) => {
      // Where one writes it is a paste as any other, of whatever there is.
      if (isInText(lent, on)) return lent.writing.paste(await clipboardNow());
      const page = pageOf(lent, on);
      if (clip.isOlder) await takeOutside(lent, await clipboardNow(), page);
      void pasteOn(lent, page, on.way).then(async (made) => {
        if (!made) return;
        if (made.thing) {
          const there = await lent.taking.takeThing(made.thing, made.page);
          return there && lent.show(there.page, there.area);
        }
        await lent.pages.refresh();
        if (made.boxes.length) return lent.taking.takeNamed(made.boxes, made.page);
        void lent.taking.take({ page: made.page });
        lent.toPage(made.page);
      });
    },
  },
  delete: {
    name: 'doing-delete',
    icon: Trash2,
    keys: 'pages-delete',
    ...DELETE,
  },
  front: { name: 'doing-front', icon: BringToFront, ...toEnd(true) },
  back: { name: 'doing-back', icon: SendToBack, ...toEnd(false) },
  // A switch: the points of its shape are shown on the page, and can be changed there.
  points: {
    name: 'doing-points',
    icon: SplinePointer,
    can: (lent, on) => isTaken(lent, on) && lent.points.can,
    run: ({ points }) => points.edit(!points.on),
    on: ({ points }) => points.on,
  },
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
    // Also in a box that nothing is written in yet, where the cursor waits for the first letter.
    can: (lent, on) =>
      on.thing === 'box'
        ? !!lent.writing.empty && isTaken(lent, on)
        : on.thing === 'onward' || takesField(lent),
    run: ({ writing }) => {
      if (writing.empty) writing.first('');
      writing.with((view) => {
        const at = writing.seen();
        const { inLine, printed } = writing;
        const fields = inLine ? (printed?.fields(inLine.onward) ?? []) : [];
        const put = (field: FieldOf) => (putField(view, field, fields), view.focus());
        const items = fields.map((field) => ({ label: field.name, action: () => put(field) }));
        if (at) openMenu(at, inLine ? items : fieldItems(view));
      });
    },
  },
  insertNumber: {
    name: 'doing-insert-number',
    icon: Milestone,
    keys: 'writing-number',
    ...asInserted(numberToInsert),
  },
  // A switch: while it is on, each press in a text puts the next number there.
  placeNumbers: {
    name: 'doing-place-numbers',
    icon: ListOrdered,
    ...asInText(numbersToPlace),
  },
  likeThis: {
    name: 'doing-like-this',
    icon: ListChecks,
    ...asInserted(numbersLikeThis),
  },
  annotation: {
    name: 'doing-annotation',
    icon: PanelRight,
    can: (lent, on) => {
      let can = false;
      if (on.thing === 'paragraph' && isTaken(lent, on) && lent.writing.paragraphs)
        lent.writing.with((view) => (can = !!annotationAsked(view.state)));
      return can;
    },
    run: ({ annotate }) => annotate(),
  },
  tie: {
    name: 'doing-tie',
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

const NUMBERS = ['insertNumber', 'placeNumbers'] as const;

/** Which kind of thing has which, in the order they stand in. */
export const HAS: Readonly<Record<Thing, readonly ActionId[]>> = {
  document: ['add', 'paste', 'captions'],
  page: ['add', 'addBefore', 'duplicate', 'copy', 'paste', 'delete', 'earlier', 'later'],
  box: ['cut', 'copy', 'paste', 'delete', 'front', 'back', 'points', 'goOn', 'field'],
  image: ['caption', 'cut', 'copy', 'paste', 'delete', 'points', 'goToText'],
  table: ['caption', 'cut', 'copy', 'paste', 'delete', 'goToText'],
  equation: ['caption', 'cut', 'copy', 'paste', 'delete', 'goToText'],
  cell: ['paste', 'goToText'],
  paragraph: [
    ...(['paste', 'field', ...NUMBERS, 'annotation'] as const),
    ...(['tie', 'untie', 'pageEnds', 'goToText'] as const),
  ],
  word: [
    ...(['field', ...NUMBERS, 'likeThis', 'copy', 'paste'] as const),
    ...(['tie', 'untie', 'goToText'] as const),
  ],
  onward: ['field', 'copy'],
  number: ['toName', 'cut', 'copy', 'paste', 'delete', 'front', 'back'],
  tie: ['untie'],
  several: ['cut', 'copy', 'paste', 'delete', 'front', 'back'],
};

/**
 * What can be drawn on a page: what it is called in the menu *Add*, and what it is found by in the
 * search, where nothing over it says that it is added. It is done wherever there is a page.
 */
export const ADDS: readonly {
  what: Adds;
  name: string;
  found: string;
  icon: Action['icon'];
}[] = [
  { what: 'box', name: 'pages-add-box', found: 'doing-add-box', icon: Square },
  { what: 'picture', name: 'pages-add-picture', found: 'doing-add-picture', icon: Image },
  { what: 'line', name: 'pages-add-line', found: 'doing-add-line', icon: Minus },
  { what: 'shape', name: 'pages-add-shape', found: 'doing-add-shape', icon: Shapes },
  { what: 'freeform', name: 'pages-add-freeform', found: 'doing-add-freeform', icon: Spline },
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
