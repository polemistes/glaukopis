/**
 * What the bar over a page says of what is taken (the plan of the new
 * typesetting, step 9): what it is called on the path, and the few things
 * most asked of it, as they are. An element is called by its own name, and
 * nothing is called a chapter: what a document is divided into is the
 * document's (*Divisions* in `docs/plans/typesetting-anew/steps.md`).
 */

import { languages, t } from '$lib/i18n';
import type { MapBox, PageOf, TextLook } from '$lib/api/pages';
import { kindName, specOf } from '$lib/editor/kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { stepOf, type There, type Way } from './ways';

/** What the bar reads to say what something is. */
export interface About {
  project: Project;
  /** The element whose document the pages are of. */
  at: string;
  pages: readonly PageOf[];
  single: boolean;
}

/** A page by its number as it is printed, or its count where it has none. */
const pageName = (pages: readonly PageOf[], n: number) => pages[n - 1]?.label || String(n);

const elementName = (project: Project, id: string) =>
  project.node(id)?.title.trim() || t('project-untitled');

/**
 * What a text is, by the name of its style in the design: a paragraph by
 * its kind, as the writer knows that; one whose style is of the design
 * alone, as that of a dedication, is a paragraph.
 */
function textName(project: Project, style: string): string {
  if (style === 'heading' || style.startsWith('heading-')) return t('pages-thing-heading');
  // Of a kind that looks otherwise at each depth, the style has the depth last.
  const kind = style.replace(/-\d+$/, '');
  const own = project.passageKinds;
  const known = (id: string) => id !== 'text' && (!!specOf(id) || own.some((k) => k.id === id));
  const id = [style, kind].find(known);
  return id ? kindName(id, own) : t('pages-thing-paragraph');
}

/** What a step of the path is called. */
export function nameOf(way: Way, { project, at, pages, single }: About, there?: There): string {
  switch (stepOf(way)) {
    case 'document':
      return elementName(project, at);
    case 'element':
      return elementName(project, way.element ?? at);
    case 'page':
      return t('pages-page', { number: pageName(pages, way.page) });
    case 'margin':
      // Where no page faces another there is no spine, and the inner is at the left.
      if (way.margin === 'inner') return t(single ? 'pages-margin-left' : 'pages-margin-inner');
      if (way.margin === 'outer') return t(single ? 'pages-margin-right' : 'pages-margin-outer');
      return t(way.margin === 'top' ? 'pages-margin-top' : 'pages-margin-foot');
    case 'box':
      return t(there?.box?.carries === 'text' ? 'pages-box-text' : 'pages-box');
    case 'thing': {
      const { kind, style } = way.thing!;
      if (kind === 'text')
        return style === 'line-margin' ? t('pages-thing-margin') : textName(project, style);
      if (kind === 'note') return t('pages-thing-note');
      if (kind === 'caption') return t('pages-thing-caption');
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
const number = (n: number) =>
  n.toLocaleString(languages.current, { maximumFractionDigits: 1, useGrouping: false });
/** Lengths of pages, boxes and pictures are told in millimetres, and those of letters in points. */
const mm = (points: number) => t('pages-mm', { length: number(points * MM_PER_PT) });
const pt = (points: number) => t('pages-pt', { length: number(points) });
const mmBoth = (width: number, height: number) =>
  t('pages-mm-both', { width: number(width * MM_PER_PT), height: number(height * MM_PER_PT) });

/** What a box carries. */
function carried(box: MapBox): string {
  switch (box.carries) {
    case 'part':
      return box.said ?? '';
    case 'words':
      // Words that are the number of the page are that, whatever stands about it.
      return box.said?.includes('{page}') ? t('pages-carries-number') : t('pages-carries-words');
    case 'text':
    case 'beside':
      return t('pages-carries-text');
    case 'name':
      return t('pages-carries-name');
    case 'picture':
      return t('pages-carries-picture');
    case 'notes':
      return t('pages-carries-notes');
    default:
      return t('pages-carries-nothing');
  }
}

/** How far the spaces of a line must be from their best before that is said: where the choice of lines calls one tight or open (`class` in `lines.rs`). */
const APART = 0.5;

/**
 * The few things most asked of what is taken. `look` is how its text is set,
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
  switch (stepOf(way)) {
    case 'document':
      return [fact('pages', t('pages-title'), number(pages.length))];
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
            ...(there.box.carries === 'text'
              ? []
              : [fact('carries', t('pages-carries'), carried(there.box))]),
            size(there.box.width, there.box.height),
          ]
        : [];
    case 'thing':
      if (way.thing?.kind === 'picture')
        return there ? [size(there.area.width, there.area.height)] : [];
      if (way.thing?.kind === 'formula') return letters();
      return look
        ? [...letters(), fact('spacing', t('pages-line-spacing'), pt(look.lineSpacing))]
        : [];
    case 'line': {
      if (!there?.line) return [];
      const spaces = there.line.spaces ?? 0;
      const said = spaces < -APART ? 'pages-tight' : spaces > APART ? 'pages-open' : 'pages-normal';
      return [fact('spaces', t('pages-spaces'), t(said))];
    }
    case 'word':
      return letters();
    case 'space':
      return there ? [fact('width', t('pages-width'), pt(there.area.width))] : [];
  }
}
