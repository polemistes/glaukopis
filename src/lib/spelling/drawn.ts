/**
 * Spelling in the text that is drawn without an editor: its
 * misspelt words are wrapped in spans that underline them as the editors
 * do. The text is put in whole by Svelte (`{@html}` is the only child of its
 * element), which sweeps the spans away with the old text when it is drawn
 * anew; they are then made again. A passage in another language, and
 * foreign words, which stand in a span with their language (`html.ts`), are
 * checked in that language where there is a dictionary for it, and left
 * alone where there is none.
 *
 * A text is looked at when it comes into view, and again when it changes;
 * one that waits for words to be answered is looked at again when they are.
 * A long map is looked at in pieces, as it is scrolled through, when there
 * is time.
 *
 * The CSS Custom Highlight API, which marks words without changing the page,
 * was tried first. WebKitGTK 2.52 draws it, but each range it holds made
 * every change of the page slower, wherever it was: with five hundred words
 * marked in view, a key took some thirty milliseconds more in a long map. A
 * span costs nothing when the page changes elsewhere.
 *
 * WebKit keeps what it parsed for `innerHTML`, and gives the same text set
 * again the nodes it kept, marks and all: a text drawn anew may hold the
 * spans of the one before it. What a text holds that was not made for it
 * is taken away whenever it is looked at.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { pointRect } from '$lib/ui/floating';
import { openWordMenu } from './menu';
import { isIgnored, spelling } from './spelling.svelte';
import { findWords, NOT_TEXT } from './words';
import './spelling.css';

/** A text drawn without an editor. */
export interface Drawn {
  project: Project;
  /** The element whose name or text it is. */
  element: string;
  part: 'title' | 'body';
  /** The language of its map. */
  language: string | null | undefined;
  /** The words ignored in the project. */
  ignored: ReadonlySet<string>;
  /** What was put into it: given anew, it is looked at anew. */
  html: string;
}

interface Shown {
  drawn: Drawn;
  visible: boolean;
  /** Whether it is to be looked at when it is seen. */
  stale: boolean;
  /** Whether it waits for words to be answered. */
  waits: boolean;
  /** The spans that mark its misspelt words. */
  spans: HTMLElement[];
  /** What sees it change; it is told to forget the changes made here. */
  changes: MutationObserver;
}

/** How long one piece of looking may take, in milliseconds. */
const PIECE = 8;

/** What is not text, whose words are not checked. */
const NOT_WORDS =
  '.citation, .math, [data-math], .crossref, .doc-field, .place-number, .line-number, .line-margin, .linemark, .found, .footnote, .equation, code, svg';

/** Elements that are blocks, between which words do not run on. */
const BLOCKS = new Set([
  'P',
  'LI',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'FIGCAPTION',
  'FIGURE',
  'TD',
  'TH',
  'DIV',
  'PRE',
]);

const shown = new Map<HTMLElement, Shown>();
const queue = new Set<HTMLElement>();
let seen: IntersectionObserver | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let listening = false;

function observer(): IntersectionObserver {
  seen ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      const s = shown.get(el);
      if (!s) continue;
      s.visible = entry.isIntersecting;
      if (s.visible && s.stale) want(el);
    }
  });
  return seen;
}

function listen() {
  if (listening) return;
  listening = true;
  spelling.listen((change) => {
    for (const [el, s] of shown) {
      if (change === 'anew' || s.waits) {
        s.stale = true;
        if (s.visible) want(el);
        // Turned off, a text out of sight loses its marks at once: that costs nothing.
        else if (!spelling.on) look(el, s);
      }
    }
  });
}

/** Has a text looked at when there is time. */
function want(el: HTMLElement) {
  queue.add(el);
  timer ??= setTimeout(work, 0);
}

function work() {
  timer = undefined;
  const until = performance.now() + PIECE;
  for (const el of queue) {
    if (performance.now() > until) break;
    queue.delete(el);
    const s = shown.get(el);
    if (s?.stale && s.visible) look(el, s);
  }
  if (queue.size) timer = setTimeout(work, 0);
}

