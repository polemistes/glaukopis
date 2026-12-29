/**
 * What comes through the notebook's inbox, made snippets of one kind each, with
 * what is known of them (`whence.svelte.ts`): what the plugin for Firefox
 * handed over, a snippet written in a window of its own, and what another app
 * handed over on a phone. Words taken in are a text snippet that keeps how they
 * first read (`first`) and the page they came from as its source; no passage is
 * made and no word marked. A picture is an image snippet. A thing that holds
 * several is a stack of them in their order; a file that is neither text nor
 * image goes to Files.
 *
 * The HTML the plugin gives is not to be trusted. It is read without being
 * run, in a document of its own that is never put into the page; every
 * element is made again from what the texts can hold, without its
 * attributes, a link only where it may be followed; and then read by the
 * schema's own reading of HTML.
 */

import { DOMParser as SchemaParser, type Node } from 'prosemirror-model';
import type { InboxItem, InboxPart, NotebookFile, PageMeta } from '$lib/api/notebook';
import { POINT_KINDS } from '$lib/project/model/families';
import { formOfText, raiseForm } from '$lib/project/model/form';
import { bodySchema, safeHref } from '$lib/project/model/schema';
import { PAGE_SAYS } from '$lib/project/model/sources';
import {
  aboutOfFile,
  forFiles,
  madeOfFile,
  paragraphWords,
  partsOfDoc,
  plainLines,
  putInFiles,
  writeParagraphs,
  type ForFiles,
} from './collecting';
import type { SnippetTree } from './tree/snippets.svelte';
import type { About, AboutPage, Way } from './model/types';
import { inSeries } from './series';
import { figureOf, fileSourceOf, holdTaken } from './taking';
import { aboutOf } from './whence.svelte';
import { readSnippetDoc } from './window/text';

/** What is not read at all, with all it holds: what runs, what is drawn or loaded, what is typed into. */
const DROPPED = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'TEMPLATE',
  'IFRAME',
  'FRAME',
  'FRAMESET',
  'OBJECT',
  'EMBED',
  'APPLET',
  'SVG',
  'MATH',
  'IMG',
  'PICTURE',
  'VIDEO',
  'AUDIO',
  'SOURCE',
  'TRACK',
  'CANVAS',
  'MAP',
  'AREA',
  'HEAD',
  'TITLE',
  'META',
  'LINK',
  'BASE',
  'BUTTON',
  'INPUT',
  'SELECT',
  'TEXTAREA',
  'OPTION',
  'DIALOG',
]);

/** What holds blocks: read as a block whose content is parted into paragraphs. */
const CONTAINERS = new Set([
  'BODY',
  'DIV',
  'SECTION',
  'ARTICLE',
  'MAIN',
  'HEADER',
  'FOOTER',
  'ASIDE',
  'NAV',
  'UL',
  'OL',
  'DL',
  'MENU',
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'FIGURE',
  'DETAILS',
  'FORM',
  'FIELDSET',
  'BLOCKQUOTE',
  'CENTER',
  'HGROUP',
]);

/** What is one paragraph, where it holds no blocks. */
const PARAGRAPHS = new Set([
  'P',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'PRE',
  'LI',
  'DT',
  'DD',
  'TD',
  'TH',
  'CAPTION',
  'FIGCAPTION',
  'ADDRESS',
  'SUMMARY',
  'LEGEND',
]);

/** The elements of the marks of words the texts hold, as the schema reads them. */
const MARKS = new Set(['EM', 'I', 'STRONG', 'B', 'U', 'S', 'DEL', 'STRIKE', 'SUB', 'SUP', 'CODE']);

/** A link made a whole address by the page it was on; none where it may not be followed. */
function linkOf(raw: string | null, base: string): string | null {
  if (!raw) return null;
  let href: string;
  try {
    href = new URL(raw, base || undefined).href;
  } catch {
    return null;
  }
  return safeHref(href) ? href : null;
}

/** Whether an element holds a block among what is read of it. */
function holdsBlocks(element: Element): boolean {
  for (const child of element.children) {
    if (DROPPED.has(child.tagName)) continue;
    if (CONTAINERS.has(child.tagName) || PARAGRAPHS.has(child.tagName) || holdsBlocks(child))
      return true;
  }
  return false;
}

