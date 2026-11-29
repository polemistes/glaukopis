/**
 * The logic of the page of the notebook (record 0101), apart from its
 * markup: which snippets are selected, what a row of the list says of a snippet,
 * the sources of what a snippet holds and how one is given or changed, what
 * became of a snippet, a line to each project and kind; and from stage 2 what
 * is in view (a box or all snippets, the tags that are on), the order snippets
 * are joined in, and the tags offered as a tag is typed.
 */

import type { ProjectInfo } from '$lib/api/projects';
import { languages, t } from '$lib/i18n';
import { nowIso } from '$lib/project/model/origins';
import type { Notebook } from './model/notebook.svelte';
import { FIRST_BOX } from './model/boxes';
import { metOf } from './model/pieces';
import { cleanTag } from './model/tags';
import type {
  About,
  AboutPage,
  BoxRecord,
  NewSource,
  SnippetRecord,
  Passage,
  Point,
  Source,
  SourceChange,
  StackRecord,
  TagCount,
  Way,
  Went,
} from './model/types';

// =====================================================================
// The rows of the list
// =====================================================================

/** What a row of the list says of a snippet. */
export interface SnippetRow {
  /** Its name, or how it begins; empty where it has neither. */
  title: string;
  /** Whether it has neither a name nor words. */
  empty: boolean;
  /** The day it was collected. */
  day: string;
  pictures: boolean;
  files: boolean;
  passages: boolean;
  /** The first picture it holds, shown small at the right of the row. */
  picture: { hash: string; extension: string } | null;
  /** Under its name, what it holds: the first words of a text; empty where it has no name, and they are its title, or holds no words. */
  line: string;
}

