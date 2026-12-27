/**
 * Spelling in an editor: words that the dictionary of the text's language
 * does not have are underlined where they stand. Foreign words,
 * a kind of words with a language of their own, are checked in that
 * language where there is a dictionary for it, and left alone where there
 * is none.
 *
 * Only what has changed is looked at again after a change: the textblocks
 * that the change touched, when the writing has rested a moment. The first
 * look at a text, and a look at the whole of it when the language or the
 * writer's words have changed, goes in pieces when there is time. The words
 * are asked about through `spelling`, which keeps what is known for all
 * editors; what waits for an answer is looked at again when the answer
 * comes. The word being written, at the cursor, is left alone until it is
 * left.
 *
 * What is to be looked at is kept by the view of the plugin, and not in the
 * state of the editor: a look that finds what was underlined before changes
 * nothing, and is not a transaction.
 */

import type { Node, ResolvedPos } from 'prosemirror-model';
import { Plugin, PluginKey, type EditorState, type Transaction } from 'prosemirror-state';
import { Mapping, StepMap, type Mappable } from 'prosemirror-transform';
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view';
import { ySyncPluginKey } from 'y-prosemirror';
import { isIgnored, languageKey, spelling } from './spelling.svelte';
import { findWords, NOT_TEXT, wordAt, type Word } from './words';
import './spelling.css';

export interface SpellingOptions {
  /** The language of the text: that of its element's document. */
  language: () => string | null | undefined;
  /** The words that are ignored in the project. */
  ignored: () => ReadonlySet<string>;
  /** Opens the menu of a misspelt word; see `menu.ts`. */
  menu?: (view: EditorView, at: Spoken, where: MouseEvent | null) => void;
  /** Says why nothing is underlined, when the menu is asked for where there is nothing. */
  none?: (view: EditorView, why: Why) => void;
}

/** A misspelt word where it stands in the document. */
export interface Misspelt {
  from: number;
  to: number;
  word: string;
  asked: string;
}

/** Why there is no misspelt word to show. */
export type Why = 'off' | 'no-dictionary' | 'failed' | 'reading' | 'nothing';

interface Range {
  from: number;
  to: number;
}

/** What is underlined, which is what the state of an editor holds of spelling. */
interface State {
  decorations: DecorationSet;
}

type Meta = { kind: 'underlined'; decorations: DecorationSet };

export const spellingKey = new PluginKey<State>('spelling');

/** How long a change is let rest before what it changed is looked at, in milliseconds. */
const REST = 120;
/** How long one piece of looking may take, in milliseconds. */
const PIECE = 8;

const DECORATION = { class: 'misspelt' };

/** What looks at the text of each editor. */
interface Looker {
  /** Looks at these parts again, soon. */
  look(ranges: Range[]): void;
  /** Looks at all of it again. */
  anew(): void;
}

const lookers = new WeakMap<EditorView, Looker>();

function mapRanges(ranges: Range[], mapping: Mappable): Range[] {
  const out: Range[] = [];
  for (const r of ranges) {
    const from = mapping.map(r.from, 1);
    const to = mapping.map(r.to, -1);
    if (to > from) out.push({ from, to });
  }
  return out;
}

/**
 * How places moved from one document to another, and what differs: found
 * by comparing, which is quick, as what did not change is the same node.
 * Null where nothing differs.
 */
function difference(a: Node, b: Node): { mapping: Mapping; changed: Range } | null {
  const start = a.content.findDiffStart(b.content);
  if (start == null) return null;
  let { a: endA, b: endB } = a.content.findDiffEnd(b.content)!;
  const overlap = start - Math.min(endA, endB);
  if (overlap > 0) {
    endA += overlap;
    endB += overlap;
  }
  return {
    mapping: new Mapping([new StepMap([start, endA - start, endB - start])]),
    changed: { from: start, to: endB },
  };
}

/**
 * How the places of a transaction moved. y-prosemirror puts in the whole
 * text anew for every change that comes through the document, as when
 * another writes or the text is first put in: there, what differs is found
 * by comparing, so that the underlines elsewhere stay.
 */
function mappingOf(tr: Transaction, before: EditorState): Mapping {
  if (!tr.getMeta(ySyncPluginKey)) return tr.mapping;
  return difference(before.doc, tr.doc)?.mapping ?? new Mapping();
}

/** The ranges, sorted, with those that touch made one. */
function merged(ranges: Range[], size: number): Range[] {
  const sorted = ranges
    .map((r) => ({ from: Math.max(0, r.from), to: Math.min(size, r.to) }))
    .filter((r) => r.to >= r.from)
    .sort((x, y) => x.from - y.from);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.from <= last.to) last.to = Math.max(last.to, r.to);
    else out.push({ ...r });
  }
  return out;
}

