/**
 * What a box contains, as its panel says it and lets it be chosen: an element
 * that no other box has, or the text of the document that runs
 * from page to page; and the style of the text in it. Plain functions over the
 * project and the map of a page, tested on their own. Nothing is said of a
 * chapter: only what the document itself says.
 */

import type { BoxSaid, MapBox, PageOf } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { kindName } from '$lib/editor/base/kinds';
import { t } from '$lib/i18n';
import { kindsAt } from '$lib/project/model/document-kinds';
import { hasSign, isDraft, isOfWords, ordinaryIn, POINT_KINDS } from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { isLeftOut, isOut, isWithoutText, standingOf } from '$lib/project/model/standing';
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
  /** It is printed, and no other box has it, so that this can contain it. */
  free: boolean;
}

/** The box that is to contain something, as far as what is free for it goes. */
export interface For {
  /** The element that it contains now. */
  now?: string | null;
  /** The element whose page it is on, where that has pages of its own: it stands in no box on them, nor does what it stands in. */
  on?: string | null;
}

/** Whether an element is in the main text of the document at `at` where it stands: nothing over it is left out of that, or in a box. */
export function isInText(project: Project, id: string, at: string): boolean {
  const over = project.pathTo(id).at(-2);
  if (!over || isWithoutText(project.node(id))) return false;
  return project.pathTo(id).includes(at) && standingOf(project, at, over) === 'text';
}

/**
 * The elements of the document at `at`, in the order of the tree, each by its
 * name and whether a box can contain it: any but one that another box has, which is
 * the only one it stands in, and one that is *Not printed* or stands under such, of which a box would show
 * nothing. Being chosen takes it out of the text it stands in, that of the document or of what is in
 * another box; what stands under it goes along, but for what has a box itself. Not
 * the top, whose name is the title. Read from the tree alone, without the texts,
 * however many there are.
 */
export function elementsOf(
  about: Pick<About, 'project' | 'at' | 'called'>,
  { now = null, on = null }: For = {},
): ElementRow[] {
  const { project, at } = about;
  const children = project.tree(at).children;
  const boxes = project.inBoxes(at);
  const itself = new Set(on ? project.pathTo(on) : []);
  const out: ElementRow[] = [];
  const walk = (id: string, depth: number, isUnderOut: boolean) => {
    for (const child of children.get(id) ?? []) {
      const has = boxes.get(child);
      const isLeft = isUnderOut || isLeftOut(project.node(child));
      const isFree = (!has || has.gone) && !itself.has(child) && !isLeft;
      out.push({
        id: child,
        name: elementName(about, child),
        depth,
        free: child === now || isFree,
      });
      walk(child, depth + 1, isLeft);
    }
  };
  walk(at, 0, false);
  return out;
}

/** The elements that new texts can go in, in the same order: the document itself first, and none that is *Not printed*. */
export function placesForNew(about: Pick<About, 'project' | 'at' | 'called'>): ElementRow[] {
  const { project, at } = about;
  const rows = elementsOf({ project, at, called: about.called });
  return [
    { id: at, name: elementName(about, at), depth: 0, free: true },
    ...rows.map((row) => ({ ...row, depth: row.depth + 1, free: !isOut(project, at, row.id) })),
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
  /** It is one of the type's own, of those its design has for paragraphs, and no kind of paragraph. */
  ofType?: boolean;
}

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
 * the kinds of paragraph of the document and the points of lists, and the styles made for text in the design of the
 * document; then those of the type, every style of its design that a
 * paragraph can be set in, as the core tells it (`DesignShown.styles`), by
 * what they are called; and the one it is of now, where that is none of them.
 * None is a kind that is not printed, or that has a sign in the place of words, as a break.
 */
export function textStylesOf(project: Project, at: string, now?: string | null): StyleRow[] {
  const own = kindsAt(project, at);
  const isStyle = (name: string) =>
    name !== ordinaryIn(own) && !isDraft(name, own) && !hasSign(name, own);
  const kinds = [...own.map(({ id }) => id), ...Object.values(POINT_KINDS)].filter(
    (id) => isStyle(id) && !isOfWords(id, own),
  );
  const out = new Map<string, StyleRow>();
  for (const id of kinds) out.set(id, { name: id, label: kindName(id, own) });
  for (const name of ownStyles(project, at))
    if (!out.has(name)) out.set(name, { name, label: name });
  const ofType = (documents.shownAt(project, at)?.styles ?? [])
    .filter((name) => !out.has(name) && isStyle(name))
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
