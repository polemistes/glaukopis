/**
 * What the panel beside the pages says of what is taken: what it is called on the
 * path, and the few things most asked of it, as they are. An element is
 * called by its own name, and nothing is called a chapter: what a document is
 * divided into is the document's (`levels` in its design,
 * `crates/pages/README.md`).
 */

import { languages, t } from '$lib/i18n';
import type { MapBox, PageOf, TextLook } from '$lib/api/pages';
import { familyOf } from '$lib/fonts/said';
import { levelsAt } from '$lib/document/levels';
import { kindName } from '$lib/editor/base/kinds';
import { fieldName } from '$lib/figures/fields';
import type { OwnKind } from '$lib/api/documents';
import { kindsAt, kindsOn } from '$lib/project/model/document-kinds';
import {
  isThere,
  ordinaryIn,
  POINT_KINDS,
  pointOf,
  type BasedKind,
} from '$lib/project/model/families';
import { partSpec } from '$lib/project/model/parts';
import type { Project } from '$lib/project/model/project.svelte';
import { inlineText } from '$lib/project/model/text';
import { designName, isNamed } from './names';
import { isPictureBox, stepOf, type There, type Way } from './ways';
import { isOpen } from './shapes/runs';

/** What is read to say what something is. */
export interface About {
  project: Project;
  /** The element whose document the pages are of. */
  at: string;
  pages: readonly PageOf[];
  single: boolean;
  /** What elements without a name are called, by their ids: also what the fields in them say. */
  called: Readonly<Record<string, string>>;
  /** The elements that boxes contain, by their ids: the first and the last page that each stands on in such a box. */
  boxed?: Readonly<Record<string, readonly [number, number]>>;
}

/** A page by its number as it is printed, or its count where it has none. */
export const pageName = (pages: readonly PageOf[], n: number) => pages[n - 1]?.label || String(n);

/** What the fields of a text are called that is one paragraph with nothing else in it, as that of a box with the number of the page; nothing of any other. */
function fieldsNamed(project: Project, id: string): string {
  if (project.fragment(id, 'body')?.length !== 1) return '';
  const [block] = project.blocksOf(id);
  if (block?.kind !== 'paragraph') return '';
  const others = block.content.filter((one) => one.kind !== 'text' || one.text.trim());
  if (!others.length || others.some((one) => one.kind !== 'field')) return '';
  return inlineText(block.content, false, fieldName).trim();
}

/** What an element is called: by its own name, or else by the division of the document that it is, or by the fields that alone stand in it. */
export const elementName = (
  { project, called }: Pick<About, 'project' | 'called'>,
  id: string,
): string =>
  project.node(id)?.title.trim() || called[id] || fieldsNamed(project, id) || t('project-untitled');

/** Whether the name of a box is one that the program gave it when it was drawn (`drawBox` in `drawn-boxes.ts`), and says nothing to the writer. */
export const isNameOfDrawn = (name: string): boolean =>
  /^b(?=.*[0-9A-Z])[0-9A-Za-z]{8}$/.test(name);

/**
 * What is called otherwise than by a kind of the writer's, by the styles that
 * the design has for it, and for what is nearer said of it (`contents-2`):
 * things that stand in a text, and what the program makes.
 */
const OF_DESIGN: Readonly<Record<string, string>> = {
  note: 'pages-thing-note',
  endnote: 'pages-thing-note',
  figure: 'pages-thing-picture',
  equation: 'pages-thing-formula',
  table: 'pages-thing-table',
  contents: 'pages-made-contents',
  'list-of-figures': 'pages-made-figure',
  'list-of-tables': 'pages-made-table',
  reference: 'pages-made-work',
  'title-page-title': 'pages-made-title',
  'title-page-subtitle': 'pages-made-subtitle',
  'title-page-authors': 'pages-made-authors',
  'title-page-affiliation': 'pages-made-affiliation',
  'title-page-roles': 'pages-made-roles',
  'title-page-date': 'pages-made-date',
  'half-title': 'pages-made-half-title',
  keywords: 'pages-made-keywords',
  'notes-title': 'pages-thing-heading',
  'notes-name': 'pages-thing-heading',
  continued: 'pages-style-continued',
};

