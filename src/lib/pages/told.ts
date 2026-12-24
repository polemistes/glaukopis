/**
 * What the panel beside the pages says of what is taken: what it is called on the
 * path, and the few things most asked of it, as they are. An element is
 * called by its own name, and nothing is called a chapter: what a document is
 * divided into is the document's (`levels` in its design,
 * `crates/pages/README.md`).
 */

import { languages, t } from '$lib/i18n';
import type { MapBox, Margin, PageOf, TextLook } from '$lib/api/pages';
import { kindName, specOf } from '$lib/editor/base/kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { stepOf, type There, type Way } from './ways';

/** What is read to say what something is. */
export interface About {
  project: Project;
  /** The element whose document the pages are of. */
  at: string;
  pages: readonly PageOf[];
  single: boolean;
  /** What elements without a name are called, by their ids. */
  called: Readonly<Record<string, string>>;
  /** The elements that boxes contain, by their ids: the first and the last page that each stands on in such a box. */
  boxed?: Readonly<Record<string, readonly [number, number]>>;
  /** What an other part of the document is called, by its id (`called` of `levelsAt`). */
  part?: (id: string) => string;
}

/** A page by its number as it is printed, or its count where it has none. */
export const pageName = (pages: readonly PageOf[], n: number) => pages[n - 1]?.label || String(n);

/** What an element is called: by its own name, or else by the division of the document that it is. */
export const elementName = (
  { project, called }: Pick<About, 'project' | 'called'>,
  id: string,
): string => project.node(id)?.title.trim() || called[id] || t('project-untitled');

/**
 * What is called otherwise than by a kind of the writer's, by the styles that
 * the design has for it, and for what is nearer said of it (`contents-2`):
 * things that stand in a text, and what the program makes.
 */
const OF_DESIGN: Readonly<Record<string, string>> = {
  note: 'pages-thing-note',
  endnote: 'pages-thing-note',
  caption: 'pages-thing-caption',
  'caption-table': 'pages-thing-table-caption',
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
};

/**
 * What a text is, by the name of its style in the design: a paragraph by
 * its kind, as the writer knows that; what the program makes by what it is;
 * one whose style is of the design alone, as that of a dedication, is a
 * paragraph.
 */
export function textName(project: Project, style: string): string {
  if (style === 'heading' || style.startsWith('heading-')) return t('pages-thing-heading');
  // Of a kind that looks otherwise at each depth, the style has the depth last.
  const kind = style.replace(/-\d+$/, '');
  const own = project.passageKinds;
  const known = (id: string) => id !== 'text' && (!!specOf(id) || own.some((k) => k.id === id));
  const id = [style, kind].find(known);
  if (id) return kindName(id, own);
  return calledOnPages(style) ?? t('pages-thing-paragraph');
}

/**
 * What the pages call a style of the design that is none of the writer's
 * kinds: a heading, or what the program makes, with what is nearer said of
 * it (`contents-2`); nothing where they call it nothing of its own.
 */
export function calledOnPages(style: string): string | null {
  if (style === 'heading' || style.startsWith('heading-')) return t('pages-thing-heading');
  for (let name = style; name; name = name.slice(0, Math.max(0, name.lastIndexOf('-'))))
    if (OF_DESIGN[name]) return t(OF_DESIGN[name]);
  return null;
}

/** What a margin is called. */
export function marginName(margin: Margin, single = false): string {
  // Where no page faces another there is no spine, and the inner is at the left.
  if (margin === 'inner') return t(single ? 'pages-margin-left' : 'pages-margin-inner');
  if (margin === 'outer') return t(single ? 'pages-margin-right' : 'pages-margin-outer');
  return t(margin === 'top' ? 'pages-margin-top' : 'pages-margin-foot');
}

/** What a box is called: any with a text in it is a text box, whoever that text is of. */
export const boxName = (box: MapBox | undefined): string => {
  if (box?.carries === 'image') return t('pages-thing-picture');
  if (box?.carries === 'number') return t('pages-number');
  const text = ['text', 'element', 'part', 'name', 'words'].includes(box?.carries ?? '');
  return t(text ? 'pages-box-text' : 'pages-box');
};

/** What a step of the path is called. */
export function nameOf(way: Way, about: About, there?: There): string {
  const { project, at, pages, single } = about;
  switch (stepOf(way)) {
    case 'document':
      return elementName(about, at);
    case 'element':
      return elementName(about, way.element ?? at);
    case 'kind':
      // What every name has is said of the style that all names are based on.
      return way.kind!.id === 'heading' ? t('pages-all-names') : textName(project, way.kind!.id);
    case 'level': {
      const { look, called: level } = way.level!;
      return t(`pages-level-${look}`, { level });
    }
    case 'page':
      return t('pages-page', { number: pageName(pages, way.page) });
    case 'margin':
      return marginName(way.margin!, single);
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
        return style === 'line-margin' ? t('pages-thing-margin') : textName(project, style);
      if (kind === 'note') return t('pages-thing-note');
      if (kind === 'caption') return textName(project, style);
      return t(kind === 'picture' ? 'pages-thing-picture' : 'pages-thing-formula');
    }
    case 'line':
      return t('pages-line');
    case 'word':
      return t('pages-word');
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
const written = (n: number, digits: number) =>
  n.toLocaleString(languages.current, { maximumFractionDigits: digits, useGrouping: false });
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
    case 'part':
      // An other part, by its id, as the writer calls it.
      return box.said ? (about.part?.(box.said) ?? box.said) : '';
    case 'element':
      return elementName(about, box.said ?? '');
    case 'figure': {
      const kind = box.things[0]?.kind;
      if (kind === 'table') return t('pages-thing-table');
      return t(kind === 'formula' ? 'pages-thing-formula' : 'pages-thing-picture');
    }
    case 'words':
      // Words that are the number of the page are that, whatever stands about it.
      return box.said?.includes('{page}') ? t('pages-carries-number') : t('pages-carries-words');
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
export const SPACES_TOLD = ['pages-tight', 'pages-normal', 'pages-open'] as const;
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
      ? [fact('font', t('pages-font'), look.font), fact('size', t('pages-size'), pt(look.size))]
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
      return page ? [size(page.width, page.height)] : [];
    }
    case 'margin': {
      const area = there?.area;
      if (!area) return [];
      const upright = way.margin === 'top' || way.margin === 'foot';
      return [fact('width', t('pages-width'), mm(upright ? area.height : area.width))];
    }
    case 'box':
      return there?.box
        ? [
            ...(there.box.carries === 'text' || there.box.carries === 'image'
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
    case 'word':
      return [...letters(), ...shrunk()];
    case 'space':
      return there
        ? [fact('width', t('pages-width'), pt(there.area.width / (there.thing?.scale ?? 1)))]
        : [];
  }
}