/** A day, as the list of the library's files says one: `15 Nov 2026`, in the language of the interface. */
export function dayOf(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(languages.current, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(d);
}

/** The name of the first file or picture a snippet holds. */
function firstFileName(snippet: SnippetRecord): string {
  for (const piece of snippet.pieces)
    if ((piece.kind === 'file' || piece.kind === 'figure') && piece.name) return piece.name;
  return '';
}

/** A snippet in its row: by its name, else how it begins, else the name of the first file or picture it holds; under it how it begins, or its picture. */
export function rowOf(snippet: SnippetRecord): SnippetRow {
  const title = snippet.name || snippet.begins || firstFileName(snippet);
  return {
    title,
    empty: !title,
    day: dayOf(snippet.made),
    pictures: snippet.holds.pictures,
    files: snippet.holds.files,
    passages: snippet.holds.passages,
    picture: snippet.picture,
    line: snippet.name ? snippet.begins : '',
  };
}

// =====================================================================
// The selection
// =====================================================================

export interface Modifiers {
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

/** How a press selects: one alone, one added or taken away, or all from the one pressed last. */
export type SelectionHow = 'one' | 'toggle' | 'range';

/** How a press with the keys held selects: Shift takes a range, Ctrl (Cmd on a Mac) adds or takes away, else one. */
export function selectionHow(mods: Modifiers): SelectionHow {
  return mods.shiftKey ? 'range' : mods.ctrlKey || mods.metaKey ? 'toggle' : 'one';
}

/** The ids in `order` from the one at one place to the one at another, whichever way, ending with the second. */
function rangeOf(order: readonly string[], from: number, to: number): string[] {
  const [lo, hi] = from < to ? [from, to] : [to, from];
  const ids = order.slice(lo, hi + 1);
  return from < to ? ids : ids.reverse();
}

/**
 * What is selected once a snippet or a stack is pressed, the same wherever
 * they stand (the list, the surface, the edge of the surface), as the
 * library's list selects: `one` selects the one pressed alone; `toggle` adds
 * it, or takes it away where it is selected; `range` selects every one from
 * the one pressed last (`last`) to this one in the order they stand
 * (`order`: on the surface as they are read, in a list as it is listed),
 * ending with this one, and replaces what was selected. Where a range cannot
 * be taken, as no `last`, or one that is not in `order`, the one pressed is
 * selected alone.
 */
export function selectionAfter(
  selected: readonly string[],
  order: readonly string[],
  pressed: string,
  last: string | null,
  how: SelectionHow,
): string[] {
  if (how === 'toggle')
    return selected.includes(pressed)
      ? selected.filter((x) => x !== pressed)
      : [...selected, pressed];
  if (how === 'range' && last !== null) {
    const from = order.indexOf(last);
    const to = order.indexOf(pressed);
    if (from >= 0 && to >= 0) return rangeOf(order, from, to);
  }
  return [pressed];
}

/**
 * The snippets selected, in the order they were selected, as the library's
 * list selects: a press chooses one, Ctrl adds or takes away, Shift takes
 * the range from where the last press was (`selectionAfter`). Stacks are
 * selected as snippets are, and stand among them in the order.
 */
export class SnippetSelection {
  ids = $state<string[]>([]);
  /** Where a range selected with Shift begins. */
  anchor: string | null = null;

  /** The one snippet chosen; none where none or several are selected. */
  get single(): string | null {
    return this.ids.length === 1 ? this.ids[0] : null;
  }

  /** The snippet selected last, which the keys move from. */
  get focused(): string | null {
    return this.ids.length ? this.ids[this.ids.length - 1] : null;
  }

  has(id: string): boolean {
    return this.ids.includes(id);
  }

  /** Selects one snippet alone. */
  only(id: string | null) {
    this.ids = id ? [id] : [];
    this.anchor = id;
  }

  /** Selects these snippets. */
  set(ids: string[]) {
    this.ids = [...ids];
    this.anchor = ids[ids.length - 1] ?? null;
  }

  /** A snippet pressed, with the keys held. */
  press(id: string, mods: Modifiers, order: string[]) {
    let how = selectionHow(mods);
    if (how === 'range' && (!this.anchor || !order.includes(this.anchor) || !order.includes(id)))
      how = mods.ctrlKey || mods.metaKey ? 'toggle' : 'one';
    this.ids = selectionAfter(this.ids, order, id, this.anchor, how);
    // A range goes on from where it began; anything else begins afresh at the press.
    if (how !== 'range') this.anchor = id;
  }

  /**
   * A key pressed while the list has the focus: the arrows, Page Up and
   * Down, Home and End move the choice, with Shift the range. Gives the snippet
   * moved to; none where the key moves nothing.
   */
  key(key: string, shift: boolean, order: string[], page = 10): string | null {
    if (!order.length) return null;
    const current = this.focused ? order.indexOf(this.focused) : -1;
    let next: number;
    switch (key) {
      case 'ArrowDown':
        next = Math.min(order.length - 1, current + 1);
        break;
      case 'ArrowUp':
        next = current < 0 ? 0 : Math.max(0, current - 1);
        break;
      case 'PageDown':
        next = Math.min(order.length - 1, Math.max(0, current) + page);
        break;
      case 'PageUp':
        next = Math.max(0, current - page);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = order.length - 1;
        break;
      default:
        return null;
    }
    if (shift && this.anchor) {
      const a = order.indexOf(this.anchor);
      this.ids = rangeOf(order, a >= 0 ? a : next, next);
    } else this.only(order[next]);
    return order[next];
  }

  /** Only what is there stays selected. */
  keep(present: (id: string) => boolean) {
    const kept = this.ids.filter(present);
    if (kept.length !== this.ids.length) this.ids = kept;
    if (this.anchor && !present(this.anchor)) this.anchor = kept[kept.length - 1] ?? null;
  }
}

/** The snippet to choose once these are deleted: the one after the last of them in the list, else the one before the first. */
export function neighbourOf(order: string[], removed: string[]): string | null {
  const gone = new Set(removed);
  const places = order.flatMap((id, i) => (gone.has(id) ? [i] : []));
  if (!places.length) return null;
  const after = order.slice(places[places.length - 1] + 1).find((id) => !gone.has(id));
  if (after) return after;
  return (
    order
      .slice(0, places[0])
      .reverse()
      .find((id) => !gone.has(id)) ?? null
  );
}

// =====================================================================
// The sources of a snippet
// =====================================================================

/** A source of what a snippet holds, as a chip under its text: none, for what was taken in and has no source. */
export interface SourceChip {
  id: string | null;
  source: Source | null;
}

/** The sources of what a snippet holds, each once, in the order met. */
export function chipsOf(notebook: Notebook, snippet: SnippetRecord): SourceChip[] {
  const out: SourceChip[] = [];
  const seen = new Set<string | null>();
  for (const id of snippet.sources) {
    const source = id ? (notebook.sources.get(id) ?? null) : null;
    const key = source ? source.id : null;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: key, source });
  }
  return out;
}