/** The kinds of a document, or those that the text of an element is read by on its pages. */
export const kindsHere = (
  { project, at }: Pick<About, 'project' | 'at'>,
  element?: string | null,
): readonly OwnKind[] => (element ? kindsOn(project, at, element) : kindsAt(project, at));

/**
 * The kind that a style is of, where it is of one that is no plain text: of one that looks otherwise at each depth, or after
 * something, the style says that last. `element` is the one whose text has it, where it is asked of a text on the pages.
 */
export function kindOfStyle(
  about: Pick<About, 'project' | 'at'>,
  style: string,
  element?: string | null,
): string | undefined {
  const kind = kindTaken(about, style, element);
  return kind === ordinaryIn(kindsHere(about, element)) ? undefined : kind;
}

/** The same, and the ordinary kind too. */
export function kindTaken(
  about: Pick<About, 'project' | 'at'>,
  style: string,
  element?: string | null,
): string | undefined {
  const own = kindsHere(about, element);
  const kind = style.replace(/-(\d+|after-.+)$/, '');
  return [style, kind].find((id) => isThere(id, own));
}

/**
 * What a text is, by the name of its style in the design: a paragraph by
 * its kind, as the writer knows that; what the program makes by what it is;
 * one whose style is of the design alone, as that of a dedication, is a
 * paragraph. `element` is the one that it stands in, where it is one text.
 */
export function textName(
  about: Pick<About, 'project' | 'at'>,
  style: string,
  element?: string | null,
): string {
  if (style === 'heading' || style.startsWith('heading-')) return t('pages-thing-heading');
  const id = kindOfStyle(about, style, element);
  if (id) return kindName(id, kindsHere(about, element));
  return calledOnPages(style) ?? t('pages-thing-paragraph');
}

/**
 * What the pages call a style of the design that is none of the writer's
 * kinds: a heading, or what the program makes, with what is nearer said of
 * it (`contents-2`); nothing where they call it nothing of its own.
 */
function calledOnPages(style: string): string | null {
  if (style === 'heading' || style.startsWith('heading-')) return t('pages-thing-heading');
  for (let name = style; name; name = name.slice(0, Math.max(0, name.lastIndexOf('-'))))
    if (OF_DESIGN[name]) return t(OF_DESIGN[name]);
  return null;
}

/**
 * What a style is called in a list of them all: words that the engine sets in one of their own or that a mark
 * is given, and what is called as another where it stands on a page.
 */
const LISTED: Readonly<Record<string, string>> = {
  endnote: 'pages-style-endnote',
  'notes-title': 'pages-style-notes-title',
  'notes-name': 'pages-style-notes-name',
  em: 'editor-italic',
  strong: 'editor-bold',
  smallcaps: 'editor-small-capitals',
  underline: 'editor-underline',
  strike: 'editor-struck',
  // Of the words that have the mark, where the document has no kind of that name.
  code: 'editor-code-words',
  sup: 'editor-superscript',
  sub: 'editor-subscript',
  lead: 'pages-style-lead',
  'line-margin': 'pages-thing-margin',
  running: 'pages-style-running',
  'note-call': 'pages-style-note-call',
  'todo-done': 'pages-style-todo-done',
  'number-margin': 'pages-style-number-margin',
  'number-text': 'pages-style-number-text',
  'entry-authors': 'pages-style-entry-authors',
};

/** Whether the sign before a paragraph of a style is a bullet, and no number: of the kinds of lists, those that count nothing. */
function hasBullet(style: string, own: readonly BasedKind[]): boolean {
  const point = pointOf(style.replace(/-done$/, ''), own);
  return !!point && point !== 'number';
}

/** The style of a level's name, or of its entry in a contents, with the id of the level: `heading-chapter`. */
const OF_LEVEL = /^(heading|contents)-(.*[^\d].*)$/;

/**
 * What a style of the design is called, whatever it is of: a kind by its name, the name of a level or its entry
 * in a contents by the level, what the program makes and what a mark gives by what that is; the number or the
 * sign before one, one so deep, and one that stands after another, by those. Any other has its own name,
 * as it is said, with a large letter first.
 */
