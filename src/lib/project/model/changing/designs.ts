/**
 * What a document says of its pages (typesetting anew, step 8): what is
 * otherwise than in the design its type gave it, and what was adjusted at
 * one place. These are methods of `Project`, which takes them in (see
 * there).
 *
 * - The design itself is held with the type (`held-types.ts`). What the
 *   writer changes in it is kept by the element that holds the type, each
 *   change by its path in the design (`styles/text/size`) as a value of the
 *   element's own, so that two writers who change different things at once
 *   both have their way, and undo takes back what was changed and nothing
 *   else.
 * - What holds within an element alone, on the pages of what is typeset over
 *   it, is kept by that element in the same way, under keys of its own
 *   (`withinSaid`): an element may be typeset by itself too, and what is said
 *   of its own pages is another thing than what is said within it on those of
 *   the whole. Which of the two is meant is for who knows whose pages are
 *   shown to say (`document/designs.ts`).
 * - An adjustment is kept by the element it was made in, under an id of its
 *   own. Its place in the text follows the letters it was made at through
 *   every change, as the passage of a comment does (`spots.ts`). What is said
 *   of a column, a row or a cell of a table follows that (`table-parts.ts`).
 *
 * Both go with their element wherever it is copied or moved (`portable.ts`).
 */

import * as Y from 'yjs';
import type { AskedIn, DesignChanges, Spot } from '$lib/api/pages';
import { labelOf, type Labelled } from '../schema';
import { newId } from '$lib/util/id';
import type { Project } from '../project.svelte';
import type { NodeRecord } from '../types';
import {
  anchored,
  anchoredThing,
  lengthOf,
  shared,
  sharedAt,
  spotOf,
  standingsOf,
  thingAt,
  type Standings,
} from '../spots';
import { keptByPart, partsIn, saidOfParts, type PartSaid } from '../table-parts';

/**
 * What stands before the path of a change of the design among an element's values, where that is said of the element's own
 * pages and where it holds within the element on the pages of another; and before the id of an adjustment.
 */
export const DESIGN = 'design:';
export const WITHIN = 'within:';
export const ADJUSTED = 'adjust:';

/** Whether a value of an element is of its pages. */
export const isOfPages = (key: string) =>
  key.startsWith(DESIGN) || key.startsWith(WITHIN) || key.startsWith(ADJUSTED);

/** What an adjustment can be made at. */
export const ADJUSTABLE = [
  'paragraph',
  'line',
  'words',
  'space',
  'picture',
  'table',
  'box',
  'page',
  'tie',
  'kept',
  'numbers',
] as const;
export type Adjustable = (typeof ADJUSTABLE)[number];

/** What is said of one place alone, whatever the design says. */
export interface Adjustment {
  on: Adjustable;
  /** Where in the text of the element it is made: from its first letter up to the place after its last. */
  from?: Omit<Spot, 'element'>;
  to?: Omit<Spot, 'element'>;
  /** The box it is made at, by its name in the design. */
  box?: string;
  /**
   * The box is this: one that was drawn on a page, which no design has, and
   * `said` is all of it (`pages/drawn-boxes.ts`). Without a place it goes with what
   * it names.
   */
  drawn?: true;
  /**
   * What is said: settings by name, as a style says them. Of half of a tie (`on: 'tie'`, `crates/pages/src/set/ties.rs`):
   * `tie`, the same in both halves, which are made and let go together; `with`, the element of the other half; `pages:
   * 'same'` where the two stand on the same page and not only on two that face each other; and, of a half without a
   * place, which keeps two elements in step all through, `ways`, some of `numbers`, `paragraphs` and `evenly`. Of a
   * line, `pageEnds: true` ends the page after it. Of where a page began when the pages were kept (`on: 'kept'`, one at
   * the first letter of each page, `crates/pages/src/set/keeping.rs`): `page`, the number it had then.
   */
  said: Record<string, unknown>;
  /** It was asked for in these surroundings, and does nothing in others; else it holds until it is let go. */
  asked?: AskedIn;
}

/** The same with its id, as it is read. */
export interface Adjusted extends Adjustment {
  id: string;
  element: string;
}

/** All that an element says of its pages, in a form that another project can take, and a file hold. */
export interface PagesSaid {
  /** Of its own pages. */
  design?: DesignChanges;
  /** Of what stands in it, on the pages of what is typeset over it. */
  within?: DesignChanges;
  adjusted?: Adjustment[];
}

