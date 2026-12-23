/**
 * The lines of a level or an other part of a document (`levels.md` of the
 * typesetting, *The lines of a level*): what each is now, read from the design
 * the window holds, and where it is written in that design. An other part says
 * what it says of its own, and else what the level it is like says; what nobody
 * says is what the core has where nothing is (`pagesKnown.parts`). Every change
 * is written where the document shown says its design, one step of undo, and
 * the pages follow it as they follow any change of the design.
 */

import { pagesKnown } from '$lib/api/contract.generated';
import { partsInOrder } from '$lib/document/composition';
import { asStep } from '$lib/document/design-paths';
import { holderOf, typeAtCached } from '$lib/document/documents.svelte';
import { term } from '$lib/i18n';
import { addPartOfType, firstName } from '$lib/project/adding-parts';
import { designReader } from '$lib/project/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { newId } from '$lib/util/id';
import { newStyle } from '../boxes/contained';
import type { Words } from '../fields/signs';

/** A line of a level, by what it is called here. */
export type Line =
  | 'called'
  | 'like'
  | 'begins'
  | 'page'
  | 'number'
  | 'numbered'
  | 'again'
  | 'named'
  | 'together'
  | 'after'
  | 'text'
  | 'contents';

/** The lines of a level, in the order they stand; an other part has `like` first, no `again`, and the style of its text. */
export const LEVEL_LINES: readonly Line[] = [
  'called',
  'begins',
  'page',
  'number',
  'numbered',
  'again',
  'named',
  'together',
  'after',
  'contents',
];
export const OTHER_LINES: readonly Line[] = [
  'like',
  ...LEVEL_LINES.filter((line) => line !== 'again' && line !== 'contents'),
  'text',
  'contents',
];

/** The looks of a level that each open everything about it; an other part has that of its text too. */
export const LEVEL_LOOKS = ['number', 'name', 'after', 'entry'] as const;
export const OTHER_LOOKS = ['number', 'name', 'after', 'text', 'entry'] as const;

/** What some of the lines can be, in the order they are offered. */
export const BEGINS = ['text', 'page', 'right', 'left'] as const;
export const NUMBERED = ['always', 'named', 'nameless', 'never'] as const;
export const TOGETHER = ['before', 'over', 'under', 'apart'] as const;
export const AFTER = ['on', 'page'] as const;

/** Where the design says a line of a level or an other part, by its id. */
export function pathOf(id: string, line: Line): string {
  const step = asStep(id);
  switch (line) {
    case 'begins':
      return `uses/${step}/begins`;
    case 'page':
      return `uses/${step}/page`;
    case 'number':
      return `styles/heading-${step}/sign`;
    case 'contents':
      return `contents/has/${step}`;
    default:
      return `parts/${step}/${line}`;
  }
}

/** What the core has of a part where nothing is said of it. */
const USUAL = pagesKnown.parts.usual as Record<string, unknown>;

/** The lines of the levels and other parts of one document, read from its design. */
export class LinesOf {
  readonly read: (path: string) => unknown;
  readonly levels: string[];
  readonly others: string[];

  constructor(
    readonly project: Project,
    readonly at: string,
  ) {
    this.read = designReader(project, at);
    const ids = (value: unknown) =>
      Array.isArray(value)
        ? [...new Set(value.filter((id): id is string => typeof id === 'string' && !!id.trim()))]
        : [];
    this.levels = ids(this.read('levels'));
    this.others = ids(this.read('others')).filter((id) => !this.levels.includes(id));
  }

  /** Whether an id is one of the levels. */
  isLevel = (id: string) => this.levels.includes(id);

  /** The level an other part is like, where it says one that the document has. */
  like(id: string): string | undefined {
    const like = this.read(pathOf(id, 'like'));
    return typeof like === 'string' && this.isLevel(like) && !this.isLevel(id) ? like : undefined;
  }

  /** What is said of a line of its own: nothing where nothing is. */
  own(id: string, line: Line): unknown {
    if (line === 'number') return this.#sign(`heading-${asStep(id)}`);
    return this.read(pathOf(id, line));
  }

  /** What a line is now: its own, else that of the level it is like, else what the core has where nothing is. */
  value(id: string, line: Line): unknown {
    const own = this.own(id, line);
    if (own !== undefined && own !== null) return own;
    const like = line === 'called' || line === 'like' ? undefined : this.like(id);
    if (like) return this.value(like, line);
    switch (line) {
      case 'begins':
        return 'text';
      case 'page':
        return '';
      case 'number':
        return this.#signOfBase(id) ?? '';
      case 'contents':
        return true;
      // Where the level says nothing, the style of its name has the number over it, or not.
      case 'together':
        return (this.#ofStyle(`heading-${asStep(id)}`, 'signOver') ??
          this.#ofStyle('heading', 'signOver')) === true
          ? 'over'
          : USUAL[line];
      default:
        return USUAL[line];
    }
  }

  /** What a style says of its own of a setting, or one it is said to be based on. */
  #ofStyle(style: string, setting: string, seen = new Set<string>()): unknown {
    if (seen.has(style)) return undefined;
    seen.add(style);
    const said = this.read(`styles/${style}/${setting}`);
    if (said !== undefined && said !== null) return said;
    const based = this.read(`styles/${style}/based`);
    return typeof based === 'string' && based ? this.#ofStyle(based, setting, seen) : undefined;
  }

