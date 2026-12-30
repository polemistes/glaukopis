/**
 * The kinds of paragraph and of words that a document has: those that its design says a name of (`kinds/<id>` in it), and
 * those of the writer's own, which the project keeps for all its documents, each with what the design of this document says
 * of it. The document of an element is that of the
 * nearest typeset one at or over it, as everywhere (`Project.pagesOf`), and its design what its type gave it, with what the
 * document says otherwise laid over that.
 *
 * It is asked while the elements themselves are being read, since a text is read by which of its paragraphs are draft notes
 * and which print a sign though they have no words, as a break does. So it goes by what the shared document holds, and not by the records that are made of that. What reads
 * texts in a thread of its own, as the search does, brings this file there (`changing/numberings-moved.ts`): nothing in it is
 * of the window. Who has a project asks by it (`kindsAt`). Who has a shared document alone, as it is or as it was at a moment, has
 * the same list made of that (`kindsIn`).
 *
 * An element that is typeset by itself is also a part of the document that it stands in. On the pages of that its text is read
 * by the kinds of that, and a kind that only the element's own document has is there as this has it (`kindsOn`).
 *
 * **The list of a document is one object for as long as nothing that it is made of is another**: whoever counts and draws goes
 * by that, and would do all of it anew at every keystroke for a list that was made at each asking.
 */

import type { KindFamily, OwnKind } from '$lib/api/documents';
import type { DesignChanges } from '$lib/api/pages';
import { DESIGN } from './changing/designs';
import { HELD_TYPE, heldTypeOf, type HeldType } from './changing/held-types';
import { ordinaryIn, ordinaryKind, pointOf, type BasedKind } from './families';
import { isRecord, laidPieces, type Said } from './page-designs';
import type { Project } from './project.svelte';
import { isWithoutText } from './standing';
import type { Tree } from './tree';
import { PROJECT, type DocumentSettings } from './types';

/** An element as a shared document holds it, or held it at a moment: what it says, each by its key. */
export interface ElementSaid {
  keys(): Iterable<string>;
  get(key: string): unknown;
}

/** Each element of a project as it is held, by its id; nothing for one that is not there. */
type Elements = (id: string) => ElementSaid | undefined;

/** A kind in the list of a document, with what the look of it tells that is asked where texts are read. */
export type KindThere = OwnKind & Pick<BasedKind, 'sign'>;

/** What a document says of its kinds: the type that it holds, and what it says of them otherwise than the design of that. */
interface SaidOfKinds {
  held: Pick<HeldType, 'design'> | null;
  changes: DesignChanges;
}

/** What the kinds of a document were made of, and what was made. */
interface Had extends SaidOfKinds {
  /** How often the documents of the project had said something, when it was last seen that this holds (`documentsSaid`). */
  said: number;
  /** The writer's own. */
  own: readonly OwnKind[];
  kinds: readonly KindThere[];
  ordinary: string;
}

/** Those of the documents that were asked about, by the element that each is typeset from. */
const had = new WeakMap<Project, Map<string, Had>>();

/** What a text has that is in no project. */
const NONE: readonly KindThere[] = [];

/** The type that an element says it is typeset by, as the shared document holds it. */
const typeSaid = (node: ElementSaid | undefined) =>
  (node?.get('document') as DocumentSettings | undefined)?.template;

/** The element whose document another is in; the top for one that is not there. */
function typesetFrom({ parent }: Pick<Tree, 'parent'>, elements: Elements, element: string) {
  for (let at: string | null | undefined = element; at; at = parent.get(at))
    if (typeSaid(elements(at))) return at;
  return PROJECT;
}

/** What a document says that its kinds go by: also the sign that a style has, and which one that is based on. */
const isOfKinds = (path: string) =>
  /^(kinds(\/|$)|ordinary$|styles(\/[^/]+(\/(sign|based))?)?$)/.test(path);

/** What an element that is typeset says of the kinds of its document. */
function saidOfKinds(node: ElementSaid | undefined): SaidOfKinds {
  const type = typeSaid(node);
  const holds = heldTypeOf(node?.get(HELD_TYPE));
  const changes: DesignChanges = {};
  for (const key of node?.keys() ?? [])
    if (key.startsWith(DESIGN) && isOfKinds(key.slice(DESIGN.length)))
      changes[key.slice(DESIGN.length)] = node?.get(key);
  // What it holds is of another type than it says, until it is given that.
  return { held: !type || holds?.type.id === type ? holds : null, changes };
}

const saysTheSame = (one: DesignChanges, other: DesignChanges) => {
  const paths = Object.keys(one);
  return (
    paths.length === Object.keys(other).length && paths.every((path) => one[path] === other[path])
  );
};

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** What a design says of a kind beside its name and what it is based on; nothing where it says none of that. */
function settingsSaid(said: unknown): Pick<OwnKind, 'printed' | 'asWritten'> | null {
  if (!isRecord(said)) return null;
  const { printed, asWritten } = said;
  const out = {
    ...(typeof printed === 'boolean' ? { printed } : {}),
    ...(typeof asWritten === 'boolean' ? { asWritten } : {}),
  };
  return Object.keys(out).length ? out : null;
}