/**
 * A path of the design with the style of a kind of the writer's own named by
 * the id that `kind` gives it: `styles/<id>`, with what is said of it at a depth,
 * `styles/<id>-2`, and of its sign, `styles/<id>-sign`. An id has no hyphen in it.
 */
export function kindRenamed(path: string, kind: (id: string) => string): string {
  return path.replace(/^styles\/([^/-]+)/, (_, id: string) => `styles/${kind(id)}`);
}

/** What a file or another program says of the pages of an element, as an element can hold it; nothing where there is nothing. */
export function cleanPagesSaid(value: unknown): PagesSaid | null {
  if (!record(value)) return null;
  const design = record(value.design) ? plain(value.design) : {};
  const within = record(value.within) ? plain(value.within) : {};
  const adjusted = (Array.isArray(value.adjusted) ? value.adjusted : []).filter(
    (a): a is Adjustment => record(a) && record(a.said) && ADJUSTABLE.some((on) => on === a.on),
  );
  return saidOf(design, within, plain(adjusted));
}

function saidOf(
  design: DesignChanges,
  within: DesignChanges,
  adjusted: Adjustment[],
): PagesSaid | null {
  const out: PagesSaid = {
    ...(Object.keys(design).length ? { design } : {}),
    ...(Object.keys(within).length ? { within } : {}),
    ...(adjusted.length ? { adjusted } : {}),
  };
  return Object.keys(out).length ? out : null;
}

/** As the document holds it: the ends as places that follow their letters. */
interface Held extends Omit<Adjustment, 'from' | 'to'> {
  from?: Uint8Array;
  to?: Uint8Array;
  /** It is made at a thing that has no letters, as a picture or a table is, and not at what is said of that. */
  thing?: true;
  /** It is made at the name of the element as a whole, of which there is one, whatever it is or comes to be. */
  name?: true;
  /** Of a table: what is said of its columns, its rows and its cells, which is not in `said`. */
  parts?: PartSaid[];
}

/** The name of an element as a whole, and not some letters of it. */
const isOfName = ({ on, from }: Pick<Adjustment, 'on' | 'from'>) =>
  on === 'paragraph' && from?.steps.length === 1 && from.steps[0] === 'name';

/** What is said of the number of a name: whether it has one, and how that is written. */
const OF_NUMBER: readonly string[] = ['numbered', 'sign'];
const withoutNumber = (said: Adjustment['said']) =>
  Object.fromEntries(Object.entries(said).filter(([name]) => !OF_NUMBER.includes(name)));

/** Keeps what is said of the name of an element alone, in the place of an adjustment of it where one is given, which goes where nothing is said. */
function keepOfName(p: Project, element: string, said: Adjustment['said'], id?: string) {
  if (Object.keys(said).length)
    p.adjust(element, { on: 'paragraph', from: { steps: ['name'], at: 0 }, said }, id);
  else if (id) p.letAdjustmentGo(element, id);
}

const plain = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** The same, where the elements that boxes carry are called what they are here: `is` where it is said itself what one carries. */
export function pointed<T>(value: T, point: (id: string) => string, is = false): T {
  if (Array.isArray(value)) return value.map((of: unknown) => pointed(of, point)) as T;
  if (!record(value)) return value;
  const of = Object.entries(value).map(([name, one]): [string, unknown] => [
    name,
    is && name === 'element' && typeof one === 'string'
      ? point(one)
      : pointed(one, point, name === 'carries'),
  ]);
  return Object.fromEntries(of) as T;
}

/** What an element keeps under a key of what it says of its pages, where the elements that boxes carry are called what they are here. */
export function keptPointed(key: string, value: unknown, point: (id: string) => string): unknown {
  // With the places in the text as they are kept.
  if (key.startsWith(ADJUSTED))
    return record(value) ? { ...value, said: pointed(value.said, point) } : value;
  return pointed(value, point, key.endsWith('/carries'));
}

const partsOf = (p: Project, element: string) => ({
  title: p.fragment(element, 'title'),
  body: p.fragment(element, 'body'),
});

/** What has a label, by the name of its node in the text. */
const LABELLED: Record<string, Labelled> = {
  figure: 'figure',
  tabular: 'table',
  equation: 'equation',
};

