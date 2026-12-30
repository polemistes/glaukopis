/**
 * What the boxes on the pages show, as the document says it: a box names an element by its id, or by
 * what the document type that brought the element calls it (`given`). It is said in the design that an
 * element holds with its type, in what is said otherwise than that, and in what is said of one page
 * alone.
 *
 * What a box names is read where it is said, and nothing is kept beside it. These are methods of
 * `Project`, which takes them in (see there).
 *
 * **What a box shows is out of the main text by that alone** (`standing.ts`). So an element that loses its last
 * box, whatever takes that away, is said to be *Only in boxes* in the same step of undo, or it would come back into the
 * text by itself; and one that is given a box again stays that. Whoever writes what boxes show calls
 * `boxesChange` before it does, and `Project.transact` has the rest done when the change is over (`boxesChanged`).
 */

import { untrack } from 'svelte';
import type { DesignChanges } from '$lib/api/pages';
import { chainOf, isRecord, laidPieces, saidAt, sidesOf, TEXT, type Said } from '../page-designs';
import type { Project } from '../project.svelte';
import { isPrinted, isWithoutText, standsIn, type Standing } from '../standing';
import { PROJECT } from '../types';
import { ADJUSTED, DESIGN, WITHIN } from './designs';
import { HELD_TYPE } from './held-types';

const isPlain = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/** What something is said as, where that is the path of a change: the last step of it. */
const saidAs = (key: string) => key.slice(key.lastIndexOf('/') + 1);

/** The element that a box carries, by its name; nothing where it carries something else, or waits for one. */
const elementIn = (carries: unknown): string | null =>
  isPlain(carries) && typeof carries.element === 'string' && carries.element.trim()
    ? carries.element
    : null;

/** Goes through all that is said for what boxes carry; `name` is what the value is said as. */
function search(value: unknown, name: string, found: (id: string) => void) {
  if (!value || typeof value !== 'object') return;
  const id = name === 'carries' ? elementIn(value) : null;
  if (id) found(id);
  else if (Array.isArray(value)) for (const one of value) search(one, name, found);
  else if (isPlain(value))
    for (const [of, one] of Object.entries(value)) search(one, saidAs(of), found);
}

/** The names that some values hold, which are the same objects for as long as they say the same. */
const names = new WeakMap<object, readonly string[]>();

/** The elements that boxes name anywhere in something that is said of pages, under a key or a path: each once. */
export function namedInBoxes(value: unknown, key = ''): readonly string[] {
  if (!value || typeof value !== 'object') return [];
  let out = names.get(value);
  if (!out) {
    const all = new Set<string>();
    search(value, saidAs(key), (id) => all.add(id));
    names.set(value, (out = [...all]));
  }
  return out;
}

/** Whether an element has boxes of its own: it is typeset, or was and holds what it had for when it is so again. */
export const hasBoxes = (project: Project, id: string): boolean => {
  const node = project.node(id);
  return id === PROJECT || !!node?.document.template || !!node?.heldType;
};

/** The element in whose boxes one is that stands there: the nearest at or over it that has such. */
function ofWhom(project: Project, id: string): string {
  return project.pathTo(id).findLast((at) => hasBoxes(project, at)) ?? PROJECT;
}

/** How boxes show an element. */
export interface InBox {
  /** It does not go on, and is the same on each of many pages, as a header is. */
  again: boolean;
  /**
   * No page has such a box now: each goes with something that is not printed itself, as one that was drawn beside a chapter
   * that is put aside. It is in no text meanwhile, and in its box again with that.
   */
  gone: boolean;
}

/** The elements that boxes show, by their ids. */
export type InBoxes = ReadonlyMap<string, InBox>;

/** What says of the pages of an element that is typeset what their boxes show, and what says it from within them. */
const ofItsPages = (key: string) =>
  key === HELD_TYPE || key.startsWith(DESIGN) || key.startsWith(ADJUSTED);