/** What in a snippet has a source, or has none: its passages, and the files it holds by their hashes. */
export function takenFrom(
  notebook: Notebook,
  snippet: SnippetRecord,
  source: string | null,
): { passages: Passage[]; files: string[] } {
  const passages: Passage[] = [];
  const files: string[] = [];
  for (const m of metOf(snippet.pieces)) {
    if ('passage' in m) {
      const p = notebook.passages.get(m.passage);
      if (p && p.source === source) passages.push(p);
    } else if ((notebook.files.get(m.hash)?.source ?? null) === source) files.push(m.hash);
  }
  return { passages, files };
}

/** When the first of what a snippet took in was taken: the day a page given by hand was read. */
function firstTaken(notebook: Notebook, taken: { passages: Passage[]; files: string[] }): string {
  const times = [
    ...taken.passages.map((p) => p.taken),
    ...taken.files.map((h) => notebook.files.get(h)?.taken ?? ''),
  ].filter(Boolean);
  return times.sort()[0] ?? '';
}

/** What a source is given as in the window of a source: of the sorts the writer can give. */
export type GivenSource =
  | { sort: 'web'; url: string; title: string }
  | { sort: 'reference'; reference: string; locator: string; label: string }
  | { sort: 'words'; words: string };

/** Whether what is given says anything: a page an address or a title, a reference the reference, words words. */
export function givesAnything(given: GivenSource): boolean {
  switch (given.sort) {
    case 'web':
      return !!(given.url.trim() || given.title.trim());
    case 'reference':
      return !!given.reference;
    case 'words':
      return !!given.words.trim();
  }
}

/** The source of what is given: what is not said is left out. */
function newSourceOf(given: GivenSource, read: string): NewSource {
  switch (given.sort) {
    case 'web':
      return { sort: 'web', url: given.url.trim(), title: given.title.trim(), read };
    case 'reference':
      return {
        sort: 'reference',
        reference: given.reference,
        ...(given.locator.trim() ? { locator: given.locator.trim(), label: given.label } : {}),
      };
    case 'words':
      return { sort: 'words', words: given.words.trim() };
  }
}

/** The change that makes a source of its sort say what is given: what is not said goes. */
function changeOf(given: GivenSource): SourceChange {
  switch (given.sort) {
    case 'web':
      return { url: given.url.trim(), title: given.title.trim() };
    case 'reference': {
      const locator = given.locator.trim();
      return {
        reference: given.reference,
        locator: locator || undefined,
        label: locator ? given.label : undefined,
      };
    }
    case 'words':
      return { words: given.words.trim() };
  }
}

/** Gives a file and the file it was made from, where it is a copy made to be shown, a source. */
function setFile(notebook: Notebook, hash: string, source: string | null) {
  notebook.setFileSource(hash, source);
  const from = notebook.files.get(hash)?.madeFrom;
  if (from) notebook.setFileSource(from, source);
}

/**
 * Saves what the window of a source says, in one step of undo, and gives
 * the source. For what had none in the snippet, the source is made and given
 * to every passage and file of the snippet that has none. A source that is
 * there is changed, for everything that came from it in any snippet; where
 * its sort is another, a new source takes its place for the pieces of this
 * snippet, and the old one goes where nothing uses it any more.
 */
export function saveSource(
  notebook: Notebook,
  snippet: SnippetRecord,
  from: Source | null,
  given: GivenSource,
): string {
  notebook.undoManager.stopCapturing();
  const id = notebook.transact(() => {
    if (from && from.sort === given.sort) {
      notebook.changeSource(from.id, changeOf(given));
      return from.id;
    }
    const taken = takenFrom(notebook, snippet, from?.id ?? null);
    const read = (from?.sort === 'web' && from.read) || firstTaken(notebook, taken) || nowIso();
    const made = notebook.addSource(newSourceOf(given, read));
    for (const p of taken.passages) notebook.setPassageSource(p.id, made);
    for (const h of taken.files) setFile(notebook, h, made);
    // A snippet of the new shape keeps its sources itself: the new one in the place of the old, or after the rest.
    if (notebook.isShaped(snippet.id)) {
      const now = snippet.sources.filter((s): s is string => s !== null);
      const at = from ? now.indexOf(from.id) : -1;
      notebook.setSources(
        snippet.id,
        at < 0 ? [...now, made] : [...now.slice(0, at), made, ...now.slice(at + 1)],
      );
    }
    return made;
  });
  // What uses a source is read once the change is made: in the same step of undo.
  if (from && from.id !== id) notebook.removeSource(from.id);
  notebook.undoManager.stopCapturing();
  return id;
}

// =====================================================================
// What is known of a snippet
// =====================================================================