/** A word, and the language it is checked in: that of the document, or that of the passage or the foreign words it is among. */
export interface Spoken extends Word {
  language: string;
}

/** The text of a textblock, run by run, each with its language; null where it is not text. */
function runs(block: Node, language: string): { text: string; language: string | null }[] {
  const out: { text: string; language: string | null }[] = [];
  block.forEach((child) => {
    if (!child.isText) {
      // A break in the line parts the words on either side of it, as a blank does; the mark of a line stands before its first word.
      const sign =
        child.type.name === 'hard_break' || child.type.name === 'linemark' ? ' ' : NOT_TEXT;
      out.push({ text: sign.repeat(child.nodeSize), language: null });
      return;
    }
    const text = child.text ?? '';
    // Citations that were found, and are not yet citations, are not checked.
    if (child.marks.some((m) => m.type.name === 'found')) {
      out.push({ text: NOT_TEXT.repeat(text.length), language: null });
      return;
    }
    // The language of the passage holds before that of foreign words.
    const said = (name: string, attr: string) => {
      const value = child.marks.find((m) => m.type.name === name)?.attrs[attr];
      return typeof value === 'string' ? value.trim() : '';
    };
    out.push({ text, language: said('lang', 'tag') || said('kind', 'lang') || language });
  });
  return out;
}

/**
 * The text of a textblock, as the words are found in: what is not text
 * stands as signs that are not words, as many as the places it takes, so
 * that a place in the text is a place in the document. Citations that were
 * found, and are not yet citations, are not checked.
 */
export function blockText(block: Node): string {
  return runs(block, '')
    .map((r) => r.text)
    .join('');
}

/**
 * The text of a textblock in each of its languages: that of the document, and
 * that of each language its foreign words are in. In each, the words of the
 * other languages stand as signs that are not words, so that a place in any
 * of the texts is a place in the document.
 */
export function blockTexts(block: Node, language: string): Map<string, string> {
  const all = runs(block, language);
  const languages = new Set<string>();
  for (const r of all) if (r.language !== null) languages.add(r.language);
  const texts = new Map<string, string>();
  for (const lang of languages) {
    texts.set(
      lang,
      all
        .map((r) =>
          r.language === lang || r.language === null ? r.text : NOT_TEXT.repeat(r.text.length),
        )
        .join(''),
    );
  }
  return texts;
}

/**
 * The node of text a place is in, and where it begins: a textblock, or, in
 * the editor of a note, the document, which is the note (an inline node that
 * holds text, and so not a textblock), with -1.
 */
function blockOf($pos: ResolvedPos): { block: Node; pos: number } | null {
  if (!$pos.parent.inlineContent) return null;
  return { block: $pos.parent, pos: $pos.depth === 0 ? -1 : $pos.before() };
}

/**
 * The words of a textblock that is at `pos`, with their places in the
 * document and the language each is checked in. Only the words of the
 * languages that have a dictionary are among them; `unknown` says whether
 * it is not yet known of some language whether it has one, in which case
 * the block is to be looked at again when it is.
 */
function wordsOf(
  block: Node,
  pos: number,
  language: string,
): { words: Spoken[]; unknown: boolean } {
  const words: Spoken[] = [];
  let unknown = false;
  for (const [lang, text] of blockTexts(block, language)) {
    const checking = spelling.checkingOf(lang);
    if (checking === undefined) unknown = true;
    if (!checking) continue;
    for (const w of findWords(text, lang, checking.script))
      words.push({ ...w, language: lang, from: pos + 1 + w.from, to: pos + 1 + w.to });
  }
  words.sort((a, b) => a.from - b.from);
  return { words, unknown };
}

/** What an underline says of the word it is under. */
type Marked = Pick<Spoken, 'word' | 'asked' | 'language'>;

/** Whether two lists of underlines underline the same words, of the same languages, in the same places. */
function same(a: Decoration[], b: Decoration[]): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (d, i) =>
      d.from === b[i].from &&
      d.to === b[i].to &&
      (d.spec as Marked).word === (b[i].spec as Marked).word &&
      (d.spec as Marked).language === (b[i].spec as Marked).language,
  );
}