const fromWithin = (key: string) => key.startsWith(WITHIN) || key.startsWith(ADJUSTED);

/** The name of the design of a page in a row, as a use says it; nothing where that says none. */
const designIn = (of: unknown): string | null => {
  const name = isRecord(of) ? of.design : of;
  return typeof name === 'string' && name.trim() ? name : null;
};

/** A page, or many that are made alike: told from others by a name, and with the element that it is there with, where that is one. */
interface Where {
  page: string;
  many: boolean;
  by: string | null;
}

/**
 * The designs of pages that some page of what is typeset at `at` has, by what is said of which pages its elements have:
 * those of the document itself, of an element that is there, of a level, and of an other part that some element is. Of
 * each whether it may be that of many: the last of a row, or one that is said to come again, and that of a level.
 */
function designsUsed(p: Project, at: string, uses: Said, levels: readonly string[]): Where[] {
  const { depth, sequence } = p.tree(at);
  let as: Set<string | null> | undefined;
  const isOfLevel = (of: string) => of.startsWith('level-') || levels.includes(of);
  const isThere = (of: string) => {
    if (of === ALL || isOfLevel(of)) return true;
    if (of.startsWith('#')) return of.slice(1) !== at && depth.has(of.slice(1));
    as ??= new Set(sequence.map((id) => p.nodes.get(id)?.as ?? null));
    return as.has(of);
  };
  const out: Where[] = [];
  const all = { [ALL]: {}, ...uses };
  for (const [of, use] of Object.entries(all)) {
    if (!isRecord(use) || use.none === true || !isThere(of)) continue;
    const row = [of === ALL ? (designIn(use.page) ? use.page : TEXT) : use.page];
    if (Array.isArray(use.then)) row.push(...(use.then as unknown[]));
    const repeats = row.map((one) => (isRecord(one) ? one.repeats : undefined));
    const isMarked = repeats.some(Boolean);
    row.forEach((one, i) => {
      const page = designIn(one);
      if (!page) return;
      const comes = isMarked
        ? repeats[i] === 'one' || repeats[i] === 'two' || repeats[i - 1] === 'two'
        : i === row.length - 1;
      const by = of.startsWith('#') ? of.slice(1) : null;
      out.push({ page, many: comes || isOfLevel(of), by });
    });
  }
  return out;
}
const ALL = 'all';

/** The designs of the pages of `at`, as its type has them with some changes over that, and those of them that pages have (`designsUsed`). */
function designsOf(p: Project, at: string, changes: readonly DesignChanges[]) {
  const node = p.nodes.get(at);
  const { template } = node?.document ?? {};
  const held = node?.heldType;
  const typed: Said = (held && (!template || held.type.id === template) && held.design) || {};
  const { pages, uses } = laidPieces(typed, changes, ['pages', 'uses']);
  const levels = changes.findLast((said) => 'levels' in said)?.levels ?? typed.levels;
  const used = designsUsed(p, at, uses, Array.isArray(levels) ? (levels as string[]) : []);
  return { pages, used };
}