/** The words of the ways a snippet came. */
const WAY_WORDS: Record<Way, string> = {
  written: 'notebook-way-written',
  pasted: 'notebook-way-pasted',
  file: 'notebook-way-file',
  selection: 'notebook-way-selection',
  area: 'notebook-way-area',
  image: 'notebook-way-image',
  page: 'notebook-way-page',
  window: 'notebook-way-window',
  shared: 'notebook-way-shared',
  camera: 'notebook-way-camera',
  read: 'notebook-way-read',
  import: 'notebook-way-import',
};

/** What is known of a snippet that is shown, in this order, by its name; the rest is not shown. */
const ABOUT_WORDS: [string, string][] = [
  ['way', 'notebook-about-way'],
  ['program', 'notebook-about-program'],
  ['device', 'notebook-about-device'],
  ['writer', 'notebook-about-writer'],
  ['app', 'notebook-about-app'],
  ['camera', 'notebook-about-camera'],
  ['pixels', 'notebook-about-pixels'],
  ['turned', 'notebook-about-turned'],
  ['caption', 'notebook-about-caption'],
];

/** What a page said of itself, and what more was found of what was taken from it, in this order, by its name. */
const PAGE_WORDS: [keyof AboutPage, string][] = [
  ['author', 'notebook-about-author'],
  ['published', 'notebook-about-published'],
  ['site', 'notebook-about-site'],
  ['language', 'notebook-about-language'],
  ['doi', 'notebook-about-doi'],
  ['back', 'notebook-about-back'],
  ['image', 'notebook-about-image'],
];