export function spellingPlugin(options: SpellingOptions): Plugin<State> {
  const languageOf = () => options.language() ?? '';

  /** Whether a word is misspelt in its language: known to be wrong, and not ignored. Undefined while it is not known. */
  function wrong(word: Spoken): boolean | undefined {
    const right = spelling.judge(word.language, word.asked);
    if (right === undefined) return undefined;
    return !right && !isIgnored(options.ignored(), word.word);
  }

  /** The misspelt word at a place, if there is one; looked for at once. */
  function misspeltAt(state: EditorState, pos: number): Spoken | null {
    if (!spelling.on) return null;
    const at = blockOf(state.doc.resolve(pos));
    if (!at) return null;
    const word = wordAt(wordsOf(at.block, at.pos, languageOf()).words, pos);
    return word && wrong(word) === true ? word : null;
  }

  /** Why nothing is shown in this text. */
  function why(): Why {
    if (!spelling.on) return 'off';
    const language = options.language();
    const checking = spelling.checkingOf(language);
    // A dictionary that could not be read is not the same as none.
    if (checking === null)
      return spelling.failed.has(languageKey(language)) ? 'failed' : 'no-dictionary';
    if (checking === undefined) return 'reading';
    return 'nothing';
  }

  /**
   * The misspelt word at the cursor, or the next after it (with `back`, the
   * one before it), going round to the other end of the text. A word that
   * is selected, as F7 leaves the one it found, is gone past, so that F7
   * goes from one to the next.
   */
  function nextMisspelt(state: EditorState, back: boolean): Spoken | null {
    const { empty, from, to } = state.selection;
    const here = empty ? misspeltAt(state, from) : null;
    if (here) return here;
    const all = (spellingKey.getState(state)?.decorations.find() ?? []).sort(
      (a, b) => a.from - b.from,
    );
    if (!all.length) return null;
    const next = back
      ? ([...all].reverse().find((d) => d.to <= from && d.from < from) ?? all[all.length - 1])
      : (all.find((d) => d.from >= to && d.to > to) ?? all[0]);
    const { word, asked, language } = next.spec as Marked;
    return { from: next.from, to: next.to, word, asked, language };
  }

  return new Plugin<State>({
    key: spellingKey,
    state: {
      init: () => ({ decorations: DecorationSet.empty }),
      apply(tr, value, before) {
        const meta = tr.getMeta(spellingKey) as Meta | undefined;
        if (meta) return { decorations: meta.decorations };
        if (!tr.docChanged) return value;
        return { decorations: value.decorations.map(mappingOf(tr, before), tr.doc) };
      },
    },
    props: {
      decorations(state) {
        return spellingKey.getState(state)?.decorations;
      },
      handleDOMEvents: {
        // The word that was being written at the cursor is judged when the text is left.
        blur(view) {
          setTimeout(() => {
            if (view.isDestroyed || view.hasFocus()) return;
            const at = blockOf(view.state.selection.$head);
            if (at) lookers.get(view)?.look([{ from: at.pos, to: at.pos + at.block.nodeSize }]);
          }, 0);
          return false;
        },
        contextmenu(view, event) {
          if (!options.menu) return false;
          const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
          if (!at) return false;
          const found = misspeltAt(view.state, at.pos);
          if (!found) return false;
          event.preventDefault();
          event.stopPropagation();
          options.menu(view, found, event);
          return true;
        },
      },
      handleKeyDown(view, event) {
        if (event.key !== 'F7' || event.ctrlKey || event.metaKey || event.altKey) return false;
        const found = nextMisspelt(view.state, event.shiftKey);
        if (found && options.menu) options.menu(view, found, null);
        else if (!found) options.none?.(view, why());
        return true;
      },
    },
    view(view) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      /** What is to be looked at, when there is time. */
      let todo: Range[] = [{ from: 0, to: view.state.doc.content.size }];
      /** What waits for words to be answered. */
      let waiting: Range[] = [];
      /** The textblock of the word that was left alone at the cursor. */
      let atCursor: Range | null = null;

      function schedule(wait: number) {
        clearTimeout(timer);
        timer = setTimeout(look, wait);
      }

      function underline(decorations: DecorationSet) {
        if (view.isDestroyed) return;
        view.dispatch(
          view.state.tr
            .setMeta(spellingKey, { kind: 'underlined', decorations } satisfies Meta)
            .setMeta('addToHistory', false),
        );
      }

      const looker: Looker = {
        look(ranges) {
          todo.push(...ranges);
          schedule(0);
        },
        anew() {
          todo = [{ from: 0, to: view.state.doc.content.size }];
          waiting = [];
          schedule(0);
        },
      };
      lookers.set(view, looker);

      // The text there is from the start, as a note's is, is looked at at once.
      schedule(0);

      const stop = spelling.listen((change) => {
        if (change === 'anew') looker.anew();
        else if (waiting.length || todo.length) {
          // Answers have come: what waited for them is looked at again.
          todo.push(...waiting);
          waiting = [];
          schedule(0);
        }
      });

      /** Looks at what is to be looked at, for as long as a piece may take. */
      function look() {
        if (view.isDestroyed || !todo.length) return;
        const before = spellingKey.getState(view.state)?.decorations ?? DecorationSet.empty;
        if (!spelling.on) {
          todo = [];
          waiting = [];
          if (before.find().length) underline(DecorationSet.empty);
          return;
        }
        const language = languageOf();
        const checking = spelling.checkingOf(language);
        // Not known yet whether the language has a dictionary: when it is, all is looked at.
        if (checking === undefined) return;
        const { doc, selection } = view.state;
        const cursor = selection.empty && view.hasFocus() ? selection.head : -1;
        const until = performance.now() + PIECE;
        let decorations = before;
        const looked: Range[] = [];
        const waits: Range[] = [];
        const ranges = merged(todo, doc.content.size);
        let left: Range[] = [];
        atCursor = null;

        const lookAt = (block: Node, pos: number) => {
          const end = pos + block.nodeSize;
          looked.push({ from: pos, to: end });
          const found: Decoration[] = [];
          // The words of the document's language, and of the languages of its
          // foreign words, where there are dictionaries for them.
          const words = wordsOf(block, pos, language);
          let unknown = words.unknown;
          for (const word of words.words) {
            // The word being written is judged when it is left.
            if (word.to === cursor) {
              atCursor = { from: pos, to: end };
              continue;
            }
            const judged = wrong(word);
            if (judged === undefined) unknown = true;
            else if (judged)
              found.push(
                Decoration.inline(word.from, word.to, DECORATION, {
                  word: word.word,
                  asked: word.asked,
                  language: word.language,
                } satisfies Marked),
              );
          }
          const had = decorations.find(pos, end).sort((a, b) => a.from - b.from);
          if (!same(had, found)) decorations = decorations.remove(had).add(doc, found);
          if (unknown) waits.push({ from: pos, to: end });
        };

        // The editor of a note, whose document is the text of the note, is looked at whole.
        if (doc.inlineContent) lookAt(doc, -1);
        for (let i = 0; i < (doc.inlineContent ? 0 : ranges.length); i++) {
          const range = ranges[i];
          let stoppedAt: number | null = null;
          // Within the document as it is: at its very end, an empty range made one wider would pass it.
          const size = doc.content.size;
          const from = Math.min(range.from, size);
          const to = Math.min(size, Math.max(range.to, range.from + 1));
          doc.nodesBetween(from, to, (node, pos) => {
            if (stoppedAt !== null) return false;
            if (!node.inlineContent) return true;
            if (performance.now() > until) {
              stoppedAt = pos;
              return false;
            }
            lookAt(node, pos);
            return false;
          });
          if (stoppedAt !== null) {
            left = [{ from: stoppedAt, to: range.to }, ...ranges.slice(i + 1)];
            break;
          }
        }
        // What waited and has been looked at waits no longer, unless it waits again.
        const still = waiting.filter((w) => !looked.some((l) => w.from < l.to && w.to > l.from));
        waiting = merged([...still, ...waits], doc.content.size);
        todo = left;
        if (decorations !== before) underline(decorations);
        if (todo.length) schedule(0);
      }

      return {
        update(view, previous) {
          if (view.state.doc !== previous.doc) {
            const moved = difference(previous.doc, view.state.doc);
            if (moved) {
              todo = [...mapRanges(todo, moved.mapping), moved.changed];
              waiting = mapRanges(waiting, moved.mapping);
              atCursor = null;
              schedule(REST);
            }
            return;
          }
          // The cursor has left the word that was being written: it is judged now.
          if (atCursor && !view.state.selection.eq(previous.selection)) {
            const again = atCursor;
            atCursor = null;
            looker.look([again]);
          }
        },
        destroy() {
          clearTimeout(timer);
          stop();
          lookers.delete(view);
        },
      };
    },
  });
}

/** The word that stands at a place of an editor, or touches it, if any. */
export function wordAtPlace(state: EditorState, pos: number): Word | null {
  const at = blockOf(state.doc.resolve(Math.min(pos, state.doc.content.size)));
  if (!at) return null;
  const words = findWords(blockText(at.block), '', null).map((w) => ({
    ...w,
    from: at.pos + 1 + w.from,
    to: at.pos + 1 + w.to,
  }));
  return wordAt(words, pos);
}

/** Has an editor look at all its text again, as when the language of its document has changed. */
export function lookAgain(view: EditorView) {
  if (!view.isDestroyed) lookers.get(view)?.anew();
}

/** The misspelt words an editor shows, for tests. */
export function misspeltIn(state: EditorState): string[] {
  const set = spellingKey.getState(state)?.decorations;
  return (set?.find() ?? []).map((d) => (d.spec as Marked).word);
}