/** What the boxes on the pages of `at` show, worked out from what is said now. */
function readInBoxes(p: Project, at: string): InBoxes {
  const found = new Map<string, { goesOn: boolean; on: Where[] }>();
  const { depth } = p.tree(at);
  const given = p.givenIn(at);
  const put = (said: Readonly<Said>, where: Where) => {
    const name = elementIn(said.carries);
    const id = name === null ? null : (given.get(name) ?? name);
    if (id === null || id === at || !depth.has(id)) return;
    const there = found.get(id) ?? { goesOn: false, on: [] };
    // It goes on where any box has it go on.
    there.goesOn ||= said.same !== true || said.by === 'line';
    there.on.push(where);
    found.set(id, there);
  };
  /** What is said of the boxes on the pages of a design, at either side of the spine. */
  const readDesign = (pages: Said, where: Where, design = where.page) => {
    const boxes = chainOf(pages, design).flatMap((one) =>
      [saidAt(pages, one, 'boxes'), saidAt(pages, one, 'left', 'boxes')].flatMap((of) =>
        isRecord(of) ? Object.keys(of) : [],
      ),
    );
    for (const box of new Set(boxes)) {
      const { both, left } = sidesOf(pages, design, box);
      for (const said of [both, Object.keys(left).length ? { ...both, ...left } : null])
        if (said) put(said, where);
    }
  };
  const readDesigns = (changes: DesignChanges[], within: string | null = null) => {
    const { pages, used } = designsOf(p, at, changes);
    for (const one of used) readDesign(pages, within ? { ...one, by: within } : one);
    return pages;
  };
  const own = p.designSaid(at);
  const pages = readDesigns([own]);
  for (const id of new Set([at, ...p.elementsOfPages()])) {
    if (!depth.has(id)) continue;
    const by = id === at ? null : id;
    // What is said within an element of the pages there.
    if (by && namedInBoxes(p.withinSaid(id)).length) {
      const way = p.pathTo(id);
      const over = way.slice(way.indexOf(at) + 1);
      readDesigns([own, ...over.map((one) => p.withinSaid(one))], by);
    }
    for (const { id: one, on, said } of p.adjustedIn(id)) {
      const where = { page: one, many: false, by };
      if (on === 'box') put(said, where);
      if (on !== 'page' && on !== 'after') continue;
      for (const element of namedInBoxes(said)) put({ carries: { element } }, where);
      // A page of the writer's own that follows the text has a design that no row names.
      const design = on === 'after' && designIn(said);
      if (design) readDesign(pages, where, design);
    }
  }
  // What a page is there with is itself in the text or in a box, by what all of them show.
  const all = new Map([...found.keys()].map((id) => [id, { again: false, gone: false }]));
  const isThere = ({ by }: Where) => {
    const way = by ? p.pathTo(by) : [];
    let is: Standing = 'text';
    for (const id of way.slice(way.indexOf(at) + 1)) is = standsIn(is, id, p.nodes.get(id), all);
    return isPrinted(is);
  };
  return new Map(
    [...found].map(([id, { goesOn, on }]) => {
      const there = on.filter(isThere);
      const isOnMany =
        there.some(({ many }) => many) || new Set(there.map((one) => one.page)).size > 1;
      return [id, { again: !goesOn && isOnMany, gone: !there.length }];
    }),
  );
}

/** What was worked out of the boxes of each element that is typeset, and for what was said then. */
const worked = new WeakMap<Project, Map<string, { said: number; is: InBoxes }>>();