/**
 * What a kind is of, by the two menus that a design has it stand in: any kind can be given to a paragraph or to some words, and
 * one is of words alone where it stands in the menu of those and not in that of paragraphs. Nothing where neither is said.
 */
function familySaid(said: Said): KindFamily | null {
  if (typeof said.menu !== 'boolean' && typeof said.wordsMenu !== 'boolean') return null;
  return said.wordsMenu === true && said.menu !== true ? 'words' : 'paragraph';
}

/** A kind as a design says it, by its id; nothing where the design says no name of it, which is what makes it be there. */
function kindOfDesign(id: string, said: unknown): KindThere[] {
  if (!isRecord(said) || !text(said.name)) return [];
  return [
    {
      id,
      name: text(said.name),
      family: familySaid(said) ?? 'paragraph',
      basedOn: text(said.basedOn),
      ...settingsSaid(said),
    },
  ];
}

/**
 * The sign that a paragraph of a kind prints where it has no words: the style of the kind says one, or the nearest that
 * says any of those that it is based on, as the pages have it (`Design::chain`); nothing where that is none. `basisOf` tells
 * what a kind is based on whose style does not say it.
 */
function signsIn(styles: Said, basisOf: (id: string) => string): (id: string) => string {
  return (id) => {
    const seen = new Set<string>();
    for (let at = id; at && !seen.has(at);) {
      seen.add(at);
      const style = styles[at];
      const { sign, based } = isRecord(style) ? style : {};
      if (typeof sign === 'string') return sign.trim();
      at = at === ALL_ARE_BASED_ON ? '' : text(based) || basisOf(at) || ALL_ARE_BASED_ON;
    }
    return '';
  };
}

/** The style that every other is based on in the end. */
const ALL_ARE_BASED_ON = 'text';

/** The kinds that a design says, and after them those of `own` that it does not say itself: of a type, by the design that it gives. */
export const kindsOfDesign = (design: Said, own: readonly OwnKind[] = []): readonly KindThere[] =>
  made(own, { held: { design }, changes: {} }).kinds;

/** What there is of kinds in a document, made of the writer's own, as much of each as is known, and what the document says. */
function made<Own extends BasedKind>(
  own: readonly Own[],
  { held, changes }: SaidOfKinds,
): { kinds: readonly (Own | KindThere)[]; ordinary: string } {
  const design: Said = held?.design ?? {};
  const { kinds: said, styles } = laidPieces(design, [changes], ['kinds', 'styles']);
  const ofDesign = Object.entries(said).flatMap(([id, one]) => kindOfDesign(id, one));
  const ids = new Set(ofDesign.map(({ id }) => id));
  // A kind of the writer's own has its name, and what it is based on, from the project, and all else as this document says it.
  let isSaid = false;
  const ofOwn = own
    .filter(({ id }) => !ids.has(id))
    .map((kind): Own => {
      const its = said[kind.id];
      const family = isRecord(its) ? familySaid(its) : null;
      const more = {
        ...settingsSaid(its),
        ...(family && family !== kind.family ? { family } : {}),
      };
      if (!Object.keys(more).length) return kind;
      isSaid = true;
      return { ...kind, ...more };
    });
  const all: readonly (Own | KindThere)[] = ids.size || isSaid ? [...ofDesign, ...ofOwn] : own;
  const signOf = signsIn(styles, (id) => all.find((kind) => kind.id === id)?.basedOn?.trim() ?? '');
  // What is said to be nothing is not as the type has it, but said by nobody.
  const ordinary = text('ordinary' in changes ? changes.ordinary : design.ordinary);
  let isMore = false;
  const kinds = all.map((kind) => {
    // A point has its sign whether it has words or not.
    const sign = pointOf(kind.id, all) ? '' : signOf(kind.id);
    const isOrdinary = kind.id === ordinary && ordinary !== ordinaryKind();
    if (!sign && !isOrdinary) return kind;
    isMore = true;
    return { ...kind, ...(sign ? { sign } : {}), ...(isOrdinary ? { ordinary: true } : {}) };
  });
  return { kinds: isMore ? kinds : all, ordinary: ordinaryIn(kinds) };
}

/**
 * What there is of kinds in the document of an element. Reactive: what documents say is followed, with the shape of the tree,
 * and so are the writer's own kinds, but no text.
 */