/**
 * What is preformatted (`<pre>`: a plain text shown in the browser, a poem,
 * code) made paragraphs whose lines and spaces are as they were: a line
 * break is one, and an empty line parts two paragraphs, as in a book that is
 * a plain text. The marks and the links in it go with their words.
 */
function preformatted(
  pre: Element,
  make: (tag: string) => HTMLElement,
  linked: (element: Element) => HTMLElement | null,
): HTMLElement[] {
  const out: HTMLElement[] = [];
  /** How many lines have ended since the last words, and the spaces the line begins with. */
  let ended = 0;
  let spaces = '';
  const words = (text: string, within: readonly HTMLElement[]) => {
    if (!text.trim()) {
      spaces += text;
      return;
    }
    let p = out.at(-1);
    if (!p || ended > 1) {
      p = make('p');
      // The schema's reading keeps the spaces of what says so.
      p.style.whiteSpace = 'pre';
      out.push(p);
    } else if (ended) p.appendChild(make('br'));
    ended = 0;
    let node: globalThis.Node = pre.ownerDocument.createTextNode(spaces + text);
    spaces = '';
    for (const mark of within) {
      const around = mark.cloneNode(false);
      around.appendChild(node);
      node = around;
    }
    p.appendChild(node);
  };
  const lineEnds = () => {
    ended++;
    spaces = '';
  };
  /** `within`: the marks and the links the words stand in, the innermost first. */
  const visit = (from: globalThis.Node, within: readonly HTMLElement[]) => {
    for (const node of from.childNodes) {
      if (node.nodeType === 3) {
        (node.nodeValue ?? '').split(/\r\n?|\n/).forEach((line, i) => {
          if (i) lineEnds();
          if (line) words(line, within);
        });
        continue;
      }
      if (node.nodeType !== 1) continue;
      const element = node as Element;
      const tag = element.tagName.toUpperCase();
      if (DROPPED.has(tag)) continue;
      if (tag === 'BR') {
        lineEnds();
        continue;
      }
      const mark = tag === 'A' ? linked(element) : MARKS.has(tag) ? make(tag.toLowerCase()) : null;
      visit(element, mark ? [mark, ...within] : within);
    }
  };
  visit(pre, []);
  return out;
}

/**
 * HTML made again from what the texts can hold, in the inert document it
 * was read into: paragraphs (of a list's kinds, and of the kind Quotation
 * within a quotation), line breaks, the marks of words, and links to whole
 * addresses that may be followed. No element keeps an attribute of its
 * own, so that nothing of the page is read as a mark or a node of
 * Glaukopis's own (a citation, a passage, a figure of the store).
 */
export function cleanHtml(html: string, base: string): HTMLElement {
  const read = new globalThis.DOMParser().parseFromString(html, 'text/html');
  const make = (tag: string) => read.createElement(tag);
  /** A link made again, where it may be followed. */
  const linked = (element: Element): HTMLElement | null => {
    const href = linkOf(element.getAttribute('href'), base);
    if (!href) return null;
    const a = make('a');
    a.setAttribute('href', href);
    return a;
  };
  const copy = (from: globalThis.Node, into: HTMLElement, kind: string | null) => {
    for (const node of from.childNodes) {
      if (node.nodeType === 3) {
        into.appendChild(read.createTextNode(node.nodeValue ?? ''));
        continue;
      }
      if (node.nodeType !== 1) continue;
      const element = node as Element;
      const tag = element.tagName.toUpperCase();
      if (DROPPED.has(tag)) continue;
      if (tag === 'BR') {
        into.appendChild(make('br'));
        continue;
      }
      if (tag === 'A') {
        const a = linked(element);
        copy(element, a ? into.appendChild(a) : into, kind);
        continue;
      }
      if (MARKS.has(tag)) {
        copy(element, into.appendChild(make(tag.toLowerCase())), kind);
        continue;
      }
      // What is within a list is of its kind, what is within a quotation a quotation.
      const within =
        tag === 'BLOCKQUOTE'
          ? 'quote'
          : tag === 'UL' || tag === 'MENU'
            ? POINT_KINDS.sign
            : tag === 'OL'
              ? POINT_KINDS.number
              : tag === 'LI'
                ? kind === POINT_KINDS.number
                  ? POINT_KINDS.number
                  : POINT_KINDS.sign
                : kind;
      if (CONTAINERS.has(tag) || (PARAGRAPHS.has(tag) && holdsBlocks(element))) {
        copy(element, into.appendChild(make('div')), within);
        continue;
      }
      if (tag === 'PRE') {
        for (const p of preformatted(element, make, linked)) {
          if (within) p.setAttribute('data-kind', within);
          into.appendChild(p);
        }
        continue;
      }
      if (PARAGRAPHS.has(tag)) {
        const p = make('p');
        if (within) p.setAttribute('data-kind', within);
        copy(element, into.appendChild(p), within);
        continue;
      }
      // Anything else is read for what it holds.
      copy(element, into, kind);
    }
  };
  const out = make('div');
  copy(read.body, out, null);
  return out;
}

