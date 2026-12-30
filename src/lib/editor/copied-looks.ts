/**
 * How what is copied looks where another program takes it: as it looks where it is written, with
 * all that HTML can say. The kinds of paragraph and of words are as the design of the document has
 * them, small capitals and highlights are said as styles, a point to do has its box, a note is a
 * note with its words after the text, a table has its lines, and an image comes with it.
 *
 * What Glaukopis reads back is what is said of each thing by its attributes (`schema.ts`), and none
 * of this: a style that would be read as a mark stands on an element with `data-look`, whose styles
 * the schema passes over, and what is no part of the text has `data-for-others`, which it leaves out.
 */

import type { DesignShown } from '$lib/api/design';
import {
  kindHere,
  ordinaryKind,
  POINT_KINDS,
  pointOf,
  type BasedKind,
} from '$lib/project/model/families';
import { formOf } from '$lib/project/model/points';
import { kindLook, signsIn } from './base/kinds';

/** What is asked of a document to show others what is copied of it. */
export interface Shown {
  language: string | null | undefined;
  own: readonly BasedKind[];
  design?: DesignShown;
  /** An image as others can take it, with its size; nothing where it cannot be had now. */
  image?: (file: string, extension: string) => { src: string; ratio: number } | null;
  /** The notes of what is made a part at a time. */
  notes?: NotesHeld;
}

/** The notes of the parts of a copy: how many there have been, and their words, which stand after the last part. */
export interface NotesHeld {
  count: number;
  words: Element[];
}

/** How wide the text of a page is, in pixels: an image is as wide a part of it as it is of the text. */
const TEXT = 605;
/** An em space for each step that a line of verse is set in. */
const STEP = '\u2003';

/** Text that is there for other programs, and is no part of what is copied. */
function aside(doc: Document, words: string): HTMLElement {
  const span = doc.createElement('span');
  span.setAttribute('data-for-others', '');
  span.textContent = words;
  return span;
}

/** Puts about the words of an element what the look of its kind says stands there. */
function signs(el: Element, [before, after]: readonly [string, string]) {
  if (before) el.prepend(aside(el.ownerDocument, before));
  if (after) el.append(aside(el.ownerDocument, after));
}

/** Has what stands in an element look so, by a style that Glaukopis does not read as marks. */
function dress(el: Element, look: string) {
  if (!look || !el.firstChild) return;
  const inner = el.ownerDocument.createElement('span');
  inner.setAttribute('data-look', '');
  inner.setAttribute('style', look);
  inner.append(...el.childNodes);
  el.append(inner);
}

/** Says a style of an element besides what it says itself. */
function style(el: Element, said: string) {
  const was = el.getAttribute('style')?.trim() ?? '';
  if (said)
    el.setAttribute(
      'style',
      `${was}${was && !was.endsWith(';') ? ';' : ''}${was ? ' ' : ''}${said}`,
    );
}

/** The notes, each a note where the program that takes them knows the HTML of LibreOffice, and else a raised number that leads to its words. */
function showNotes(root: ParentNode & Node, doc: Document, held?: NotesHeld) {
  const holders = [...root.querySelectorAll('span[data-footnote]')];
  const first = root.firstElementChild;
  // Rows of a table by themselves have nothing after them where the words could stand.
  const loose = !!first && ['TR', 'TD', 'TH', 'TBODY'].includes(first.tagName);
  const before = held?.count ?? 0;
  holders.forEach((note, i) => {
    const words = note.querySelector(':scope > span')!;
    note.setAttribute('data-note', words.innerHTML);
    if (loose) return note.replaceChildren(` [${words.textContent}]`);
    const n = before + i + 1;
    const link = (name: string, to: string, className: string) => {
      const a = doc.createElement('a');
      a.className = className;
      a.setAttribute('name', name);
      a.setAttribute('href', `#${to}`);
      return a;
    };
    const [sign, text] = [`sdfootnote${n}anc`, `sdfootnote${n}sym`];
    const anchor = link(sign, text, 'sdfootnoteanc');
    anchor.append(doc.createElement('sup'));
    anchor.firstElementChild!.textContent = String(n);
    note.replaceChildren(anchor);
    const said = doc.createElement('div');
    said.id = `sdfootnote${n}`;
    said.setAttribute('data-for-others', '');
    const line = said.appendChild(doc.createElement('p'));
    line.className = 'sdfootnote';
    const back = line.appendChild(link(text, sign, 'sdfootnotesym'));
    back.textContent = String(n);
    line.append(' ', ...words.childNodes);
    if (held) held.words.push(said);
    else root.appendChild(said);
  });
  if (held && !loose) held.count += holders.length;
}