/** The image, the table or the formula at the end of a way in the text of an element; nothing where there is none. */
function labelledAt(p: Project, element: string, steps: Spot['steps']): Y.XmlElement | null {
  const there = sharedAt(partsOf(p, element), { steps });
  const node = there && !there.text ? there.node : null;
  return node instanceof Y.XmlElement && Object.hasOwn(LABELLED, node.nodeName) ? node : null;
}

const attributesOf = (node: Y.XmlElement) => ({
  label: node.getAttribute('label') as unknown,
  numbered: node.getAttribute('numbered') as unknown,
});

/** An adjustment as the document is to hold it, part of the change that puts it there; nothing where its place is not there. */
function held(p: Project, element: string, a: Adjustment): Held | null {
  const { from, to, ...rest } = a;
  const out: Held = plain(rest);
  if (isOfName(a)) return { ...out, name: true };
  for (const end of ['from', 'to'] as const) {
    const spot = a[end];
    if (!spot) continue;
    const there = sharedAt(partsOf(p, element), spot);
    if (!there) return null;
    if (!there.text) out.thing = true;
    if (a.on === 'table' && end === 'from' && there.node instanceof Y.XmlElement) {
      const { said, parts } = keptByPart(there.node, out.said);
      out.said = said;
      if (parts.length) out.parts = parts;
    }
    out[end] = Y.encodeRelativePosition(
      there.text ? anchored(there.node, spot.at, end === 'to') : anchoredThing(there.node),
    );
  }
  return out;
}

/** What an adjustment says of the parts of its table: by what they are called now, and what is of those that are gone. */
function ofParts(p: Project, value: Record<string, unknown>): ReturnType<typeof saidOfParts> {
  const parts = partsIn(value.parts);
  const table = parts.length ? thingAt(p.doc, value.from) : null;
  return table instanceof Y.XmlElement ? saidOfParts(table, parts) : { said: {}, gone: parts };
}

function read(
  p: Project,
  element: string,
  id: string,
  value: unknown,
  standings?: Standings,
): Adjusted | null {
  if (!record(value) || !record(value.said)) return null;
  const on = ADJUSTABLE.find((a) => a === value.on);
  if (!on) return null;
  const parts = partsOf(p, element);
  const spot = (at: unknown) => {
    if (!(at instanceof Uint8Array)) return null;
    try {
      const place = Y.decodeRelativePosition(at);
      const now = spotOf(p.doc, parts, place, value.thing === true, standings);
      return now && { steps: now.place, at: now.at };
    } catch {
      return null;
    }
  };
  const from = value.name === true ? { steps: ['name' as const], at: 0 } : spot(value.from);
  const to = spot(value.to);
  // What it was made at is gone from the text.
  if (value.from && !from) return null;
  const said = { ...plain(value.said), ...plain(ofParts(p, value).said) };
  // All that it was made at in the table is.
  if (value.parts && !Object.keys(said).length) return null;
  return {
    id,
    element,
    on,
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(typeof value.box === 'string' ? { box: value.box } : {}),
    ...(value.drawn === true ? { drawn: true as const } : {}),
    said,
    ...(record(value.asked) ? { asked: plain(value.asked) as unknown as AskedIn } : {}),
  };
}

/**
 * What an adjustment says of parts of its table that are gone, which stays with it when the rest is
 * said otherwise or let go: the column may come back, where someone else took it out and undoes that.
 */
const goneOf = (p: Project, value: unknown): PartSaid[] =>
  record(value) && value.parts ? plain(ofParts(p, value).gone) : [];

/** What an element says by path, under keys that begin with `under`. Reactive, as what else is read of an element. */
function changesSaid(p: Project, element: string, under: string): DesignChanges {
  void p.nodes.get(element);
  const out: DesignChanges = {};
  for (const [key, value] of p.yNodes.get(element) ?? [])
    if (key.startsWith(under)) out[key.slice(under.length)] = plain(value);
  return out;
}