/**
 * HTML the plugin gave as the paragraphs of a text: what the texts cannot
 * hold dropped, paragraphs that hold no words left out. Nothing where no
 * words are left.
 */
export function paragraphsOfHtml(html: string, base: string): Node[] {
  const doc = SchemaParser.fromSchema(bodySchema).parse(cleanHtml(html, base));
  const paragraphs: Node[] = [];
  doc.descendants((node) => {
    if (node.isTextblock) {
      if (node.textContent.trim()) paragraphs.push(node);
      return false;
    }
    return true;
  });
  return paragraphs;
}

/**
 * The HTML of a selection with its line breaks. What is selected within one
 * preformatted text comes as the words alone, without what says that their
 * lines are lines: the browser reads several lines in it where the HTML has
 * no block and no break.
 */
function selectedHtml(html: string, text: string): string {
  if (!/\n/.test(text.trim())) return html;
  const { body } = new globalThis.DOMParser().parseFromString(html, 'text/html');
  return holdsBlocks(body) || body.querySelector('br') ? html : `<pre>${html}</pre>`;
}

/**
 * The address that words are, where they are an address and nothing else:
 * with the white space at their ends taken away they hold none, they read
 * as an address (`new URL`) whose way is `http` or `https`, and it may be
 * followed. As the writer's words they are written, so that the address is
 * as it was handed over. None where they are anything else.
 */
export function addressAlone(text: string): string | null {
  const address = text.trim();
  if (!address || /\s/.test(address)) return null;
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  return safeHref(address) ? address : null;
}

/** Whether words are an address of the web, `http` or `https`, that may be followed. */
function isWebAddress(address: string): boolean {
  try {
    const url = new URL(address);
    return (url.protocol === 'http:' || url.protocol === 'https:') && safeHref(address);
  } catch {
    return false;
  }
}

/**
 * What is known of a thing from a page beside the way it came: what the
 * page said of itself in its head, and what more the plugin found of what
 * was taken (the address back to a selection's words, an image's own
 * address and its caption). An address is kept only where it is one of
 * the web. Nothing of what is not said.
 */
export function aboutOfMeta(meta: PageMeta | undefined): Omit<About, 'way'> {
  const about: Omit<About, 'way'> = {};
  const page: AboutPage = {};
  for (const key of PAGE_SAYS) {
    const said = meta?.[key]?.replace(/\s+/g, ' ').trim();
    if (!said) continue;
    if ((key === 'back' || key === 'image') && !isWebAddress(said)) continue;
    page[key] = said;
  }
  if (Object.keys(page).length) about.page = page;
  const caption = meta?.caption?.replace(/\s+/g, ' ').trim();
  if (caption) about.caption = caption;
  return about;
}

/** When a thing was collected, as the snippet keeps it; where the browser said no time that can be read, `fallback`. */
function madeOf(when: string, fallback: string): string {
  const time = new Date(when);
  return when && !Number.isNaN(time.getTime()) ? time.toISOString() : fallback;
}

/** Gives the source of a page by its address, the same for the same address in one taking; none where there is no address. */
type SourceOf = (url: string, title: string, read: string) => string | null;