/** Where something that stands by itself does: as it says itself, or as the design has it. */
const standsAt = (el: Element | null, usual: string | undefined) =>
  el?.getAttribute('data-align') || (usual && usual !== 'justified' ? usual : 'center');

/**
 * The lines of a table: over it, under its headings and under it, or between all that is in it, as the design has
 * them. Said by what HTML has had for it from the first, since Writer has no room beside the words of a cell of
 * which the lines are said as styles.
 */
function showTable(table: Element, lines: DesignShown['lines'] | undefined) {
  const has = lines ?? {
    top: true,
    head: true,
    foot: true,
    rows: false,
    columns: false,
    bold: false,
  };
  const isGrid = has.rows || has.columns;
  const [over, under] = [isGrid || has.top, isGrid || has.foot];
  const between = has.rows && has.columns ? 'all' : has.rows ? 'rows' : has.columns ? 'cols' : null;
  const said = {
    border: over || under || has.head ? '1' : '0',
    bordercolor: '#000000',
    frame: over && under ? 'hsides' : over ? 'above' : under ? 'below' : 'void',
    rules: between ?? (has.head ? 'groups' : 'none'),
    cellspacing: '0',
    cellpadding: '5',
  };
  for (const [name, value] of Object.entries(said)) table.setAttribute(name, value);
  style(table, 'border-collapse: collapse;');
  const rows = [...table.querySelectorAll('tr')].filter((row) => row.closest('table') === table);
  const isHead = (row: Element) => [...row.children].every((cell) => cell.tagName === 'TH');
  const first = rows.findIndex((row) => !isHead(row));
  if (first > 0) {
    const head = table.ownerDocument.createElement('thead');
    head.append(...rows.slice(0, first));
    table.prepend(head);
  }
  for (const cell of rows.flatMap((row) => [...row.children])) {
    const align = (cell as HTMLElement).style.textAlign || 'left';
    cell.setAttribute('align', align);
    cell.setAttribute('valign', 'top');
    const widths = cell.getAttribute('data-colwidth')?.split(',').map(Number);
    if (widths?.every(Boolean)) cell.setAttribute('width', String(widths.reduce((a, b) => a + b)));
    if (cell.tagName === 'TH' && !has.bold) style(cell, 'font-weight: normal;');
    // One paragraph of text is the cell itself: LibreOffice has room after one that is said to be one.
    const [only, ...more] = cell.children;
    if (only?.tagName === 'P' && !more.length && !only.attributes.length) {
      only.replaceWith(...only.childNodes);
      continue;
    }
    // To those who go by the paragraph and not by its cell.
    const at = align === 'left' ? '' : ` text-align: ${align};`;
    for (const p of cell.querySelectorAll('p'))
      style(p, `margin-top: 0pt; margin-bottom: 0pt;${at}`);
  }
}