export function styleTold(about: Pick<About, 'project' | 'at'>, style: string): string {
  const { project, at } = about;
  const told = (name: string) => styleTold(about, name);
  const own = kindsAt(project, at);
  if (isThere(style, own)) return kindName(style, own);
  if (style.endsWith('-sign')) {
    const of = style.slice(0, -5);
    return t(hasBullet(of, own) ? 'pages-style-bullet' : 'pages-style-sign', { style: told(of) });
  }
  const [, first, after] = /^(.+?)-after-(.+)$/.exec(style) ?? [];
  if (first) return t('pages-style-after', { style: told(first), after: told(after) });
  if (style === 'heading') return t('pages-all-names');
  // All lists are one kind to what stands after them.
  if (style === 'list') return told(POINT_KINDS.sign);
  const [, of, id] = OF_LEVEL.exec(style) ?? [];
  if (of) {
    const level = levelsAt(project, at).called(id);
    return t(of === 'heading' ? 'pages-level-name' : 'pages-level-entry', { level });
  }
  const [, over, depth] = /^(.+)-(\d+)$/.exec(style) ?? [];
  if (over) return t('pages-style-depth', { style: told(over), depth });
  const word = LISTED[style] ?? OF_DESIGN[style];
  if (word) return t(word);
  const part = partSpec(style);
  if (part) return part.label();
  const plain = style.replaceAll(/[-_]+/g, ' ').trim() || style;
  return plain.charAt(0).toLocaleUpperCase() + plain.slice(1);
}

/** That something stands right after such as a style is of: after a quotation, or after the heading of a level. */
export function afterTold(about: Pick<About, 'project' | 'at'>, style: string): string {
  const [, of, id] = OF_LEVEL.exec(style) ?? [];
  if (of === 'heading')
    return t('pages-after-heading', { level: levelsAt(about.project, about.at).called(id) });
  if (/^heading(-\d+)?$/.test(style)) return t('pages-after-any-heading');
  return t('pages-after', { style: styleTold(about, style) });
}

/** The marks that words are given, of which there are not so and so many: *All words in Italic*. */
const MARKS: ReadonlySet<string> = new Set([
  ...['em', 'strong', 'smallcaps', 'underline', 'strike', 'sup', 'sub'],
]);
/** The styles that are called as several already: *All Foreign words*. */
const SEVERAL: ReadonlySet<string> = new Set([
  ...['foreign', 'lead', 'keywords', 'entry-authors', 'running'],
  ...['title-page-authors', 'title-page-roles'],
]);

/** The name of a heading, or its number, that is of no level of the document but so deep: `heading-2`, `heading-2-sign`. */
const OF_DEPTH = /^heading(?:-(\d+))?(-sign)?$/;

/**
 * All that a style of the design is of, by the name that it has in the lists of kinds and of levels: *Every Byline*,
 * *Every Chapter heading*; of the text itself, which all others are based on in the end, *All text*; and of one that
 * stands after another, *After Quotation*.
 */
export function everyTold(about: Pick<About, 'project' | 'at'>, style: string): string {
  const after = /-after-(.+)$/.exec(style)?.[1];
  if (after) return afterTold(about, after);
  const [heading, depth, number] = OF_DEPTH.exec(style) ?? [];
  if (heading) {
    const of = number ? 'pages-every-heading-number' : 'pages-every-any-heading';
    return depth ? t(`${of}-depth`, { depth }) : t(of);
  }
  const isNumber = style.endsWith('-sign');
  const [, of, id] = OF_LEVEL.exec(isNumber ? style.slice(0, -5) : style) ?? [];
  if (of && !(isNumber && of === 'contents')) {
    const level = levelsAt(about.project, about.at).called(id);
    if (isNumber) return t('pages-every-number', { level });
    return t(of === 'heading' ? 'pages-every-heading' : 'pages-every-entry', { level });
  }
  if (style === 'text') return t('pages-every-text');
  const told = { style: styleTold(about, style) };
  if (MARKS.has(style)) return t('pages-every-word', told);
  return t(SEVERAL.has(style) ? 'pages-every-several' : 'pages-every', told);
}