/** What every snippet made of one thing of the inbox is made with. */
interface Making {
  notebook: SnippetTree;
  made: string;
  /**
   * The id of the next thing made of it: the thing's own first, then the
   * thing's with a number, so that a thing taken in on two computers is the
   * same elements twice.
   */
  next: () => string;
  /** What else is done with what is neither text nor image: put in Files. */
  others: ForFiles[];
}

/** What every snippet made of the inbox is made with: it is not looked at. */
function lying(m: Making) {
  return { made: m.made, seen: false, id: m.next() };
}

/**
 * A text snippet of words taken in: its text the paragraphs given, else the
 * lines of the words; its first reading the words as they came, plain.
 * None where there are no words.
 */
function textTaken(
  m: Making,
  way: Way,
  words: { paragraphs?: Node[]; text: string },
  more: { name?: string; sources?: string[]; about?: Omit<About, 'way'> } = {},
): string | null {
  const paragraphs = words.paragraphs ?? [];
  const first = paragraphs.length
    ? paragraphs
        .map(paragraphWords)
        .filter((w) => w.trim())
        .join('\n')
    : plainLines(words.text);
  if (!first) return null;
  const id = m.notebook.addTextSnippet({
    ...lying(m),
    ...(more.name?.trim() ? { name: more.name } : {}),
    sources: more.sources ?? [],
    first,
    about: aboutOf(way, more.about),
  });
  if (paragraphs.length) writeParagraphs(m.notebook, id, paragraphs);
  else m.notebook.addText(id, first);
  return id;
}

/**
 * An image snippet of a picture taken in, held with its source: the file
 * a figure shows of it, with what the core read of it. Of a file that is no
 * picture a figure can show, nothing: it goes to Files.
 */
function imageTaken(
  m: Making,
  way: Way,
  taken: NotebookFile,
  source: string | null,
  more: { alt?: string; made?: string; name?: string; about?: Omit<About, 'way'> } = {},
): string | null {
  const shown = taken.shown;
  if (!shown) {
    m.others.push(forFiles(taken));
    return null;
  }
  holdTaken(m.notebook, taken, source);
  const figure = figureOf(shown);
  return m.notebook.addImageSnippet(
    {
      hash: figure.hash,
      extension: figure.extension,
      name: figure.name,
      ...(more.alt?.trim() || figure.alt ? { alt: more.alt?.trim() || figure.alt } : {}),
    },
    {
      ...lying(m),
      made: more.made ?? m.made,
      ...(more.name?.trim() ? { name: more.name } : {}),
      sources: source ? [source] : [],
      about: aboutOf(way, { ...aboutOfFile(taken), ...more.about }),
    },
  );
}

/** What is made of one thing: a snippet, or a stack of several, by its id; none where nothing could be made. */
type Made = string | null;

/**
 * Lays what was made of one thing in a stack made before it, where it is
 * several; where it is one, that one alone, and the stack goes again (it was
 * made first so that it is named before its parts). None where nothing was
 * made.
 */
function inStack(m: Making, stack: string | null, parts: string[]): Made {
  if (stack && parts.length > 1) {
    m.notebook.layInStack(stack, parts);
    return stack;
  }
  if (stack) m.notebook.dropEmptyStack(stack);
  return parts[0] ?? null;
}

/**
 * Of a snippet written in a window of its own: its text read
 * with care (`window/text.ts`), parted into its texts and its pictures in
 * their order. One text, or one picture, is a snippet alone, named as the
 * window named it, else by its time; several are a stack, named so, its
 * parts named by their time. A text is the writer's own, with no source; a picture has none
 * either, and what the core read of it; a file that is neither goes to
 * Files, and so does an image that no figure can show. Where there is no
 * text beside them, its words are one text, and its pictures follow. Fails
 * where there is one, and it cannot be read whole.
 */