/** Has an element say something by path under such keys; what is nothing (`undefined`) is let go. */
function sayChanges(p: Project, element: string, under: string, changes: Record<string, unknown>) {
  const n = p.yNodes.get(element);
  if (!n) return;
  const differ = Object.entries(changes).filter(([path, value]) => {
    const key = under + path;
    if (value === undefined) return n.has(key);
    return !n.has(key) || JSON.stringify(n.get(key)) !== JSON.stringify(value);
  });
  if (!differ.length) return;
  p.transact(() => {
    for (const [path, value] of differ)
      if (value === undefined) n.delete(under + path);
      else n.set(under + path, plain(value));
  });
}

/** What was adjusted in each element, as it was when the element was last read: a record is made anew with every change of it. */
const adjusted = new WeakMap<NodeRecord, readonly Adjusted[]>();

export const designChanges = {
  /** What an element says of its own pages otherwise than the design it holds, by path. */
  designSaid(this: Project, element: string): DesignChanges {
    return changesSaid(this, element, DESIGN);
  },

  /**
   * Says something of the design an element holds otherwise than it has it,
   * by its path; what is nothing (`undefined`) is let go, and is then as the
   * design has it. Null is a value: in the design of a page it lets a box go.
   */
  sayDesign(this: Project, element: string, changes: Record<string, unknown>) {
    sayChanges(this, element, DESIGN, changes);
  },

  /** What is said to hold within an element, on the pages of what is typeset over it, by path. */
  withinSaid(this: Project, element: string): DesignChanges {
    return changesSaid(this, element, WITHIN);
  },

  /** Says something that holds within an element, as `sayDesign` says it of all that is typeset. */
  sayWithin(this: Project, element: string, changes: Record<string, unknown>) {
    sayChanges(this, element, WITHIN, changes);
  },

  /** Lets go of all that an element says of its own pages otherwise than the design has it, as part of a change of the writer's. */
  letDesignGo(this: Project, element: string) {
    const paths = Object.keys(this.designSaid(element));
    this.sayDesign(element, Object.fromEntries(paths.map((path) => [path, undefined])));
  },

  /** What was adjusted in an element, with the places where that is now; not what was made at a text that is gone. */
  adjustmentsOf(this: Project, element: string): Adjusted[] {
    void this.nodes.get(element);
    const out: Adjusted[] = [];
    // The text is gone through once for all of them.
    const standings = standingsOf(partsOf(this, element));
    for (const [key, value] of this.yNodes.get(element) ?? []) {
      if (!key.startsWith(ADJUSTED)) continue;
      const one = read(this, element, key.slice(ADJUSTED.length), value, standings);
      if (one) out.push(one);
    }
    return out.sort((a, b) => (a.id < b.id ? -1 : 1));
  },

  /**
   * The same, worked out once for as long as the element is as it is: for what reads it at every
   * making of the pages, and not for a change that goes on.
   */
  adjustedIn(this: Project, element: string): readonly Adjusted[] {
    const record = this.nodes.get(element);
    if (!record) return [];
    let found = adjusted.get(record);
    if (!found) adjusted.set(record, (found = this.adjustmentsOf(element)));
    return found;
  },

  /** How long a text of an element is, as the pages count it; nothing of what is no text, or is not there. */
  lengthOfText(this: Project, element: string, steps: Spot['steps']): number | null {
    const there = sharedAt(partsOf(this, element), { steps });
    return there?.text ? lengthOf(shared, there.node) : null;
  },

  /** Adjusts something in an element, in place of the adjustment of an id where one is given. Returns the id; nothing where the place is not there. */
  adjust(this: Project, element: string, adjustment: Adjustment, id = newId()): string | null {
    const n = this.yNodes.get(element);
    if (!n) return null;
    return this.transact(() => {
      const value = held(this, element, adjustment);
      if (!value) return null;
      const gone = goneOf(this, n.get(ADJUSTED + id));
      if (gone.length) value.parts = [...(value.parts ?? []), ...gone];
      n.set(ADJUSTED + id, value);
      return id;
    });
  },

  /** Whether the name of an element is said to have a number, or to have none, whatever the document says; nothing where neither is. */
  numberedSaid(this: Project, element: string): boolean | null {
    const said = this.adjustedIn(element).findLast(
      (one) => isOfName(one) && 'numbered' in one.said,
    );
    return said ? said.said.numbered === true : null;
  },

  /**
   * Says of the names of elements that each has a number, or none, whatever the document says; with
   * nothing, no longer says it. It is what is said of the number of a name on the pages, for it
   * alone, and there is one of it: what else was adjusted of the name stays.
   */
  sayNumbered(this: Project, ids: readonly string[], numbered: boolean | null) {
    this.transact(() => {
      for (const id of ids) {
        const all = this.adjustmentsOf(id).filter(isOfName);
        const says = (one: Adjusted) => OF_NUMBER.some((name) => name in one.said);
        const last = all.findLast(says) ?? all.at(-1);
        // Several may say it, where two have written at once: one is left that does.
        for (const one of all.filter((one) => one !== last && says(one)))
          keepOfName(this, id, withoutNumber(one.said), one.id);
        const { sign } = last?.said ?? {};
        const now = {
          ...withoutNumber(last?.said ?? {}),
          ...(numbered === null ? {} : { numbered }),
          // How it is written stays with a number that stays.
          ...(numbered && sign !== undefined ? { sign } : {}),
        };
        keepOfName(this, id, now, last?.id);
      }
    });
  },

  /**
   * The label that an image, a table or a formula of an element says of itself, found by the way to
   * it as the pages have it: null where it is as is said for all of its kind, empty for none, and
   * undefined where there is none such there. It is kept in the text, as the panel of it in the
   * text says it, and not as an adjustment.
   */
  labelSaid(this: Project, element: string, steps: Spot['steps']): string | null | undefined {
    void this.nodes.get(element);
    const node = labelledAt(this, element, steps);
    return node ? labelOf(attributesOf(node), LABELLED[node.nodeName]) : undefined;
  },

  /** Says the label of an image, a table or a formula of an element, found as `labelSaid` finds it; with null it is as for all. */
  sayLabel(this: Project, element: string, steps: Spot['steps'], label: string | null) {
    const node = labelledAt(this, element, steps);
    if (!node || labelOf(attributesOf(node), LABELLED[node.nodeName]) === label) return;
    this.transact(() => {
      if (label === null) node.removeAttribute('label');
      else node.setAttribute('label', label);
      // How an earlier version said it is said no more.
      node.removeAttribute('numbered');
    });
  },

  /** All that an element says of its pages, to be taken elsewhere; nothing where it says nothing. */
  pagesSaid(this: Project, element: string): PagesSaid | null {
    const adjusted = this.adjustmentsOf(element).map(({ id: _id, element: _of, ...rest }) => rest);
    return saidOf(this.designSaid(element), this.withinSaid(element), adjusted);
  },

  /**
   * Has an element say of its pages what another said, once it has the text of that: part of the
   * change that makes it. `point` gives the id that an element named in it has here, and `kind`
   * that of a kind of paragraph or of words of the writer's own, whose look is said by its id.
   */
  takePages(
    this: Project,
    element: string,
    said: PagesSaid,
    point: (id: string) => string,
    kind: (id: string) => string = (id) => id,
  ) {
    const n = this.yNodes.get(element);
    if (!n) return;
    for (const [under, changes] of [
      [DESIGN, said.design],
      [WITHIN, said.within],
    ] as const)
      for (const [path, value] of Object.entries(changes ?? {})) {
        // The pages of one element, which are said of it by its id; and the style of a kind, by its.
        const there = kindRenamed(
          path.replace(/^(uses\/#)([^/]+)/, (_, uses, id) => uses + point(id)),
          kind,
        );
        n.set(under + there, pointed(value, point, path.endsWith('/carries')));
      }
    for (const one of said.adjusted ?? []) {
      const now = pointed(one.said, point);
      // Half of a tie names the element of the other half: its copy, where that was copied with it. Else
      // it names the one it named, and ties nothing where that is not in this document.
      if (one.on === 'tie' && typeof now.with === 'string') now.with = point(now.with);
      const value = held(this, element, { ...one, said: now });
      if (value) n.set(ADJUSTED + newId(), value);
    }
  },

  /** Lets an adjustment go. */
  letAdjustmentGo(this: Project, element: string, id: string) {
    const n = this.yNodes.get(element);
    if (!n?.has(ADJUSTED + id)) return;
    const value = n.get(ADJUSTED + id) as Held;
    const gone = goneOf(this, value);
    this.transact(() => {
      if (gone.length) n.set(ADJUSTED + id, { ...value, said: {}, parts: gone });
      else n.delete(ADJUSTED + id);
    });
  },
};