  /** The sign that a style has so. */
  #sign(style: string): string | undefined {
    const sign = this.#ofStyle(style, 'sign');
    return typeof sign === 'string' ? sign : undefined;
  }

  /** The sign of the style that the name of every level is based on where it says none: `heading`. */
  #signOfBase(id: string): string | undefined {
    return this.like(id) ? undefined : this.#sign('heading');
  }

  /** Those levels over a level, which it can be counted from 1 again in. */
  over(id: string): string[] {
    const at = this.levels.indexOf(id);
    return at < 0 ? [] : this.levels.slice(0, at);
  }

  /**
   * Every path of the design that says something of an id, among those the
   * document says otherwise than its type, each with the element that says it.
   */
  saidOf(id: string): { element: string; path: string }[] {
    const step = asStep(id);
    const of = (path: string) =>
      [`parts/${step}`, `uses/${step}`, `contents/has/${step}`].some(
        (root) => path === root || path.startsWith(`${root}/`),
      ) ||
      new RegExp(
        `^styles/(heading-${escaped(step)}(-sign)?|text-after-heading-${escaped(step)})(/|$)`,
      ).test(path);
    const holder = holderOf(this.project, this.at).holder;
    const way = this.project.pathTo(this.at);
    return way.slice(Math.max(0, way.indexOf(holder))).flatMap((element) =>
      Object.keys(this.project.designSaid(element))
        .filter(of)
        .map((path) => ({ element, path })),
    );
  }
}

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What the names after `@` in a sign come to in a language: `@chapter` is *Chapter*. */
export function wordsOf(sign: string, language: string | undefined): Words {
  const out: Record<string, string> = {};
  for (const [, name] of sign.matchAll(/@([\p{L}-]+)/gu)) {
    const word = term(language, `document-${name}`);
    if (word) out[name] = word;
  }
  return out;
}

// ---- changes, each one step of undo ----

function change(project: Project, what: () => void) {
  project.checkpoint();
  project.transact(what);
  project.checkpoint();
}

/** Says a line of a level or an other part; nothing (`undefined`) lets go of it, so that the type says it. */
export function sayLine(project: Project, at: string, id: string, line: Line, value: unknown) {
  change(project, () => project.sayDesign(at, { [pathOf(id, line)]: value }));
}

/**
 * Says the style of the text of an other part by the name that was written:
 * one there is by that name, or a new one made in the design of the document
 * as *New style…* makes one (`newStyle`). One step of undo.
 */
export function sayTextStyle(project: Project, at: string, id: string, written: string) {
  change(project, () => {
    const style = newStyle(project, at, written);
    if (style) project.sayDesign(at, { [pathOf(id, 'text')]: style });
  });
}

/**
 * Adds a level over or under another, or last where none is given: its id is
 * made up, and what it is called is what is given, for the writer to change.
 * Gives its id.
 */
export function addLevel(
  project: Project,
  at: string,
  called: string,
  beside?: { id: string; under: boolean },
): string {
  const levels = new LinesOf(project, at).levels;
  const id = newId();
  const there = beside ? levels.indexOf(beside.id) : -1;
  const index = there < 0 ? levels.length : there + (beside!.under ? 1 : 0);
  const next = [...levels.slice(0, index), id, ...levels.slice(index)];
  change(project, () => project.sayDesign(at, { levels: next, [pathOf(id, 'called')]: called }));
  return id;
}

/** Takes a level away: what stood as deep as it is of the next level. */
export function takeLevelAway(project: Project, at: string, id: string) {
  const levels = new LinesOf(project, at).levels.filter((level) => level !== id);
  change(project, () => project.sayDesign(at, { levels }));
}

/** Lets go of all that the document says of a level or an other part otherwise than its type. */
export function asInTheType(project: Project, at: string, id: string) {
  const said = new LinesOf(project, at).saidOf(id);
  if (!said.length) return;
  change(project, () => {
    for (const { element, path } of said) project.sayDesign(element, { [path]: undefined });
  });
}

/** How many elements of the document are of each level or other part, as the core told it. */
export function countsOf(is: Readonly<Record<string, string>>): Map<string, number> {
  const out = new Map<string, number>();
  for (const id of Object.values(is)) out.set(id, (out.get(id) ?? 0) + 1);
  return out;
}

/**
 * Adds an element of an other part to the document: where the type has such
 * parts, at its place among them (`addPartOfType`); else last. Gives its id.
 */
export function addOther(project: Project, at: string, id: string): string | null {
  const type = typeAtCached(project, at);
  if (type && partsInOrder(type).includes(id)) return addPartOfType(project, at, type, id);
  project.checkpoint();
  const made = project.addChild(at, { title: firstName(project, at, id) });
  if (made) project.setAs([made], id);
  project.checkpoint();
  return made;
}