function ofWindow(m: Making, item: InboxItem): Made {
  const files = new Map(item.files.map((f) => [f.file.hash, f]));
  const read = readSnippetDoc(item.doc, files);
  // By the hash a figure shows, the file taken in: what is known of it.
  const shownOf = new Map(item.files.flatMap((f) => (f.shown ? [[f.shown.hash, f] as const] : [])));
  type Part =
    | { kind: 'text'; doc: Node | null; text: string }
    | { kind: 'picture'; taken: NotebookFile; alt: string; caption: string };
  const parts: Part[] = [];
  if (read) {
    for (const part of partsOfDoc(read.doc)) {
      if (part.kind === 'text') parts.push({ kind: 'text', doc: part.doc, text: '' });
      else if (part.kind === 'picture') {
        const taken = shownOf.get(part.hash);
        if (taken) parts.push({ kind: 'picture', taken, alt: part.alt, caption: part.caption });
      }
    }
    const shown = new Set<NotebookFile | undefined>();
    read.doc.descendants((node) => {
      if (node.type.name === 'figure') shown.add(shownOf.get(String(node.attrs.file)));
    });
    // The files that stand in the text by their names, and those that no figure shows.
    for (const taken of item.files) if (!shown.has(taken)) m.others.push(forFiles(taken));
  } else {
    if (plainLines(item.text)) parts.push({ kind: 'text', doc: null, text: item.text });
    for (const taken of item.files)
      if (taken.shown) parts.push({ kind: 'picture', taken, alt: '', caption: '' });
      else m.others.push(forFiles(taken));
  }
  if (!parts.length) return null;
  const stack = parts.length > 1 ? m.notebook.addStack({ ...lying(m), name: item.title }) : null;
  // The name written in the window is the stack's where there is one, else the one snippet's.
  const name = stack ? undefined : item.title;
  const made = parts.flatMap((part): string[] => {
    if (part.kind === 'picture') {
      holdTaken(m.notebook, part.taken, null);
      const shown = figureOf(part.taken.shown!);
      const id = m.notebook.addImageSnippet(
        {
          hash: shown.hash,
          extension: shown.extension,
          name: shown.name,
          ...(part.alt.trim() ? { alt: part.alt.trim() } : {}),
        },
        {
          ...lying(m),
          name,
          about: aboutOf('window', {
            ...aboutOfFile(part.taken),
            ...(part.caption ? { caption: part.caption } : {}),
          }),
        },
      );
      return [id];
    }
    const id = m.notebook.addTextSnippet({ ...lying(m), name, about: aboutOf('window') });
    if (part.doc) {
      // The images in the cells of a table are held as those that stand by themselves.
      part.doc.descendants((node) => {
        const taken = node.type.name === 'figure' ? shownOf.get(String(node.attrs.file)) : null;
        if (taken) holdTaken(m.notebook, taken, null);
      });
      // The notebook says the form of what the snippet holds, before it is written.
      raiseForm(m.notebook.doc, formOfText(part.doc));
      m.notebook.fillFrom(id, part.doc);
    } else m.notebook.addText(id, plainLines(part.text));
    return [id];
  });
  const all = inStack(m, stack, made);
  if (all && read) m.notebook.project.addNumberings(all, read.numberings);
  return all;
}

/**
 * Of what another app handed over on a phone, snippets of one
 * kind each, not looked at.
 *
 * What the words are is read in one case: an address and nothing else, and
 * no file beside it. It is then a text snippet of the address, taken from
 * the page it names, the subject the other app gave being the title of that
 * page and the name of the snippet. In every other case the words are a text
 * snippet as they were handed over, a paragraph to each line that holds
 * anything, with no source, named by its time: the subject is an app's own
 * words (a browser says *Including link:* of what was selected), and what it
 * is said of cannot be known. Each file that is an image is an image snippet
 * after the words, with itself as its source; any other goes to Files.
 * Several snippets are one stack, named by the time. Neither `html` nor
 * `doc` of such a thing is looked at.
 */
function ofShared(m: Making, item: InboxItem, sourceOf: SourceOf, way: Way = 'shared'): Made {
  const words = plainLines(item.text);
  const address = item.files.length ? null : addressAlone(item.text);
  const subject = item.title.trim();
  const images = item.files.filter((f) => f.shown);
  for (const f of item.files) if (!f.shown) m.others.push(forFiles(f));
  const count = (words ? 1 : 0) + images.length;
  if (!count) return null;
  const stack = count > 1 ? m.notebook.addStack(lying(m)) : null;
  const made: string[] = [];
  if (address) {
    const source = sourceOf(address, subject, m.made);
    const id = textTaken(
      m,
      'shared',
      { text: address },
      { ...(subject ? { name: subject } : {}), sources: source ? [source] : [] },
    );
    if (id) made.push(id);
  } else if (words) {
    const id = textTaken(m, 'shared', { text: item.text });
    if (id) made.push(id);
  }
  for (const taken of images) {
    const source = m.notebook.addSource(fileSourceOf(taken));
    const id = imageTaken(m, way, taken, source, { made: madeOfFile(taken, m.made) });
    if (id) made.push(id);
  }
  return inStack(m, stack, made);
}

