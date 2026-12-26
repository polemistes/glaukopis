/**
 * The levels and the other parts of the document an element stands in, as its
 * design has them (`levels.md` of the typesetting): each by an id that is never
 * shown and never read as a word, and called what the writer calls it, which is
 * for showing alone. What an element is set as (`as`) is one of these ids; what
 * it is in the document the core tells (`DesignNumbers.is`), and nothing here
 * works it out. A part of the writer's own is added to the document's design
 * with an id that is made up.
 */

import { saidIn } from './design-paths';
import { designOf, designWithin } from './designs';
import { inLanguage } from './words';
import { typesetAt, typesetOver } from './documents.svelte';
import { term } from '$lib/i18n';
import { newId } from '$lib/util/id';
import type { Project } from '$lib/project/model/project.svelte';
import { partSpec } from '$lib/project/model/parts';

/** What lists something else, by its id, as a contents does: it is in a contents only where that is said of itself. */
const LISTS: ReadonlySet<string> = new Set(['contents', 'list-of-figures', 'list-of-tables']);
export const isList = (id: string): boolean => LISTS.has(id);

/** A level or an other part of a document, by its id, with what it is called. */
export interface Level {
  id: string;
  /**
   * What the writer calls it, where a word after `@` is one of the language of the document; where nothing is said, the word that comes with it
   * in the language of the document (*Chapter*, *Kapittel*), else its id.
   */
  called: string;
}

/** The levels and other parts of a document. */
export interface Levels {
  levels: Level[];
  others: Level[];
  /** What an id is called, of a level, an other part, or any other id. */
  called: (id: string) => string;
  /** Whether the document has it, as a level or an other part. */
  has: (id: string) => boolean;
  /** Of an other part, the level it is like, where it says one that the document has. */
  like: (id: string) => string | undefined;
}

const ids = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === 'string' && !!id.trim()))]
    : [];

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/**
 * What the design of the document of `at` comes to at a path: what the writer
 * says laid over what the type has, a record key by key. With an element, as
 * it holds within that on those pages.
 */
export function designReader(
  project: Project,
  at: string,
  element = at,
): (path: string) => unknown {
  const { design, changes } =
    element === at ? designOf(project, at) : designWithin(project, at, element);
  return (path) => {
    let value: unknown = path
      .split('/')
      .reduce<unknown>((on, step) => (isRecord(on) ? on[step] : undefined), design);
    for (const said of changes ?? []) {
      const now = saidIn(said, path);
      if (now === undefined) continue;
      value = isRecord(now) && isRecord(value) ? { ...value, ...now } : now;
    }
    return value;
  };
}

/**
 * What an id is called where its design says nothing of it, for showing alone:
 * the word of the part of the catalogue in the language of the interface
 * (*Abstract*); else the word that comes with the id in the language of the
 * document (*Kapittel*), where documents have one; else the id.
 */
const calledByDefault = (id: string, language: string | undefined) =>
  partSpec(id)?.label() ?? (/^[a-z-]+$/.test(id) ? term(language, `document-${id}`) : null) ?? id;

/** The levels and other parts of the document of `at`, as its design has them. Reactive, as the design is. */
export function levelsAt(project: Project, at: string): Levels {
  const read = designReader(project, at);
  const of = (id: string): Record<string, unknown> => {
    const one = read(`parts/${id}`);
    return isRecord(one) ? one : {};
  };
  const { language } = project.documentOf(at).settings;
  const called = (id: string) =>
    inLanguage(text(of(id).called), language) || calledByDefault(id, language);
  const levelIds = ids(read('levels'));
  const otherIds = ids(read('others')).filter((id) => !levelIds.includes(id));
  return {
    levels: levelIds.map((id) => ({ id, called: called(id) })),
    others: otherIds.map((id) => ({ id, called: called(id) })),
    called,
    has: (id) => levelIds.includes(id) || otherIds.includes(id),
    like: (id) => {
      const like = text(of(id).like);
      return levelIds.includes(like) ? like : undefined;
    },
  };
}

/** What an element is in a document, in a word: *Chapter*, *Abstract*. */
export interface Is {
  /** The id of the level or the other part. */
  id: string;
  word: string;
  /** Whether the writer set it as that: else it is so by where it stands. */
  said: boolean;
}

/**
 * What an element is in the document of `at`, as the core has told it, called
 * as its design calls it; set by hand where it is what the writer set it as.
 * Nothing of one that is neither a level nor an other part. `levels` are those
 * of the document, where it is asked of many elements.
 */