/** All pages of a design, by what that is called; of one that has no name of its own, all that are like the one that is taken. */
export function everyPageTold(design: string, called?: string): string {
  return isNamed(design, called)
    ? t('pages-every-page-of', { design: designName(design, called) })
    : t('pages-every-page');
}

/** What an image, a table or a formula is called that stands in a box by itself. */
function figureName({ things }: MapBox): string {
  const kind = things[0]?.kind;
  if (kind === 'table') return t('pages-thing-table');
  return t(kind === 'formula' ? 'pages-thing-formula' : 'pages-thing-picture');
}

/** A box no wider or no higher than this is a line, in points. */
const AS_LINE = 4;

/**
 * What a box is called: any with a text in it is a text box, whoever that text is of; one that waits is called by
 * what it waits for, and one that holds an image or a table by itself is that. One with nothing in it is a line or a
 * shape where it is seen on paper, by its ground or its border: a line where it is open, or as thin as one.
 */
export function boxName(box: MapBox | undefined): string {
  if (!box) return t('pages-box');
  if (box.waits) return t(box.waits === 'image' ? 'pages-box-image' : 'pages-box-element');
  if (box.carries === 'figure') return figureName(box);
  if (box.carries === 'number') return t('pages-number');
  if (box.carries === 'notes') return t('pages-carries-notes');
  if (isPictureBox(box)) return t('pages-box-image');
  if (['text', 'element', 'name'].includes(box.carries)) return t('pages-box-text');
  if (box.carries !== 'nothing' || !(box.ground || box.border)) return t('pages-box');
  const isLine = isOpen(box.shape) || Math.min(box.width, box.height) <= AS_LINE;
  return t(isLine ? 'pages-add-line' : 'pages-add-shape');
}

/** What a step of the path is called. */
export function nameOf(way: Way, about: About, there?: There): string {
  const { project, at, pages } = about;
  switch (stepOf(way)) {
    case 'document':
      return elementName(about, at);
    case 'element':
      return elementName(about, way.element ?? at);
    case 'kind':
      return styleTold(about, way.kind!.id);
    case 'level': {
      const { look, called: level } = way.level!;
      return t(`pages-level-${look}`, { level });
    }
    case 'page':
      return t('pages-page', { number: pageName(pages, way.page) });
    case 'box':
      return boxName(there?.box);
    case 'table':
      return t('pages-thing-table');
    case 'cell':
      return t('pages-cell');
    case 'thing': {
      const { kind, style, place } = way.thing!;
      // The number of an element that stands by itself is that, whatever style it has.
      if (place.steps.length === 1 && place.steps[0] === 'number') return t('pages-number');
      if (kind === 'text')
        return style === 'line-margin'
          ? t('pages-thing-margin')
          : textName(about, style, place.element);
      if (kind === 'note') return t('pages-thing-note');
      return t(kind === 'picture' ? 'pages-thing-picture' : 'pages-thing-formula');
    }
    case 'sign':
      return styleTold(about, way.sign!.style);
    case 'line':
      return t('pages-line');
    case 'word':
      return t('doing-words');
    case 'space':
      return t('pages-space');
  }
}

/** One of the things that are most asked of what is taken. */
export interface Fact {
  /** What it is, by which the tests and the scripts know it. */
  id: string;
  name: string;
  value: string;
}

const MM_PER_PT = 25.4 / 72;
/** What is as good as nought has no sign before it. */
const written = (n: number, digits: number) =>
  n.toLocaleString(languages.current, {
    maximumFractionDigits: digits,
    useGrouping: false,
    signDisplay: 'negative',
  });
const number = (n: number) => written(n, 1);
/** A number as the language writes it, no more exact than to a hundredth. */
export const hundredths = (n: number) => written(n, 2);
/** Lengths of pages, boxes and pictures are told in millimetres, and those of letters in points. */
const mm = (points: number) => t('pages-mm', { length: number(points * MM_PER_PT) });
const pt = (points: number) => t('pages-pt', { length: number(points) });
/** A length as it is told, in its unit. */
export const lengthTold = (points: number, unit: 'mm' | 'pt') =>
  unit === 'mm' ? mm(points) : pt(points);