/**
 * Of what the plugin for Firefox handed over, with the page as its source
 * and what the page said of itself: a selection a text snippet of what was
 * selected, named by its time; a page whole a stack of its parts
 * (`ofPageWhole`), and a page that came without them a text snippet of its
 * text, named by its title; an image, or a part of a page cut as a picture,
 * an image snippet, the cuts of one marked area in one stack. Words are written by
 * their HTML where it holds any, else line by line, and keep how they
 * first read.
 */
/**
 * Of a page whole the plugin handed over, a snippet of each of its parts in
 * their order, in a stack named by the page's title: a text with the page
 * as its source, named by the heading it stands under (else by its time),
 * keeping how it first read; an image an image snippet, named by the name
 * of its file on the page, with its own address and its caption. A text of
 * no words is a heading that nothing stands under before the next: an
 * element of that name, with no text. One part
 * alone is a snippet alone, named by the page's title where it is a text.
 * None where no part holds anything.
 */
function ofPageWhole(m: Making, item: InboxItem, source: string | null): Made {
  const words = (part: InboxPart) => !!plainLines(part.text);
  const heading = (part: InboxPart) => part.kind === 'text' && !words(part) && !!part.name.trim();
  const holding = (item.parts ?? []).filter((part) =>
    part.kind === 'image' ? !!part.image?.shown : words(part) || heading(part),
  );
  if (holding.every(heading)) return null;
  const sources = source ? [source] : [];
  const stack = holding.length > 1 ? m.notebook.addStack({ ...lying(m), name: item.title }) : null;
  const made = holding.flatMap((part): string[] => {
    const about = aboutOfMeta({ ...item.meta, image: part.src, caption: part.caption });
    if (part.kind === 'image') {
      const id = imageTaken(m, 'page', part.image!, source, {
        alt: part.alt,
        name: part.name,
        about,
      });
      return id ? [id] : [];
    }
    if (heading(part)) {
      const { name } = part;
      return [
        m.notebook.addTextSnippet({ ...lying(m), name, sources, about: aboutOf('page', about) }),
      ];
    }
    const paragraphs = part.html.trim() ? paragraphsOfHtml(part.html, item.url) : [];
    const name = holding.length > 1 ? part.name : item.title;
    const id = textTaken(m, 'page', { paragraphs, text: part.text }, { sources, about, name });
    return id ? [id] : [];
  });
  return inStack(m, stack, made);
}

function ofPlugin(m: Making, item: InboxItem, sourceOf: SourceOf): Made {
  const source = sourceOf(item.url, item.title, m.made);
  const sources = source ? [source] : [];
  const about = aboutOfMeta(item.meta);
  if (item.kind === 'page' && item.parts?.length) {
    const whole = ofPageWhole(m, item, source);
    if (whole) return whole;
  }
  if (item.kind === 'image' || item.kind === 'region') {
    if (!item.image) return null;
    const id = imageTaken(m, item.kind === 'image' ? 'image' : 'area', item.image, source, {
      alt: item.alt,
      about,
    });
    // The cuts of one marked area lie in one stack, named by the page's title (`series.ts`).
    const series = item.kind === 'region' ? (item.series ?? '').trim() : '';
    return id && series
      ? inSeries(m.notebook, id, series, { name: item.title, made: m.made, id: m.next() })
      : id;
  }
  const html = item.kind === 'selection' ? selectedHtml(item.html, item.text) : item.html;
  const paragraphs = html.trim() ? paragraphsOfHtml(html, item.url) : [];
  return textTaken(
    m,
    item.kind === 'page' ? 'page' : 'selection',
    { paragraphs, text: item.text },
    { sources, about, ...(item.kind === 'page' ? { name: item.title } : {}) },
  );
}

