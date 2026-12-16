/**
 * What a box contains, as its bar says it and lets it be chosen (the plan of
 * the new typesetting, step 19, *A text and its box*): an element of the
 * document, a part by the name the writer gave it, the text that runs from
 * page to page, or the number of the page; the style of the text in it; and
 * whether the name of an element that it contains is printed as a heading.
 * Plain functions over the project and the map of a page, tested on their
 * own. Nothing is said of a chapter: only what the document itself says.
 */

import type { CarriesSaid, MapBox, PageOf } from '$lib/api/pages';
import { inHand, kindName, specOf } from '$lib/editor/kinds';
import { t } from '$lib/i18n';
import { kindColour } from '$lib/project/kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { documents } from '$lib/document/documents.svelte';
import { partSpec } from '$lib/project/parts';
import { asStep, stepOf } from '../changes-told';
import { calledOnPages, carried, elementName, pageName, type About } from '../told';

/**
 * Whether what a box contains is chosen in its bar: of one that was drawn,
 * where it has a text or the number of the page, and of one of the design
 * that has an element, a part or nothing. What else the design has, as the
 * running text, its notes, the number of the page and a picture of its own,
 * and a picture that was placed, is only told.
 */
export function offersContains(box: MapBox | undefined): box is MapBox {
  if (!box) return false;
  // One that waits for an image or an element is given one by choosing it as well as by dragging it there.
  if (box.waits || ['element', 'part', 'nothing'].includes(box.carries)) return true;
  return !!box.drawn && ['text', 'words'].includes(box.carries);
}

/** What the button of a box says that it contains. */
export function containsTold(box: MapBox, about: About): string {
  if (box.carries === 'text') return t('pages-contains-text');
  return carried(box, about);
}

/** An element of a document, as it stands in the list of what a box can contain. */
export interface ElementRow {
  id: string;
  name: string;
  /** How far under the top of the document it stands, the first level being 0. */
  depth: number;
}

/**
 * The elements of the document at `at`, in the order of the tree, each by its
 * name: what a box can contain. Not the top, whose name is the title, and
 * nothing that is left out of the document. Read from the tree alone, without
 * the texts, however many there are.
 */
export function elementsOf(about: Pick<About, 'project' | 'at' | 'called'>): ElementRow[] {
  const { project, at } = about;
  const tree = project.tree(at);
  const out: ElementRow[] = [];
  const walk = (id: string, depth: number) => {
    for (const child of tree.children.get(id) ?? []) {
      if (project.node(child)?.excluded) continue;
      out.push({ id: child, name: elementName(about, child), depth });
      walk(child, depth + 1);
    }
  };
  walk(at, 0);
  return out;
}

/** Those of the elements whose names have all the words that were written, as they are written in any case. */
export function found(rows: readonly ElementRow[], written: string): readonly ElementRow[] {
  const words = written.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return rows;
  return rows.filter((row) => {
    const name = row.name.toLocaleLowerCase();
    return words.every((word) => name.includes(word));
  });
}

/** A part of the writer's own that elements of the document are, by its name, with the colour it is marked by. */
export interface PartRow {
  name: string;
  colour: string;
}

/**
 * The parts that the elements of the document are, by the names the writer
 * gave them (`called` of what the core is given, `calledOf` in
 * `project/model/document.ts`), in the order in which they first come. A box
 * that contains one has, on every page, the part of that name of the element
 * whose pages those are.
 */
export function partsOf(project: Project, at: string): PartRow[] {
  const seen = new Map<string, PartRow>();
  for (const id of project.tree(at).sequence) {
    if (id === at) continue;
    const kind = project.kind(project.node(id)?.kind);
    const name = kind?.name.trim();
    if (!kind || !name || seen.has(name.toLocaleLowerCase())) continue;
    seen.set(name.toLocaleLowerCase(), { name, colour: kindColour(kind.colour).ink });
  }
  return [...seen.values()];
}

/** What a box contains, as it is said: one element, a part, the running text, or the number of the page. */
export const ELEMENT = (id: string): CarriesSaid => ({ element: id });
export const PART = (name: string): CarriesSaid => ({ part: name });
export const RUNNING: CarriesSaid = 'text';
export const PAGE_NUMBER: CarriesSaid = { words: '{page}' };

/** Which of those a box contains, by what the map tells of it. */
export function containsNow(
  box: MapBox,
): 'text' | 'page' | { element: string } | { part: string } | null {
  switch (box.carries) {
    case 'element':
      return box.said ? { element: box.said } : null;
    case 'part':
      return box.said ? { part: box.said } : null;
    case 'text':
      return 'text';
    case 'words':
      return box.said?.trim() === '{page}' ? 'page' : null;
    default:
      return null;
  }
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

// ---- the heading ----

/**
 * Whether the name of an element is printed as a heading: as the writer says
 * of it (*Name as a heading* in its menu), or else as the document has it,
 * which prints the name of every element that has one.
 */
export function headingShown(project: Project, id: string): boolean {
  const node = project.node(id);
  if (!node) return false;
  return node.printed ?? !!node.title.trim();
}

/**
 * Says whether the name of the element is printed as a heading, as its menu
 * does, so that it holds in every kind of file: off is said of it; on is as
 * the document has it, where that prints it, and said where it would not.
 */
export function showHeading(project: Project, id: string, shown: boolean) {
  const node = project.node(id);
  if (!node) return;
  const usual = !!node.title.trim();
  project.setPrinted([id], shown ? (usual ? null : true) : false);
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
  return Object.entries(project.designSaid(at)).flatMap(([path, value]) => {
    const [first, name, last, more] = path.split('/');
    return first === 'styles' && last === 'based' && !more && value === 'text'
      ? [stepOf(name)]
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
    .map((name) => ({ name, label: styleName(project, name), ofType: true }));
  for (const row of apart(ofType).sort((a, b) => a.label.localeCompare(b.label)))
    out.set(row.name, row);
  if (now && !out.has(now)) out.set(now, { name: now, label: styleName(project, now) });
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

/**
 * What a style is called: a kind of paragraph by its name; one that a part of
 * the document is set in by the part's; what the program makes, as the pages
 * call it; any other by its own.
 */
export function styleName(project: Project, name: string): string {
  if (specOf(name) || project.passageKinds.some((kind) => kind.id === name))
    return kindName(name, project.passageKinds);
  const part = partSpec(name);
  if (part) return part.label();
  return calledOnPages(name) ?? name;
}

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
  project.sayDesign(at, { [`styles/${asStep(name)}/based`]: 'text' });
  return name;
}