export const mmBoth = (width: number, height: number) =>
  t('pages-mm-both', { width: number(width * MM_PER_PT), height: number(height * MM_PER_PT) });

/** What a box carries. */
export function carried(box: MapBox, about: About): string {
  switch (box.carries) {
    case 'element':
      return elementName(about, box.said ?? '');
    case 'figure':
      return figureName(box);
    case 'text':
      return t('pages-carries-text');
    case 'name':
      return t('pages-carries-name');
    case 'number':
      return t('pages-number');
    case 'notes':
      return t('pages-carries-notes');
    default:
      return t('pages-carries-nothing');
  }
}

/** How far the spaces of a line must be from their best before that is said: where the choice of lines calls one tight or open (`class` in `crates/pages/src/set/lines.rs`). */
const APART = 0.5;
/** How the spaces of a line are, in a word: the name of the message. */
const SPACES_TOLD = ['pages-tight', 'pages-normal', 'pages-open'] as const;
export const spacesTold = (spaces: number) =>
  SPACES_TOLD[spaces < -APART ? 0 : spaces > APART ? 2 : 1];

/** What is told also of what can be adjusted, by its id: what a box has in it, how small its text was made, and which pages are an element's. */
export const ALWAYS_TOLD: readonly string[] = ['carries', 'shrunk', 'pages'];

/**
 * The few things most asked of what is taken, as they are, where they are only told and not
 * adjusted (`adjusting.ts`). `look` is how its text is set,
 * once that is known; `there` where it stands, with the box, the thing and
 * the line as the map of the page has them.
 */
export function factsOf(way: Way, about: About, there?: There, look?: TextLook | null): Fact[] {
  const { pages } = about;
  const fact = (id: string, name: string, value: string): Fact => ({ id, name, value });
  const size = (width: number, height: number) =>
    fact('size', t('pages-size'), mmBoth(width, height));
  const letters = () =>
    look
      ? [
          fact('font', t('pages-font'), familyOf(look.font)),
          fact('size', t('pages-size'), pt(look.size)),
        ]
      : [];
  /** How small a text was made to have room in its box. */
  const shrunk = (scale = there?.thing?.scale) =>
    scale === undefined
      ? []
      : [
          fact(
            'shrunk',
            t('pages-shrunk'),
            t('adjust-percent', { percent: number(Math.round(scale * 100)) }),
          ),
        ];
  switch (stepOf(way)) {
    case 'document':
      return [fact('pages', t('pages-title'), number(pages.length))];
    case 'kind':
    case 'level':
      return [];
    case 'element': {
      const own = pages.flatMap((page, i) => (page.on === way.element ? [i + 1] : []));
      const [first, last] = [own[0], own.at(-1)].map((n) => pageName(pages, n ?? way.page));
      return [fact('pages', t('pages-title'), first === last ? first : `${first}–${last}`)];
    }
    case 'page': {
      const page = pages[way.page - 1];
      return page ? [fact('size', t('adjust-paper'), mmBoth(page.width, page.height))] : [];
    }
    case 'box':
      return there?.box
        ? [
            ...(there.box.carries === 'text'
              ? []
              : [fact('carries', t('pages-carries'), carried(there.box, about))]),
            size(there.box.width, there.box.height),
            ...shrunk(there.box.things.find((thing) => thing.scale)?.scale),
          ]
        : [];
    case 'table':
    case 'cell':
      return there ? [fact('width', t('pages-width'), mm(there.area.width))] : [];
    case 'thing':
      if (way.thing?.kind === 'picture')
        return there ? [size(there.area.width, there.area.height)] : [];
      if (way.thing?.kind === 'formula') return letters();
      return [
        ...letters(),
        ...(look ? [fact('spacing', t('pages-line-spacing'), pt(look.lineSpacing))] : []),
        ...shrunk(),
      ];
    case 'line': {
      if (!there?.line) return [];
      return [fact('spaces', t('pages-spaces'), t(spacesTold(there.line.spaces ?? 0)))];
    }
    case 'sign':
    case 'word':
      return [...letters(), ...shrunk()];
    case 'space':
      return there
        ? [fact('width', t('pages-width'), pt(there.area.width / (there.thing?.scale ?? 1)))]
        : [];
  }
}
