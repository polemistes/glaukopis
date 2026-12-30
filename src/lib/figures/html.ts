/**
 * The text of an element as HTML, for showing it where it is not being
 * written, and for the clipboard. A paragraph is a `p`, with its kind and
 * what else is said of it as data attributes, as the editor draws one, its
 * lines parted by line breaks. The numbers along it belong to the document, and are put in
 * where it is shown (`numberings/drawn.svelte.ts`). Items of a list that stand together are a list of `ul` or
 * `ol`, nested by their indent, so that other programs get lists; each item
 * holds its paragraph. A page or column break is a `div.pagebreak`.
 */

import { citationLabel, isMissing } from '$lib/editor/base/references.svelte';
import { figureWidth, foundAttrs, groundStyle, tableWidth } from '$lib/project/model/schema';
import { isPictureName } from '$lib/files/pictures.svelte';
import { fieldShown } from './fields';
import { languageName, t } from '$lib/i18n';
import { colourOf } from '$lib/util/colours';
import { ordinaryKind, pointOf, type BasedKind } from '$lib/project/model/families';
import { linesOf } from '$lib/project/model/lines';
import { pointsIn, signOf, type Point } from '$lib/project/model/points';
import type { ShownKind } from '$lib/api/design';
import type {
  Block,
  Inline,
  InlineField,
  InlineLineMark,
  InlineText,
  ParagraphBlock,
} from '$lib/api/text';

/** The notes met so far. */
type Notes = { n: number };

/** A line break, as an editor draws it: the style sheet puts a faint sign at the end of the line. */
const BREAK = '<span class="hard-break"><br></span>';

/** A hard space, ringed as the editor rings it. */
const SPACES: Readonly<Record<string, string>> = {
  '\u00a0': 'hard-space',
  '\t': 'tab-space',
};