/** Has what is copied look, to other programs, as it does where it is written. */
export function showToOthers(
  root: ParentNode & Node,
  { language, own, design, image, notes }: Shown,
) {
  const doc = root.ownerDocument ?? document;
  const each = (selector: string, does: (el: HTMLElement) => void) =>
    root.querySelectorAll<HTMLElement>(selector).forEach(does);

  each('.smallcaps', (el) => style(el, 'font-variant: small-caps;'));
  each('mark[data-ground]', (el) =>
    dress(el, `background-color: ${el.getAttribute('data-ground')};`),
  );
  each('span.kind[data-kind]', (el) => {
    const id = el.getAttribute('data-kind')!;
    dress(el, kindLook(id, 'words', own, design?.kinds).words);
    signs(el, signsIn(design?.kinds[id], language));
  });
  each('span.place-number[data-numbering]', (el) => {
    if (!el.firstChild) return;
    const sup = doc.createElement('sup');
    sup.append(...el.childNodes);
    el.append(sup);
  });
  each('span.linemark[data-indent]', (el) =>
    el.append(aside(doc, STEP.repeat(Number(el.getAttribute('data-indent')) || 0))),
  );
  // Points to do have boxes, and no bullets before those.
  each('ul', (el) => {
    const points = [...el.querySelectorAll('p')];
    if (el.parentElement?.closest('li')) return;
    if (points.every((p) => pointOf(p.getAttribute('data-kind') ?? '', own) === 'tick'))
      el.replaceWith(...points);
  });
  each('p', (el) => {
    const id = el.getAttribute('data-kind') || ordinaryKind();
    // What holds it has set it in: a list, a quotation.
    const isHeld = !!el.parentElement?.closest('li, blockquote');
    const steps = isHeld ? 0 : Number(el.getAttribute('data-indent')) || 0;
    const { block, words } = kindLook(
      id,
      'paragraph',
      own,
      design?.kinds,
      steps * (design?.step || 18),
    );
    if (el.textContent?.trim()) signs(el, signsIn(design?.kinds[kindHere(id, own)], language));
    dress(el, words);
    if (!isHeld) style(el, block);
    if (pointOf(id, own) === 'tick')
      el.prepend(aside(doc, el.hasAttribute('data-done') ? '☑ ' : '☐ '));
  });
  each('ol', (el) => {
    let deep = 0;
    for (let at = el.parentElement; at; at = at.parentElement) if (at.tagName === 'OL') deep++;
    const kind =
      el.querySelector(':scope > li > p')?.getAttribute('data-kind') || POINT_KINDS.number;
    const form = formOf({ kind, sort: 'number', deep }, design?.kinds);
    // Figures are what a list has of itself: said of one within another, LibreOffice gives that dots.
    if (form && form !== '1') el.setAttribute('type', form);
  });
  each('table', (el) => {
    showTable(el, design?.lines);
    const holder = el.closest('figure[data-table]');
    el.setAttribute('align', standsAt(holder, design?.tables.stand));
  });
  each('div[data-equation]', (el) => style(el, 'text-align: center;'));
  each('div.pagebreak[data-what="page"]', (el) => style(el, 'page-break-after: always;'));
  each('figure[data-picture]', (el) => {
    const [file, extension] = el.getAttribute('data-picture')!.split('.');
    const shown = image?.(file, extension);
    if (!shown) return;
    const img = doc.createElement('img');
    const width = Math.round((TEXT * (Number(el.getAttribute('data-width')) || 100)) / 100);
    img.setAttribute('width', String(width));
    img.setAttribute('height', String(Math.round(width / shown.ratio)));
    img.setAttribute('alt', el.getAttribute('data-alt') ?? '');
    img.setAttribute('src', shown.src);
    const line = doc.createElement('p');
    line.setAttribute('align', standsAt(el, design?.figures.stand));
    line.setAttribute('style', 'margin-top: 6pt;');
    line.append(img);
    el.replaceChildren(line);
  });
  // What only the window reads, which some programs stop at.
  each('[style*="--"]', (el) => {
    const said = el.getAttribute('style')!.replace(/--[\w-]+:[^;]*;?\s*/g, '');
    if (said) el.setAttribute('style', said);
    else el.removeAttribute('style');
  });
  showNotes(root, doc, notes);
}