function hadAt(p: Project, element: string): Had {
  const [said, own] = [p.documentsSaid, p.passageKinds];
  const elements: Elements = (id) => p.yNodes.get(id);
  const at = typesetFrom(p.tree(), elements, element);
  let all = had.get(p);
  if (!all) had.set(p, (all = new Map()));
  const was = all.get(at);
  if (was?.said === said && was.own === own) return was;
  const saying = saidOfKinds(elements(at));
  if (was?.own === own && was.held === saying.held && saysTheSame(was.changes, saying.changes)) {
    was.said = said;
    return was;
  }
  const now: Had = { said, own, ...saying, ...made(own, saying) };
  // What was said beside it may have changed nothing of the kinds.
  if (was?.own === own && JSON.stringify(was.kinds) === JSON.stringify(now.kinds))
    now.kinds = was.kinds;
  all.set(at, now);
  return now;
}

/**
 * The kinds of the document that an element is of: those of its design, and after them those of the writer's own that the
 * design does not say itself. Where the design says none they are the writer's own, the very list that the project has. A
 * text in no project has none.
 */
export const kindsAt = (project: Project | null, element: string): readonly KindThere[] =>
  project ? hadAt(project, element).kinds : NONE;

/** What the documents that an element stands in on the pages of another have besides the kinds of that, and all of them. */
interface Joined {
  /** The lists that it was made of: that of the document whose pages they are, and then from the inside outwards. */
  of: readonly (readonly KindThere[])[];
  lacked: readonly KindThere[];
  kinds: readonly KindThere[];
}

/** Those that were asked about, by the element whose pages they are and the innermost that is typeset on them. */
const joined = new WeakMap<Project, Map<string, Joined>>();

function joinedOn(project: Project, at: string, element: string): Joined | null {
  const { parent } = project.tree();
  const inner: string[] = [];
  let up: string | null | undefined = element;
  for (; up && up !== at; up = parent.get(up)) if (typeSaid(project.yNodes.get(up))) inner.push(up);
  // One that is not under it is on none of its pages.
  if (!up || !inner.length) return null;
  const of = [at, ...inner].map((id) => kindsAt(project, id));
  let all = joined.get(project);
  if (!all) joined.set(project, (all = new Map()));
  const key = `${at} ${inner[0]}`;
  const was = all.get(key);
  if (was?.of.length === of.length && of.every((kinds, n) => kinds === was.of[n])) return was;
  const [whole, ...lists] = of;
  const ids = new Set(whole.map(({ id }) => id));
  const lacked = lists.flat().filter(({ id }) => !ids.has(id) && !!ids.add(id));
  const now = { of, lacked, kinds: lacked.length ? [...whole, ...lacked] : whole };
  all.set(key, now);
  return now;
}

/**
 * The kinds that the document whose pages are those of `at` has not, and an element on them has, since it is, or stands in,
 * one that is typeset by itself: each as the innermost of the documents between the two that has it says it.
 */
export const kindsLacked = (project: Project, at: string, element: string): readonly KindThere[] =>
  joinedOn(project, at, element)?.lacked ?? NONE;

/**
 * The kinds by which the text of an element is read on the pages of `at`: those of the document that these are of, and after
 * them what it lacks of the kinds of the element's own (`kindsLacked`). Where it lacks none they are the very list of that
 * document. But where a box shows an element that is typeset by itself, that and all under it is a text of its own on
 * the pages, set by its own design, and is read by its own kinds alone.
 */
export function kindsOn(project: Project, at: string, element: string): readonly KindThere[] {
  const way = project.pathTo(element);
  const boxes = project.inBoxes(project.pagesOf(at));
  let shown: string | null = null;
  for (const id of boxes.size ? way.slice(way.indexOf(at) + 1) : []) {
    const node = project.node(id);
    // What a box shows of something that is in no running text stands by itself.
    if (isWithoutText(node)) shown = null;
    if (boxes.has(id) && node?.document.template) shown = id;
  }
  return shown
    ? kindsAt(project, shown)
    : (joinedOn(project, at, element)?.kinds ?? kindsAt(project, at));
}

/** The ordinary kind of the document that an element is of: what a paragraph of it is where nothing else is said. */
export const ordinaryKindAt = (project: Project | null, element: string): string =>
  project ? hadAt(project, element).ordinary : ordinaryKind();

/**
 * The same of a shared document alone, as it is or as it was at a moment, for who has no project: the search through what is
 * on the disk, and the history. It is made of the writer's own kinds there, with as much of each as the caller goes by, the
 * tree, and each element as it is held. What it gives answers for every element of that state, and makes the list of a document once.
 */
export function kindsIn<Own extends BasedKind>(
  own: readonly Own[],
  tree: Pick<Tree, 'parent'>,
  elements: Elements,
): (element: string) => readonly (Own | KindThere)[] {
  const all = new Map<string, readonly (Own | KindThere)[]>();
  return (element) => {
    const at = typesetFrom(tree, elements, element);
    let kinds = all.get(at);
    if (!kinds) all.set(at, (kinds = made(own, saidOfKinds(elements(at))).kinds));
    return kinds;
  };
}
