/**
 * What a box contains, as its panel says it and lets it be chosen: an element
 * that is in no other text on the pages, or the text of the document that runs
 * from page to page; and the style of the text in it. Plain functions over the
 * project and the map of a page, tested on their own. Nothing is said of a
 * chapter: only what the document itself says.
 */

import type { BoxSaid, MapBox, PageOf, Trouble } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { asStep, fromStep } from '$lib/document/design-paths';
import { inHand, kindName, specOf } from '$lib/editor/base/kinds';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import { documents } from '$lib/document/documents.svelte';
import { carried, elementName, pageName, styleTold, type About } from '../told';
import { isOpen } from '../shapes/runs';
import { isPictureBox } from '../ways';

/**
 * Whether what a box contains is chosen in its panel: of one that was drawn,
 * where it has a text, and of one of the design that has an element or nothing.
 * What else the design has, as the running text, its notes and the name of the
 * element that the page is of, and an image of the text that was placed, is only
 * told.
 */
export function offersContains(box: MapBox | undefined): box is MapBox {
  // Nothing stands in a line.
  if (!box || isOpen(box.shape)) return false;
  // One that waits for an image or an element is given one by choosing it as well as by dragging it there.
  if (box.waits || ['element', 'nothing'].includes(box.carries)) return true;
  return !!box.drawn && box.carries === 'text';
}

/** Whether an element is an image and nothing else. */
export function isImageAlone(project: Project, id: string): boolean {
  const all = project
    .blocksOf(id)
    .filter((block) => block.kind !== 'paragraph' || block.content.length);
  return all.length === 1 && all[0].kind === 'figure';
}

/**
 * What a box of a design says with what it is to contain: an image does not go on, and is the same on every page that
 * has the box; where a text takes the place of one, that goes on again.
 */
export function withSame(project: Project, said: BoxSaid, box?: MapBox): BoxSaid {
  if (!('carries' in said) || 'same' in said) return said;
  const { carries } = said;
  const id = carries && typeof carries === 'object' && 'element' in carries ? carries.element : '';
  if (id && isImageAlone(project, id)) return { ...said, same: true };
  return box?.same && isPictureBox(box) ? { ...said, same: undefined } : said;
}

/** What the button of a box says that it contains. */
export function containsTold(box: MapBox, about: About): string {
  if (box.carries === 'text') return t('pages-contains-text');
  // One that waits says itself what for.
  if (box.waits) return t('pages-carries-nothing');
  return carried(box, about);
}

/** An element of a document, as it stands in the list of what a box can contain. */
export interface ElementRow {
  id: string;
  name: string;
  /** How far under the top of the document it stands, the first level being 0. */
  depth: number;
  /** It is in no other text on the pages, so that the box can contain it. */
  free: boolean;
}

/** The box that is to contain something, as far as what is free for it goes. */
export interface For {
  /** The element that it contains now. */
  now?: string | null;
  /** No other box has that. */
  alone?: boolean;
}

/**
 * Whether the text of a document runs through boxes on its pages: some of it stands on one before that from which on it
 * has no box. That of a poster has none.
 */
export function runsOn(pages: readonly PageOf[], trouble: readonly Trouble[]): boolean {
  const without = trouble.flatMap((one) => (one.kind === 'over' && !one.box ? [one.page] : []));
  const from = Math.min(Infinity, ...without);
  return pages.some((page, i) => !!page.begins && i + 1 < from);
}

/** Whether an element is in the text of another that it stands under: nothing on the way to it is left out of that. */
export function isInText(project: Project, id: string, over: string): boolean {
  const way = project.pathTo(id);
  const at = way.indexOf(over);
  return at >= 0 && way.slice(at + 1).every((one) => !project.node(one)?.excluded);
}

/**
 * The elements of the document at `at`, in the order of the tree, each by its
 * name and whether a box can contain it: a text stands in one place only. So one
 * is not free that is in another box, or in the text of what is in one, or has
 * such in its own text; nor one of the text of the document, where that runs
 * through boxes. What is not printed is no part of the text it stands in. Not
 * the top, whose name is the title. Read from the tree alone, without the texts,
 * however many there are.
 */
export function elementsOf(
  about: Pick<About, 'project' | 'at' | 'called' | 'boxed' | 'runs'>,
  { now = null, alone = true }: For = {},
): ElementRow[] {
  const { project, at, boxed = {}, runs = false } = about;
  const children = project.tree(at).children;
  const inBox = (id: string) => id in boxed && !(id === now && alone);
  const out: ElementRow[] = [];
  /** Goes through what stands under an element: whether something in its text is in a box. */
  const walk = (id: string, depth: number, inRunning: boolean, inOther: boolean): boolean => {
    let any = false;
    for (const child of children.get(id) ?? []) {
      const node = project.node(child);
      const inIt = !node?.excluded;
      const row = { id: child, name: elementName(about, child), depth, free: false };
      out.push(row);
      const [running, other] = [inRunning && inIt, (inOther && inIt) || inBox(child)];
      const under = walk(child, depth + 1, running, other);
      row.free = child === now || !(node?.boxes || running || other || under);
      any ||= inIt && (under || inBox(child));
    }
    return any;
  };
  walk(at, 0, runs, false);
  return out;
}

/** The elements that new texts can go in, in the same order: the document itself first, and none that stands for another. */
export function placesForNew(about: Pick<About, 'project' | 'at' | 'called'>): ElementRow[] {
  const { project, at } = about;
  const rows = elementsOf({ project, at, called: about.called }).filter(
    ({ id }) => !project.node(id)?.boxes,
  );
  return [
    { id: at, name: elementName(about, at), depth: 0, free: true },
    ...rows.map((row) => ({
      ...row,
      depth: row.depth + 1,
      free: !project.node(row.id)?.include,
    })),
  ];
}