/** The nearest block around a node of text, within the text. */
function blockOf(el: Element, root: HTMLElement): Element {
  for (let at: Element | null = el; at && at !== root; at = at.parentElement) {
    if (BLOCKS.has(at.tagName)) return at;
  }
  return root;
}

/**
 * Takes the marks away, and joins again the text they had parted: those
 * made for the text, and any it holds from elsewhere.
 */
function unmark(el: HTMLElement, s: Shown) {
  const parents = new Set<Node>();
  for (const span of [...s.spans, ...el.querySelectorAll<HTMLElement>('.misspelt')]) {
    // A span that is gone went with the text it was in.
    const parent = span.parentNode;
    if (!parent) continue;
    parents.add(parent);
    span.replaceWith(...span.childNodes);
  }
  for (const parent of parents) parent.normalize();
  s.spans = [];
}

/** Wraps a part of a node of text in a span that marks it misspelt, in the language it is checked in. */
function mark(node: Text, from: number, to: number, word: string, language: string): HTMLElement {
  if (to < node.data.length) node.splitText(to);
  const middle = from > 0 ? node.splitText(from) : node;
  const span = document.createElement('span');
  span.className = 'misspelt';
  span.dataset.word = word;
  span.dataset.language = language;
  middle.replaceWith(span);
  span.append(middle);
  return span;
}

/** Looks at the words of a text, and marks those that are misspelt. */
function look(el: HTMLElement, s: Shown) {
  s.stale = false;
  s.waits = false;
  unmark(el, s);
  const checking = spelling.on ? spelling.checkingOf(s.drawn.language) : null;
  if (checking === undefined) s.waits = true;
  else if (spelling.on) markAll(el, s);
  // What was changed here is not a change to be looked at again.
  s.changes.takeRecords();
}

/**
 * The language of a node of text: that of the passage it is in, else that of
 * the foreign words it is among, else that of the map.
 */
function languageOf(parent: Element, root: HTMLElement, language: string): string {
  const said = (selector: string) => {
    const by = parent.closest<HTMLElement>(selector);
    return by && root.contains(by) ? (by.getAttribute('lang')?.trim() ?? '') : '';
  };
  return said('.lang[lang]') || said('.kind[lang]') || language;
}

function markAll(el: HTMLElement, s: Shown) {
  const ignored = s.drawn.ignored;
  const language = (s.drawn.language ?? '').trim();

  // The text, and where each of its nodes of text begins in it, with the
  // language each is checked in. What is not text stands as signs that are
  // not words, as many as the places it takes.
  const runs: { text: string; language: string | null }[] = [];
  const pieces: { node: Text; at: number; language: string }[] = [];
  const languages = new Set<string>();
  let length = 0;
  let lastBlock: Element | null = null;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType !== Node.TEXT_NODE) {
      // A break in the line parts the words on either side of it; other elements hold text nodes, which come on their own.
      if ((n as Element).tagName === 'BR') {
        runs.push({ text: '\n', language: null });
        length += 1;
      }
      continue;
    }
    const node = n as Text;
    const parent = node.parentElement;
    if (!parent) continue;
    const block = blockOf(parent, el);
    if (lastBlock && block !== lastBlock) {
      runs.push({ text: '\n', language: null });
      length += 1;
    }
    lastBlock = block;
    if (parent.closest(NOT_WORDS)) {
      runs.push({ text: NOT_TEXT.repeat(node.data.length), language: null });
      length += node.data.length;
      continue;
    }
    const lang = languageOf(parent, el, language);
    languages.add(lang);
    pieces.push({ node, at: length, language: lang });
    runs.push({ text: node.data, language: lang });
    length += node.data.length;
  }

  /** The text in one of its languages: the words of the others are not words in it. */
  const textIn = (lang: string) =>
    runs
      .map((r) =>
        r.language === lang || r.language === null ? r.text : NOT_TEXT.repeat(r.text.length),
      )
      .join('');

  // The parts of the nodes to be marked, found language by language.
  const parts: { piece: number; from: number; to: number; word: string }[] = [];
  for (const lang of languages) {
    const checking = spelling.checkingOf(lang);
    if (checking === undefined) {
      s.waits = true;
      continue;
    }
    if (!checking) continue;
    let i = 0;
    for (const w of findWords(textIn(lang), lang, checking.script)) {
      const right = spelling.judge(lang, w.asked);
      if (right === undefined) {
        s.waits = true;
        continue;
      }
      if (right || isIgnored(ignored, w.word)) continue;
      while (i + 1 < pieces.length && pieces[i + 1].at <= w.from) i++;
      for (let p = i; p < pieces.length && pieces[p].at < w.to; p++) {
        const { node, at } = pieces[p];
        const from = Math.max(w.from - at, 0);
        const to = Math.min(w.to - at, node.data.length);
        if (to > from) parts.push({ piece: p, from, to, word: w.word });
      }
    }
  }
  // The last first, so that parting a node leaves the places of those before as they were.
  parts.sort((a, b) => a.piece - b.piece || a.from - b.from);
  for (let n = parts.length - 1; n >= 0; n--) {
    const { piece, from, to, word } = parts[n];
    s.spans.push(mark(pieces[piece].node, from, to, word, pieces[piece].language));
  }
}