/** A time, as a day and the time of day, in the language of the interface; nothing where it cannot be read. */
export function timeOf(iso: string): string {
  const d = new Date(iso);
  if (!iso || Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(languages.current, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
}

/** A value of what is known, as it is said: words as they are, a size as its width and height. */
function aboutValue(key: string, value: unknown): string {
  if (key === 'way') return WAY_WORDS[value as Way] ? t(WAY_WORDS[value as Way]) : '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (value && typeof value === 'object') {
    const v = value as { width?: unknown; height?: unknown };
    if (typeof v.width === 'number' && typeof v.height === 'number')
      return `${v.width} × ${v.height}`;
  }
  return '';
}

/**
 * What is known of a snippet, as the list *About* under it says it, each a
 * name and a value: when it was collected, the way it came, and what else
 * is known of it that this version can say. Nothing explained.
 */
export function aboutLines(snippet: SnippetRecord): { name: string; value: string }[] {
  const lines: { name: string; value: string }[] = [];
  const made = timeOf(snippet.made);
  if (made) lines.push({ name: t('notebook-about-made'), value: made });
  return [...lines, ...aboutWords(snippet.about)];
}

/** What is known of a snippet or an element, each a name and a value, as the list *About* says it (record 0142). */
export function aboutWords(known: About): { name: string; value: string }[] {
  const lines: { name: string; value: string }[] = [];
  const about = known as Record<string, unknown>;
  for (const [key, word] of ABOUT_WORDS) {
    const value = aboutValue(key, about[key]);
    if (value) lines.push({ name: t(word), value });
  }
  const page = known.page ?? {};
  for (const [key, word] of PAGE_WORDS) {
    const value = page[key]?.trim();
    if (value) lines.push({ name: t(word), value });
  }
  return lines;
}

// =====================================================================
// What became of a snippet
// =====================================================================

/** A line of what became of a snippet: what it went into a project as. */
export interface WentLine {
  what: Went['what'];
  /** The project, where it is known. */
  project: string | null;
  /** What the project is called now, where it is still there; else what it was called. */
  name: string;
  /** Whether the project is still there, to be gone to. */
  here: boolean;
  /** The element it went into last. */
  element?: string;
  /** Of what became an element, what the element it went into last was called. */
  called?: string;
}

/** What became of a snippet: one line to each project and kind, in the order they first went. */
export function wentLines(went: Went[], projects: ProjectInfo[]): WentLine[] {
  const lines = new Map<string, WentLine>();
  for (const w of went) {
    const key = `${w.project ?? w.name ?? ''}\u0000${w.what}`;
    const info = w.project ? projects.find((p) => p.id === w.project) : undefined;
    const line: WentLine = {
      what: w.what,
      project: w.project ?? null,
      name: info?.name ?? w.name ?? '',
      here: !!info,
      ...(w.element ? { element: w.element } : {}),
      ...(w.called ? { called: w.called } : {}),
    };
    const before = lines.get(key);
    // The same project and kind are said once, and lead to where it went last.
    if (before)
      lines.set(key, {
        ...before,
        element: line.element ?? before.element,
        called: line.element ? line.called : before.called,
      });
    else lines.set(key, line);
  }
  return [...lines.values()];
}

// =====================================================================
// What is in view: a box or all snippets, and the tags that are on
// =====================================================================

/** What a stack is called: its name, or Stack where it has none. Reactive, as `t` is. */
export function stackName(stack: Pick<StackRecord, 'name'>): string {
  return stack.name || t('notebook-stack');
}

/** What a box is called: its name, or for the first while it has none, Unsorted. Reactive, as `t` is. */
export function boxName(box: Pick<BoxRecord, 'id' | 'name'>): string {
  return box.name || (box.id === FIRST_BOX ? t('notebook-box-unsorted') : '');
}

/** The box in view: the one kept, where it is still there; the first where it is gone; none for all snippets. */
export function boxInView(kept: string | null, boxes: readonly BoxRecord[]): string | null {
  if (kept === null) return null;
  return boxes.some((b) => b.id === kept) ? kept : FIRST_BOX;
}

/** The tags that are on and that some snippet still has. */
export function tagsInView(on: readonly string[], tags: readonly TagCount[]): string[] {
  return on.filter((tag) => tags.some((t) => t.tag === tag));
}

/** The tags that are on once a tag is pressed: on where it was off, off where it was on. */
export function toggledTag(on: readonly string[], tag: string): string[] {
  return on.includes(tag) ? on.filter((t) => t !== tag) : [...on, tag];
}

/** The tags that are on once one is renamed: the new name in the place of the old, once. */
export function renamedTag(on: readonly string[], from: string, to: string): string[] {
  if (!on.includes(from)) return [...on];
  const out = on.map((t) => (t === from ? to : t));
  return out.filter((t, i) => out.indexOf(t) === i);
}

/**
 * The box a box is to be put before, dropped on a row: before that row, or
 * after it where the pointer is in its lower half; none for the end. The
 * first box stays first: what is dropped on it goes after it.
 */
export function dropBefore(
  boxes: readonly string[],
  target: string,
  lower: boolean,
): string | null {
  const at = boxes.indexOf(target);
  if (at < 0) return null;
  if (!lower && at > 0) return target;
  return boxes[at + 1] ?? null;
}

// =====================================================================
// The order of joining
// =====================================================================

/** How near the tops of two cards are, in pixels of the surface, for them to stand in one line. */
export const SAME_LINE = 40;

/**
 * Snippets on a surface in the order they are read: by their places, top to
 * bottom, then left to right, cards whose tops are within `SAME_LINE` of
 * the first card of a line standing in that line; after them the snippets not
 * yet put, as the strip has them (in the order given).
 */
export function readingOrder(snippets: readonly Pick<SnippetRecord, 'id' | 'at'>[]): string[] {
  const put = snippets
    .filter((n): n is Pick<SnippetRecord, 'id'> & { at: Point } => !!n.at)
    .sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x);
  const lines: (typeof put)[] = [];
  for (const n of put) {
    const line = lines[lines.length - 1];
    if (line && n.at.y - line[0].at.y <= SAME_LINE) line.push(n);
    else lines.push([n]);
  }
  const read = lines.flatMap((line) => line.sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y));
  return [...read.map((n) => n.id), ...snippets.filter((n) => !n.at).map((n) => n.id)];
}

/** Snippets in the order they stand in a list, top first: those of `ids` that are in it. */
export function inListOrder(order: readonly string[], ids: readonly string[]): string[] {
  const wanted = new Set(ids);
  return order.filter((id) => wanted.has(id));
}

// =====================================================================
// The field of the tags of a snippet
// =====================================================================

/** How many tags the field offers at most. */
export const OFFERED = 8;

/**
 * The tags offered as a tag is typed: those there are, and the snippet has
 * not, that begin with what is typed, then those that hold it, each as
 * words are sorted; none where nothing is typed. Case is not minded.
 */
export function offeredTags(
  tags: readonly TagCount[],
  typed: string,
  has: readonly string[],
  max = OFFERED,
): string[] {
  const q = cleanTag(typed).toLocaleLowerCase();
  if (!q) return [];
  const free = tags.map((t) => t.tag).filter((t) => !has.includes(t));
  const low = (t: string) => t.toLocaleLowerCase();
  const begins = free.filter((t) => low(t).startsWith(q));
  const holds = free.filter((t) => !low(t).startsWith(q) && low(t).includes(q));
  return [...begins, ...holds].slice(0, max);
}