/** Those of the elements whose names have all the words that were written, as they are written in any case. */
export function found<Row extends { name: string }>(
  rows: readonly Row[],
  written: string,
): readonly Row[] {
  const words = written.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return rows;
  return rows.filter((row) => {
    const name = row.name.toLocaleLowerCase();
    return words.every((word) => name.includes(word));
  });
}

/** What a box contains, by what the map tells of it: the running text, or one element. */
export function containsNow(box: MapBox): 'text' | { element: string } | null {
  if (box.carries === 'text') return 'text';
  return box.carries === 'element' && box.said ? { element: box.said } : null;
}

// ---- the number of the page ----

/** Whether some text has the number of the page in it, once for each text that was read. */
const numbered = new WeakMap<readonly Block[], boolean>();

const hasPage = (value: unknown): boolean =>
  Array.isArray(value)
    ? value.some(hasPage)
    : !!value &&
      typeof value === 'object' &&
      (((value as { kind?: unknown }).kind === 'field' &&
        (value as { says?: unknown }).says === 'page') ||
        Object.values(value).some(hasPage));

/** Whether a box prints the number of the page, which is in the text of the element it contains: what is said there is the numbers of pages. */
export function isNumberBox(project: Project, box: MapBox | undefined): boolean {
  if (box?.carries !== 'element' || !box.said || !project.node(box.said)) return false;
  const blocks = project.blocksOf(box.said);
  let is = numbered.get(blocks);
  if (is === undefined) numbered.set(blocks, (is = hasPage(blocks)));
  return is;
}

/**
 * On which pages an element stands in a box, as it is said beside its name:
 * `p. 4`, or `p. 4–5`, by the numbers the pages have; nothing where it stands
 * in none.
 */
export function pagesTold(
  boxed: Readonly<Record<string, readonly [number, number]>>,
  pages: readonly PageOf[],
  id: string,
): string | null {
  const on = boxed[id];
  if (!on) return null;
  const [first, last] = on.map((n) => pageName(pages, n));
  return first === last
    ? t('pages-contains-on', { page: first })
    : t('pages-contains-from-to', { first, last });
}

// ---- the style of the text ----

/** A style that the text in a box can be of: what it is said by, and what it is called. */
export interface StyleRow {
  name: string;
  label: string;
  /** It is one of the type's own, of those its design has for paragraphs, and no kind of paragraph at hand. */
  ofType?: boolean;
}

/** The kinds of paragraph that are no text a box would be set as. */
const NO_STYLE = new Set(['text', 'break', 'draft']);

/**
 * The styles that were made for text in the design of the document, by
 * *New style…*: each is based on `text`. Those that the type has of its own
 * are not among them, as the type has many for what the program makes.
 */
function ownStyles(project: Project, at: string): string[] {
  return Object.entries(designSaidIn(project, at)).flatMap(([path, value]) => {
    const [first, name, last, more] = path.split('/');
    return first === 'styles' && last === 'based' && !more && value === 'text'
      ? [fromStep(name)]
      : [];
  });
}

/**
 * The styles that the text in a box can be of, besides as in the document:
 * the kinds of paragraph at hand in the project, those of the catalogue and
 * the writer's own, and the styles made for text in the design of the
 * document; then those of the type, every style of its design that a
 * paragraph can be set in, as the core tells it (`DesignShown.styles`), by
 * what they are called; and the one it is of now, where that is none of them.
 */
export function textStylesOf(project: Project, at: string, now?: string | null): StyleRow[] {
  const own = project.passageKinds;
  const kinds = inHand(project).filter(
    (id) =>
      !NO_STYLE.has(id) &&
      (specOf(id)?.family === 'paragraph' || own.some((kind) => kind.id === id)),
  );
  const out = new Map<string, StyleRow>();
  for (const id of kinds) out.set(id, { name: id, label: kindName(id, own) });
  for (const name of ownStyles(project, at))
    if (!out.has(name)) out.set(name, { name, label: name });
  const ofType = (documents.shownAt(project, at)?.styles ?? [])
    .filter((name) => !out.has(name) && !NO_STYLE.has(name))
    .map((name) => ({ name, label: styleTold({ project, at }, name), ofType: true }));
  for (const row of apart(ofType).sort((a, b) => a.label.localeCompare(b.label)))
    out.set(row.name, row);
  if (now && !out.has(now)) out.set(now, { name: now, label: styleName(project, at, now) });
  return [...out.values()];
}

/** The same rows, each called otherwise than the others: where several have one name, by their own after it. */
function apart(rows: StyleRow[]): StyleRow[] {
  const count = new Map<string, number>();
  for (const row of rows) count.set(row.label, (count.get(row.label) ?? 0) + 1);
  return rows.map((row) =>
    count.get(row.label)! > 1 ? { ...row, label: `${row.label} · ${row.name}` } : row,
  );
}

/** What a style is called: one that was made for text here as it was written; any other as in the list of all styles. */
export const styleName = (project: Project, at: string, name: string): string =>
  ownStyles(project, at).includes(name) ? name : styleTold({ project, at }, name);

/**
 * The style that a new one of a name is: one that is there already by that
 * name or what it is called; else a new one, made in the design of the
 * document as the text is. Nothing of no name.
 */
export function newStyle(project: Project, at: string, written: string): string | null {
  const name = written.trim();
  if (!name) return null;
  const same = (a: string) => a.toLocaleLowerCase() === name.toLocaleLowerCase();
  const there = textStylesOf(project, at).find((row) => same(row.name) || same(row.label));
  if (there) return there.name;
  sayDesignIn(project, at, { [`styles/${asStep(name)}/based`]: 'text' });
  return name;
}