const isBeside = ({ type, addedNodes, removedNodes }: MutationRecord): boolean =>
  type === 'childList' &&
  [...addedNodes, ...removedNodes].every(
    (node) => node instanceof Element && node.matches('.line-number, .run-label, .numbering-turns'),
  );

/** For an element whose name or text is drawn without an editor. */
export function spellingMarks(el: HTMLElement, drawn: Drawn) {
  // Put in anew, or filled in afterwards, as formulas are: looked at again.
  const changes = new MutationObserver((all) => {
    // The numbers beside the lines are no words, and may be put in anew with every line that is written elsewhere; nor are
    // the names of the kinds, and where numberings are started and stopped, which come with the marks of formatting.
    if (all.every(isBeside)) return;
    s.stale = true;
    if (s.visible) want(el);
  });
  const s: Shown = { drawn, visible: false, stale: true, waits: false, spans: [], changes };
  shown.set(el, s);
  listen();
  observer().observe(el);
  changes.observe(el, { childList: true, subtree: true, characterData: true });
  return {
    update(next: Drawn) {
      s.drawn = next;
      s.stale = true;
      if (s.visible) want(el);
    },
    destroy() {
      changes.disconnect();
      seen?.unobserve(el);
      shown.delete(el);
      queue.delete(el);
    },
  };
}

/** The misspelt word under a point of the window, and its language, in text drawn without an editor. */
export function drawnWordAt(
  x: number,
  y: number,
): { drawn: Drawn; word: string; language: string } | null {
  const span = document.elementFromPoint(x, y)?.closest<HTMLElement>('.misspelt[data-word]');
  if (!span) return null;
  const { word = '', language = '' } = span.dataset;
  for (const [el, s] of shown) {
    if (el.contains(span)) return { drawn: s.drawn, word, language };
  }
  return null;
}

/**
 * Opens the menu of the misspelt word under the pointer, in text drawn
 * without an editor, if there is one there. What is chosen in place of the
 * word is put in by `replace`, which opens the editor. Returns whether it
 * was opened.
 */
export function openDrawnWordMenu(
  event: MouseEvent,
  replace: (drawn: Drawn, at: { left: number; top: number }, word: string, by: string) => void,
): boolean {
  const found = drawnWordAt(event.clientX, event.clientY);
  if (!found) return false;
  event.preventDefault();
  event.stopPropagation();
  const at = { left: event.clientX, top: event.clientY };
  void openWordMenu({
    language: found.language,
    word: found.word,
    anchor: pointRect(at.left, at.top),
    replace: (by) => replace(found.drawn, at, found.word, by),
    project: found.drawn.project,
  });
  return true;
}