export function whatIs(
  project: Project,
  at: string,
  id: string,
  told: Readonly<Record<string, string>>,
  levels?: Levels,
): Is | null {
  const is = told[id];
  if (!is) return null;
  const word = (levels ?? levelsAt(project, at)).called(is);
  return { id: is, word, said: project.node(id)?.as === is };
}

/**
 * What an element would be by its place alone, among the levels of its
 * document: the level under that of what it stands under, the first under the
 * top of the document, the last where it is deeper. `is` is what the core told
 * each element is. Nothing in a document without levels.
 */
export function levelByPlace(
  project: Project,
  at: string,
  id: string,
  is: Readonly<Record<string, string>>,
  levels: Levels = levelsAt(project, at),
): Level | null {
  if (!levels.levels.length) return null;
  const last = levels.levels.length - 1;
  const index = (of: string): number => levels.levels.findIndex((level) => level.id === of);
  /** The place among the levels of what stands under an element, as the core settles it (`order.rs`). */
  const under = (element: string): number => {
    const parent = project.tree().parent.get(element);
    if (element === at || !parent) return 0;
    const said = is[element];
    const level = said ? index(said) : -1;
    if (level >= 0) return level + 1;
    const like = said ? levels.like(said) : undefined;
    return like ? index(like) + 1 : under(parent) + 1;
  };
  const parent = project.tree().parent.get(id);
  return levels.levels[Math.min(parent ? under(parent) : 0, last)] ?? null;
}

/**
 * Adds a part of the writer's own to the design of the document of `at`, called
 * as they say, with an id that is made up: among the other parts, last. Part of
 * the change of the caller's. Returns its id; nothing without a name.
 */
export function addOwnPart(project: Project, at: string, called: string): string | null {
  const name = called.replace(/\s+/g, ' ').trim();
  if (!name) return null;
  const id = newId();
  const others = ids(designReader(project, at)('others'));
  project.sayDesign(typesetAt(project, at), {
    others: [...others, id],
    [`parts/${id}/called`]: name,
  });
  return id;
}

/**
 * Adds a part that comes with Glaukopis to the design of the document of `at`,
 * last among its other parts, where it has not that id: an element set as one
 * that the design has not would else be set as nothing. Part of the change of
 * the caller's.
 */
export function addCataloguePart(project: Project, at: string, id: string) {
  if (!partSpec(id) || levelsAt(project, at).has(id)) return;
  const others = ids(designReader(project, at)('others'));
  project.sayDesign(typesetAt(project, at), { others: [...others, id] });
}

/** A part of the writer's own as it goes with elements to another document. */
export interface CarriedPart {
  id: string;
  called: string;
  /** The level it is like, by its id. */
  like?: string;
}

/** The parts of the writer's own that these elements are set as, once each, of the document that each is a part of. */
export function ownPartsOf(project: Project, ids: Iterable<string>): CarriedPart[] {
  const out = new Map<string, CarriedPart>();
  for (const id of ids) {
    const as = project.node(id)?.as;
    if (!as || out.has(as) || partSpec(as)) continue;
    const levels = levelsAt(project, typesetOver(project, id));
    const other = levels.others.find((one) => one.id === as);
    if (!other) continue;
    const like = levels.like(as);
    out.set(as, { id: as, called: other.called, ...(like ? { like } : {}) });
  }
  return [...out.values()];
}

/**
 * Parts of the writer's own that arrive with elements in the document of `at`:
 * one it has by that id, or by what it is called, is that; another is added to
 * it among its other parts, like the same level where it has that. Part of the
 * change of the caller's. Gives the id each is known by there.
 */
export function takeOwnParts(
  project: Project,
  at: string,
  parts: readonly CarriedPart[],
): Map<string, string> {
  const out = new Map<string, string>();
  if (!parts.length) return out;
  const levels = levelsAt(project, at);
  const same = (a: string, b: string) =>
    a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
  const others = ids(designReader(project, at)('others'));
  const said: Record<string, unknown> = {};
  for (const part of parts) {
    if (levels.has(part.id)) {
      out.set(part.id, part.id);
      continue;
    }
    const named = levels.others.find((other) => same(other.called, part.called));
    if (named) {
      out.set(part.id, named.id);
      continue;
    }
    others.push(part.id);
    said[`parts/${part.id}/called`] = part.called;
    if (part.like && levels.levels.some((level) => level.id === part.like))
      said[`parts/${part.id}/like`] = part.like;
    out.set(part.id, part.id);
  }
  if (Object.keys(said).length) project.sayDesign(typesetAt(project, at), { others, ...said });
  return out;
}