/**
 * Of a part of the screen cut, an image snippet of its
 * picture, named by its time, with no source (a screen is no page): what is
 * known of it says that it was cut from the screen, and from which windows,
 * the one in front first, where the system said them. The
 * cuts of one marking, the first and each cut again, lie in
 * one stack by their series, as the plugin's do, named by the title of the
 * window in front where there is one, else by the time.
 */
function ofScreen(m: Making, item: InboxItem): Made {
  if (!item.image) return null;
  const windows = (item.windows ?? []).flatMap((w) => {
    const program = (w.program ?? '').trim();
    const title = (w.title ?? '').trim();
    return program || title
      ? [{ ...(program ? { program } : {}), ...(title ? { title } : {}) }]
      : [];
  });
  const id = imageTaken(
    m,
    'screen',
    item.image,
    null,
    windows.length ? { about: { windows } } : {},
  );
  const series = (item.series ?? '').trim();
  const name = windows.find((w) => w.title)?.title ?? '';
  return id && series ? inSeries(m.notebook, id, series, { name, made: m.made, id: m.next() }) : id;
}

/**
 * What was made of a thing taken from the inbox, with the thing's name there
 * (`InboxItem.id`): the snippet, or the stack where it became several.
 */
export interface MadeOfInbox {
  thing: string;
  snippet: string;
}

/**
 * Makes a snippet, or a stack of several, of each thing in the inbox, in
 * order, all in one step of undo, as `ofPlugin`, `ofWindow` and `ofShared`
 * say. A picture that did not come leaves nothing to make a snippet of.
 * Gives the ids of what was made: a snippet, or a stack.
 */
export function snippetsOfInbox(
  notebook: SnippetTree,
  items: InboxItem[],
  others?: (files: ForFiles[]) => unknown,
): string[] {
  return madeOfInbox(notebook, items, others).map((made) => made.snippet);
}

/**
 * Makes the snippets as `snippetsOfInbox` does, and gives each with the thing
 * it was made of, in the order of the things, one for each thing that
 * became a snippet or a stack. The files that are neither text nor image
 * are given to `others` after: put in Files where nothing else is said.
 */
export function madeOfInbox(
  notebook: SnippetTree,
  items: InboxItem[],
  others: (files: ForFiles[]) => unknown = putInFiles,
): MadeOfInbox[] {
  if (!items.length) return [];
  const now = Date.now();
  // The notebook knows a source it was given only once the step is made:
  // within it, things from one page are given its source here.
  const pages = new Map<string, string>();
  const sourceOf: SourceOf = (address, title, read) => {
    const url = address.trim();
    if (!url) return null;
    let id = pages.get(url);
    if (!id) {
      id = notebook.addSource({ sort: 'web', url, title: title.trim(), read });
      pages.set(url, id);
    }
    return id;
  };
  const leftOver: ForFiles[] = [];
  const made = notebook.transact(() =>
    items.flatMap((item, i) => {
      // Taken in on another computer, and come from it first: it is there.
      if ('project' in notebook && notebook.project.yNodes.has(item.id))
        return [{ thing: item.id, snippet: item.id }];
      let count = 0;
      // Of things with no time, the later stands above.
      const m: Making = {
        notebook,
        made: madeOf(item.when, new Date(now + i).toISOString()),
        next: () => (count++ ? `${item.id}-${count - 1}` : item.id),
        others: leftOver,
      };
      const id =
        item.kind === 'shared'
          ? ofShared(m, item, sourceOf)
          : item.kind === 'camera'
            ? ofShared(m, item, sourceOf, 'camera')
            : item.kind === 'note'
              ? ofWindow(m, item)
              : item.kind === 'screen'
                ? ofScreen(m, item)
                : ofPlugin(m, item, sourceOf);
      if (!id) return [];
      // Collected on another device, or shared from an app: what is known of each made of it says so.
      const known = {
        ...(item.device?.trim() ? { device: item.device.trim() } : {}),
        ...(item.app?.trim() ? { app: item.app.trim() } : {}),
      };
      if (Object.keys(known).length)
        notebook.addKnown(
          Array.from({ length: count }, (_, n) => (n ? `${item.id}-${n}` : item.id)),
          known,
        );
      return [{ thing: item.id, snippet: id }];
    }),
  );
  if (leftOver.length) void others(leftOver);
  return made;
}