export const inBoxesChanges = {
  /**
   * The names of the elements that boxes show on the pages of `at`, as they are said: also those that something said
   * later has another in the place of. Only the few elements that hold a type or say something of their pages are
   * looked at.
   */
  namedOnPages(this: Project, at: string): Set<string> {
    const out = new Set<string>();
    const { depth } = this.tree(at);
    for (const id of new Set([at, ...this.elementsOfPages()])) {
      if (!depth.has(id)) continue;
      const isSaid = id === at ? ofItsPages : fromWithin;
      for (const [key, value] of this.yNodes.get(id) ?? [])
        if (isSaid(key)) for (const name of namedInBoxes(value, key)) out.add(name);
    }
    return out;
  },

  /**
   * The element that holds what a document type brought for the document of `at`, whatever it is called: of several, the
   * first in the tree; nothing where there is none, as where the type brings nothing, or it was deleted. One in an element
   * that is typeset by itself, or was, is of that.
   */
  ofTypeIn(this: Project, at: string): string | null {
    const is = (id: string) => id !== at && !!this.nodes.get(id)?.ofType && ofWhom(this, id) === at;
    return this.tree(at).sequence.find(is) ?? null;
  },

  /** The elements that a document type gave the document of `at`, by what the type calls each: those in the one that holds them, and of several the first. */
  givenIn(this: Project, at: string): Map<string, string> {
    const out = new Map<string, string>();
    const holds = this.ofTypeIn(at);
    for (const id of holds ? this.tree(holds).sequence : []) {
      const given = this.nodes.get(id)?.given;
      if (given && id !== holds && !out.has(given)) out.set(given, id);
    }
    return out;
  },

  /** *Boxes* of an element that is typeset, whatever it is called: of several, the first in the tree; nothing where it has none. */
  boxesOf(this: Project, at: string): string | null {
    const is = (id: string) => id !== at && !!this.nodes.get(id)?.boxes && ofWhom(this, id) === at;
    return this.tree(at).sequence.find(is) ?? null;
  },

  /** The elements that boxes on the pages of `at` name, by their ids and in the order of the tree. */
  elementsOnPages(this: Project, at: string): string[] {
    const named = this.namedOnPages(at);
    if (!named.size) return [];
    const given = this.givenIn(at);
    const ids = new Set([...named].map((name) => given.get(name) ?? name));
    return this.tree(at).sequence.filter((id) => id !== at && ids.has(id));
  },

  /** The element on whose pages one is: the nearest at or over it that is typeset, which the top always is. */
  pagesOf(this: Project, id: string): string {
    return this.pathTo(id).findLast((one) => !!this.nodes.get(one)?.document.template) ?? PROJECT;
  },

  /**
   * The elements that boxes on the pages of `at`, which is typeset, show, and how: those of the designs that its pages
   * have, and of single pages. Follows what is said of documents and of pages, and not the texts.
   */
  inBoxes(this: Project, at: string): InBoxes {
    const said = this.documentsSaid;
    let all = worked.get(this);
    if (!all) worked.set(this, (all = new Map()));
    let there = all.get(at);
    if (there?.said !== said)
      all.set(at, (there = { said, is: untrack(() => readInBoxes(this, at)) }));
    return there!.is;
  },

  /**
   * Whether what a design of pages says of a box, by its name, holds for many pages of `at`: more designs than one that pages
   * have are based on it, itself among them, and have the box, or one does that comes again.
   */
  isOfMany(this: Project, at: string, design: string, box: string): boolean {
    const { pages, used } = designsOf(this, at, [this.designSaid(at)]);
    const those = used.filter(({ page }) => {
      const { both, left } = sidesOf(pages, page, box);
      return chainOf(pages, page).includes(design) && (!!both || !!Object.keys(left).length);
    });
    return new Set(those.map(({ page }) => page)).size > 1 || those.some(({ many }) => many);
  },

  /** The elements that boxes show on any pages of the project. */
  inAnyBox(this: Project): Set<string> {
    const typeset = this.documentElements().filter((id) => hasBoxes(this, id));
    return new Set(typeset.flatMap((at) => [...this.inBoxes(at).keys()]));
  },

  /** What boxes show is about to be changed, as part of a change: what they show before is kept until that is over. */
  boxesChange(this: Project) {
    if (!before.has(this))
      before.set(
        this,
        untrack(() => this.inAnyBox()),
      );
  },

  /**
   * A change is over: an element that has lost its last box is *Only in boxes* from now on, but where it is that or *Not
   * printed* already, or stands in something that is. Nothing where no change was made of what boxes show.
   */
  boxesChanged(this: Project, origin: unknown) {
    const was = before.get(this);
    if (!was) return;
    before.delete(this);
    untrack(() => {
      const now = this.inAnyBox();
      const lost = [...was].filter(
        (id) =>
          !now.has(id) &&
          this.nodes.has(id) &&
          !this.pathTo(id).some((one) => isWithoutText(this.nodes.get(one))),
      );
      if (!lost.length) return;
      this.transact(() => lost.forEach((id) => this.setOnlyInBoxes(id, true)), origin);
    });
  },
};

/** What the boxes of a project showed before the change that goes on. */
const before = new WeakMap<Project, Set<string>>();