function escape(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Words, or a field, with the marks they have about them. */
function marked(words: string, marks: InlineText['marks']): string {
  let html = words;
  if (marks.em) html = `<em>${html}</em>`;
  if (marks.strong) html = `<strong>${html}</strong>`;
  if (marks.smallcaps) html = `<span class="smallcaps">${html}</span>`;
  if (marks.sup) html = `<sup>${html}</sup>`;
  if (marks.sub) html = `<sub>${html}</sub>`;
  if (marks.strike) html = `<s>${html}</s>`;
  if (marks.underline) html = `<u>${html}</u>`;
  if (marks.code) html = `<code>${html}</code>`;
  // The ground of words, a highlight.
  const ground = colourOf(marks.ground);
  if (ground)
    html = `<mark data-ground="${ground}" style="${escape(groundStyle(ground))}">${html}</mark>`;
  // The language of a passage, inside any kind of words, as the editor has it: its name is told on hover.
  const lang = marks.lang;
  const tag = typeof lang === 'object' && typeof lang.tag === 'string' ? lang.tag.trim() : '';
  if (tag)
    html = `<span class="lang" lang="${escape(tag)}" title="${escape(languageName(tag))}">${html}</span>`;
  if (marks.link) html = `<a>${html}</a>`;
  // A citation that was found, and is not yet tied to a reference.
  const found = foundAttrs(marks.found);
  if (found && !found.left)
    html = `<span class="found" data-by="${escape(found.by)}" data-found-id="${escape(found.id)}">${html}</span>`;
  return html;
}

/** The target that words are made, a field and a cross-reference among them, by its id; nothing for what is none. */
function targetOf(i: Inline): string | null {
  const said = 'marks' in i ? i.marks?.target : null;
  return said && typeof said === 'object' && typeof said.id === 'string' ? said.id || null : null;
}

/** What a stretch of words of a kind begins with, a foreign word with its language, the title of a work, a term; nothing for words of none. */
function kindOf(i: Inline): string {
  const kind = 'marks' in i ? i.marks?.kind : null;
  if (!kind || typeof kind !== 'object' || typeof kind.name !== 'string' || !kind.name) return '';
  const lang = typeof kind.lang === 'string' && kind.lang ? ` lang="${escape(kind.lang)}"` : '';
  return `<span class="kind" data-kind="${escape(kind.name)}"${lang}>`;
}

function inlines(list: Inline[], notes: Notes): string {
  let out = '';
  let [target, kind]: [string | null, string] = [null, ''];
  for (const i of list) {
    // About all else that is said of the words, as the editor has it: those of one target that stand together are one, and
    // within it those of one kind.
    const [now, of] = [targetOf(i), kindOf(i)];
    if (kind && (now !== target || of !== kind)) out += '</span>';
    if (now !== target) {
      if (target) out += '</span>';
      if (now) out += `<span class="crossref-target" data-target="${escape(now)}">`;
      kind = '';
      target = now;
    }
    if (of !== kind) out += kind = of;
    switch (i.kind) {
      case 'text': {
        // A hard space and a tab are marked as the editor marks them, for the marks of whitespace (`editor/spaces.ts`).
        const html = escape(i.text).replace(
          /[\u00a0\t]/g,
          (space) => `<span class="${SPACES[space]}">${space}</span>`,
        );
        out += marked(html, i.marks);
        break;
      }
      case 'field':
        // What it says is put in where it is shown (`figures/hydrate.svelte.ts`): here it is what it is called.
        out += marked(
          `<span class="doc-field named" data-field="${i.says}"${fieldAttrs(i)}>${escape(fieldShown(i, undefined).text)}</span>`,
          i.marks ?? {},
        );
        break;
      case 'break':
        out += BREAK;
        break;
      case 'citation':
        out += marked(
          `<span class="citation${isMissing(i.items) ? ' missing' : ''}">${escape(citationLabel(i.items, i.mode, speaking))}</span>`,
          i.marks ?? {},
        );
        break;
      case 'math':
        // Shown as it was written until it is shown as mathematics: see `figures/hydrate.ts`.
        out += marked(
          `<span class="math" data-math="${escape(i.tex)}">${escape(i.tex)}</span>`,
          i.marks ?? {},
        );
        break;
      case 'place':
        // What it shows is said of it where it is shown (`numberings/places.ts`): here it is what was typed.
        out += marked(
          `<span class="place-number" data-numbering="${escape(i.numbering)}"` +
            `${i.said?.number ? ` data-as="away" data-words="${escape(i.said.number)}"` : ''}></span>`,
          i.marks ?? {},
        );
        break;
      case 'crossref':
        // What the words say is put in where they are shown: see `figures/hydrate.svelte.ts`.
        out += marked(
          `<span class="crossref" data-crossref="${escape(i.target)}" data-form="${i.form}"` +
            `${i.numbering ? ` data-of-numbering="${escape(i.numbering)}"` : ''}></span>`,
          i.marks ?? {},
        );
        break;
      case 'footnote':
        notes.n++;
        // The note is read where it stands, after its number, which is put in
        // where the text is shown: it is counted through the document (`project/model/note-numbers.ts`).
        // A line may break before it, as a column of a table that holds it may be narrow.
        out +=
          `<span class="footnote${i.content.length ? '' : ' blank'}"${i.place ? ` data-place="${i.place}"` : ''}>` +
          `<wbr><span class="note-mark"></span><span class="note-text">${inlines(i.content, notes)}</span></span>`;
        break;
    }
  }
  return `${out}${kind && '</span>'}${target ? '</span>' : ''}`;
}

function plain(list: Inline[]): string {
  return list
    .map((i) =>
      i.kind === 'text'
        ? i.text
        : i.kind === 'citation'
          ? citationLabel(i.items, i.mode, speaking)
          : i.kind === 'math'
            ? i.tex
            : i.kind === 'linemark'
              ? ''
              : ' ',
    )
    .join('');
}

/** Where it stands and whether the text flows around it, where that is said of it. */
function placing(b: { align?: string; wrap?: boolean }): string {
  return (
    (b.align ? ` data-align="${b.align}"` : '') +
    (b.wrap === undefined ? '' : ` data-flow="${b.wrap ? 'around' : 'apart'}"`)
  );
}

/** What is said of a field besides which it is: only what is said. */
const fieldAttrs = (field: InlineField): string =>
  (['of', 'id', 'before', 'after'] as const)
    .flatMap((name) => (field[name] ? ` data-${name}="${escape(field[name])}"` : []))
    .join('');

/** What is said in a record, as an attribute; nothing where nothing is. */
const said = (name: string, record: object | undefined): string =>
  record ? ` ${name}="${escape(JSON.stringify(record))}"` : '';

/**
 * The attributes of a paragraph beyond its words, those that are the
 * defaults left out: its kind, its indent, and which numberings are started
 * and stopped at it.
 */
function paragraphAttrs(p: ParagraphBlock): string {
  return (
    (p.name !== ordinaryKind() ? ` data-kind="${escape(p.name)}"` : '') +
    (p.indent ? ` data-indent="${p.indent}"` : '') +
    (p.indent ? ` style="--indent: ${p.indent}"` : '') +
    said('data-numberings', p.numberings) +
    (p.new ? ' data-new' : '') +
    (p.done ? ' data-done' : '') +
    (p.short ? ` data-short="${escape(p.short)}"` : '')
  );
}

/**
 * A line mark, as the editor keeps one in its page: an empty span that
 * shows nothing and says what the mark says, so that the clipboard carries
 * it, and so that it stands as one thing in the line, as it does in the
 * text, for what counts the places of a line (the marks of a review).
 */
function lineMarkHtml(m: InlineLineMark | null): string {
  if (!m) return '';
  return (
    '<span class="linemark"' +
    (m.number ? ` data-number="${escape(m.number)}"` : '') +
    (m.margin ? ` data-margin="${escape(m.margin)}"` : '') +
    (m.indent ? ` data-indent="${m.indent}"` : '') +
    (m.continues ? ' data-continues' : '') +
    said('data-numbers', m.numbers) +
    (m.indent ? ` style="--indent: ${m.indent}"` : '') +
    '></span>'
  );
}

/** The words in the margin beside a line, as a sign before it: no part of the text. */
const marginHtml = (mark: InlineLineMark | null): string =>
  mark?.margin?.trim()
    ? `<span class="line-margin" data-words="${escape(mark.margin.trim())}"></span>`
    : '';

/** How the design of the document sets each kind of paragraph, among which is what stands before the points of a list. */
type Kinds = Readonly<Record<string, ShownKind>> | undefined;

/** A paragraph: its lines, parted by line breaks, each with its line mark before it, which shows nothing. */
function paragraphHtml(
  p: ParagraphBlock,
  notes: Notes,
  kinds: Kinds,
  /** Of a point of a list, what the style sheet puts before it. */
  point: Point | null = null,
): string {
  const all = linesOf(p.content);
  const lines = all
    .map((line) => marginHtml(line.mark) + lineMarkHtml(line.mark) + inlines(line.content, notes))
    .join(BREAK);
  const margins = all.some((line) => !!line.mark?.margin?.trim()) ? ' data-margins' : '';
  const sign = !point
    ? ''
    : point.sort === 'tick'
      ? ' data-box'
      : ` data-sign="${escape(signOf(point, kinds))}"`;
  // Its last line has nothing in it, and is as high as any: an editor keeps a break there, and the style sheet a space here.
  const blank = all.at(-1)?.content.length ? '' : ' data-blank';
  return `<p${paragraphAttrs(p)}${margins}${sign}${blank}>${lines}</p>`;
}

/** Whether a paragraph is an item of a list, by its kind. */
const listed = (b: Block | undefined, own: readonly BasedKind[]): b is ParagraphBlock =>
  b?.kind === 'paragraph' && pointOf(b.name, own) !== null;

/**
 * Items of a list that stand together, as nested lists of `ul` or `ol`, so
 * that other programs get lists: an item deeper than the one before it
 * begins a list within that item; a run of items of the other kind at one
 * depth is a list of its own. An item given a number keeps it.
 */
function listHtml(
  items: { item: ParagraphBlock; point: Point | null }[],
  notes: Notes,
  kinds: Kinds,
): string {
  let at = 0;
  const level = (depth: number): string => {
    let out = '';
    while (at < items.length && items[at].item.indent >= depth) {
      const tagOf = (point: Point | null) => (point?.sort === 'number' ? 'ol' : 'ul');
      const tag = tagOf(items[at].point);
      out += `<${tag}>`;
      while (at < items.length && items[at].item.indent >= depth) {
        const { item, point } = items[at];
        if (tagOf(point) !== tag && item.indent === depth) break;
        at++;
        const given = linesOf(item.content)[0]?.mark?.number ?? '';
        const value = /^\d+$/.test(given) ? ` value="${given}"` : '';
        out += `<li${value}>${paragraphHtml(item, notes, kinds, point)}`;
        // What is deeper stands within this item.
        if (at < items.length && items[at].item.indent > depth) out += level(depth + 1);
        out += '</li>';
      }
      out += `</${tag}>`;
    }
    return out;
  };
  return level(Math.min(...items.map((i) => i.item.indent)));
}

function blocks(list: Block[], notes: Notes, own: readonly BasedKind[], kinds: Kinds): string {
  const points = pointsIn(list, own);
  let out = '';
  for (let at = 0; at < list.length; at++) {
    const b = list[at];
    switch (b.kind) {
      case 'paragraph': {
        if (listed(b, own)) {
          // The items that stand together, until one begins a new run.
          const items = [{ item: b, point: points[at] }];
          while (listed(list[at + 1], own) && !(list[at + 1] as ParagraphBlock).new) {
            at++;
            const item = list[at] as ParagraphBlock;
            items.push({ item, point: points[at] });
          }
          out += listHtml(items, notes, kinds);
          break;
        }
        out += paragraphHtml(b, notes, kinds);
        break;
      }
      case 'break':
        // Its name, which an editor writes in it, is the style sheet's here, so that the drawn text holds the words of the text alone.
        out +=
          `<div class="pagebreak" data-what="${b.what === 'column' ? 'column' : 'page'}"` +
          ` data-label="${escape(t(b.what === 'column' ? 'editor-column-break' : 'editor-page-break'))}"></div>`;
        break;
      case 'parallel':
        out +=
          `<div class="parallel"><div class="parallel-side">${blocks(b.left, notes, own, kinds)}</div>` +
          `<div class="parallel-side">${blocks(b.right, notes, own, kinds)}</div></div>`;
        break;
      case 'row':
        out += `<div class="row-of" data-row>${blocks(b.items, notes, own, kinds)}</div>`;
        break;
      case 'table': {
        const width = tableWidth(b.width);
        out +=
          `<figure class="tabular" data-table${placing(b)}${b.id ? ` data-id="${escape(b.id)}"` : ''}${width ? ` data-width="${width}" style="--table-width: ${width}%"` : ''}>` +
          `<table><tbody>` +
          b.rows
            .map(
              (row) =>
                `<tr>${row
                  .map((cell) => {
                    const tag = cell.header ? 'th' : 'td';
                    return (
                      `<${tag}${cell.colspan > 1 ? ` colspan="${cell.colspan}"` : ''}${cell.rowspan > 1 ? ` rowspan="${cell.rowspan}"` : ''}${cell.align ? ` style="text-align: ${cell.align}"` : ''}>` +
                      `${blocks(cell.content, notes, own, kinds)}</${tag}>`
                    );
                  })
                  .join('')}</tr>`,
            )
            .join('') +
          `</tbody></table></figure>`;
        break;
      }
      case 'equation':
        out += `<div class="equation"${placing(b)}${b.id ? ` data-id="${escape(b.id)}"` : ''}><span class="equation-body math" data-math="${escape(b.tex)}" data-display>${escape(b.tex)}</span></div>`;
        break;
      case 'figure': {
        const named = isPictureName(b.file, b.extension);
        out +=
          `<figure class="figure"${placing(b)}${b.id ? ` data-id="${escape(b.id)}"` : ''}>` +
          `<div class="picture" style="width: ${figureWidth(b.width)}%" data-width="${figureWidth(b.width)}">` +
          (named
            ? `<img data-picture="${b.file}.${b.extension}" alt="${escape(b.alt)}" draggable="false">`
            : '') +
          `</div></figure>`;
        break;
      }
    }
  }
  return out;
}

/**
 * The language of the map whose text is being made, which the words of its
 * citations are in ("kap. 3"): set while `blocksHtml` makes it.
 */
let speaking: string | null | undefined;

/**
 * The text as HTML. `own` are the kinds that its document has, and `kinds`
 * how that sets them.
 */
export function blocksHtml(
  list: Block[],
  language?: string | null,
  own: readonly BasedKind[] = [],
  kinds: Kinds = undefined,
): string {
  speaking = language;
  try {
    return blocks(list, { n: 0 }, own, kinds);
  } finally {
    speaking = undefined;
  }
}

/** The beginning of a text, cut at a block boundary once it is long enough. */
export function excerpt(list: Block[], characters = 600): { blocks: Block[]; cut: boolean } {
  const out: Block[] = [];
  let count = 0;
  const size = (b: Block): number =>
    b.kind === 'paragraph'
      ? plain(b.content).length
      : b.kind === 'break'
        ? 0
        : b.kind === 'parallel'
          ? [...b.left, ...b.right].reduce((n, c) => n + size(c), 0)
          : b.kind === 'figure'
            ? // A picture takes the room of some lines.
              240
            : b.kind === 'equation'
              ? 80
              : b.kind === 'row'
                ? b.items.reduce((n, c) => n + size(c), 0)
                : // A row takes the room of a line.
                  b.rows.length * 70;
  for (const b of list) {
    if (count >= characters) return { blocks: out, cut: true };
    const s = size(b);
    if (b.kind === 'paragraph' && count + s > characters * 1.5) {
      // A long paragraph is cut within, at the end of a word.
      const budget = Math.max(120, characters - count);
      const content: Inline[] = [];
      let used = 0;
      for (const i of b.content) {
        if (i.kind !== 'text') {
          content.push(i);
          continue;
        }
        if (used + i.text.length <= budget) {
          content.push(i);
          used += i.text.length;
        } else {
          const room = budget - used;
          const piece = i.text.slice(0, room);
          const space = piece.lastIndexOf(' ');
          content.push({ ...i, text: (space > room * 0.5 ? piece.slice(0, space) : piece) + '…' });
          break;
        }
      }
      out.push({ ...b, content });
      return { blocks: out, cut: true };
    }
    out.push(b);
    count += s;
  }
  return { blocks: out, cut: false };
}
