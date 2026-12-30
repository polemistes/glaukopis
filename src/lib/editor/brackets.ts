/**
 * The name of a run: paragraphs of one kind standing together are one, whatever
 * kind that is, and have the name of it in the left margin, at their first line.
 * It is seen while the formatting marks are shown (app.css), and pressed for the menu of the
 * run: which numberings are on for it, its language, selecting it, and making it text.
 *
 * Nothing is stored: the run is found anew from the kinds of the
 * paragraphs (`base/shape.ts`).
 *
 * The name is a widget at the start of the run's first paragraph, one empty element whose
 * words the style sheet writes, so that it takes no room from the text and is no part of it. The
 * paragraphs themselves are not marked: each says its kind already, and a mark on every one of them
 * would be moved at every keystroke. A text that is drawn without an editor has the same names
 * (`kinds-named.ts`).
 */

import Globe from '@lucide/svelte/icons/globe';
import Pilcrow from '@lucide/svelte/icons/pilcrow';
import TextSelect from '@lucide/svelte/icons/box-select';
import {
  Plugin,
  PluginKey,
  TextSelection,
  type Command,
  type EditorState,
} from 'prosemirror-state';
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view';
import { t } from '$lib/i18n';
import { ordinaryOf } from './base/ordinary';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import { beginAs } from './base/begins';
import { languageItems } from './base/language-menu';
import { withinLines } from './base/changes';
import { isOfSign } from './base/dragged';
import { spotAt } from './base/places';
import { eachHolder, runsIn, type Run } from './base/shape';
import { hooksOf } from './base/ui.svelte';

export const bracketsKey = new PluginKey<DecorationSet>('run-brackets');

/** The run whose first paragraph begins at `pos`, where there is one. */
export function runFrom(state: EditorState, pos: number): Run | null {
  if (pos < 0 || pos >= state.doc.content.size) return null;
  const $pos = state.doc.resolve(pos);
  const runs = runsIn($pos.parent, $pos.start());
  return runs.find((run) => run.paragraphs[0].pos === pos) ?? null;
}

/** Where a run's text begins and ends. */
function spanOf(run: Run): { from: number; to: number } {
  const last = run.paragraphs[run.paragraphs.length - 1];
  return { from: run.paragraphs[0].pos + 1, to: last.pos + last.node.nodeSize - 1 };
}

/** Selects the whole run that begins at `pos`. */
export function selectRun(pos: number): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos);
    if (!run) return false;
    if (dispatch) {
      const { from, to } = spanOf(run);
      dispatch(state.tr.setSelection(TextSelection.create(state.doc, from, to)).scrollIntoView());
    }
    return true;
  };
}

/**
 * Makes the paragraphs of the run that begins at `pos` text, and changes nothing else but what their kind began them with
 * (`base/begins.ts`): their lines, their indents and their numbering stay as they are.
 */
export function runToText(pos: number): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos);
    const ordinary = ordinaryOf(state);
    if (!run || run.kind === ordinary) return false;
    if (dispatch) {
      const tr = state.tr;
      for (const { node, pos: at } of run.paragraphs) {
        const there = tr.mapping.map(at);
        tr.setNodeMarkup(there, undefined, { ...node.attrs, kind: ordinary });
        beginAs(state, tr, there, run.kind, ordinary);
      }
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/** The language the run that begins at `pos` is in, by the first of its words that have one of their own; nothing where it is the text's. */
export function runLanguage(state: EditorState, pos: number): string | null {
  const run = runFrom(state, pos);
  const type = state.schema.marks.lang;
  if (!run || !type) return null;
  let found: string | null = null;
  for (const { node } of run.paragraphs) {
    node.descendants((child) => {
      if (found) return false;
      if (child.isText) {
        const mark = type.isInSet(child.marks);
        const tag = typeof mark?.attrs.tag === 'string' ? mark.attrs.tag.trim() : '';
        if (tag) found = tag;
      }
      return !found;
    });
    if (found) break;
  }
  return found;
}

/**
 * Gives the whole run that begins at `pos` a language of its own, or, with
 * nothing, takes it away, so that it is in the language of the text again.
 * The run is left selected, so that what was given it is seen.
 */
export function languageOverRun(pos: number, tag: string | null): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos);
    const type = state.schema.marks.lang;
    if (!run || !type) return false;
    if (dispatch) {
      const { from, to } = spanOf(run);
      const lang = tag?.trim() ?? '';
      const tr = state.tr;
      if (lang) tr.addMark(from, to, type.create({ tag: lang }));
      else tr.removeMark(from, to, type);
      tr.setSelection(TextSelection.create(tr.doc, from, to));
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/**
 * Opens the menu of the run that begins at `pos`, beside `anchor`. The
 * numberings that reach it, and what asks for another language, are come to through the
 * hooks of the editor.
 */
export function runMenu(view: EditorView, pos: number, anchor: HTMLElement) {
  const { state } = view;
  const hooks = hooksOf.get(view);
  const run = runFrom(state, pos);
  if (!run) return;
  const exec = (command: Command) => {
    if (view.isDestroyed) return;
    command(view.state, view.dispatch, view);
    view.focus();
  };
  const current = runLanguage(state, pos);
  const numbering = hooks?.numberingItem?.(
    run.paragraphs.map((p) => ({ steps: spotAt(state.doc, p.pos + 1, 'body').steps })),
    false,
  );
  const items: MenuItem[] = [
    ...(numbering ? [numbering] : []),
    {
      kind: 'submenu',
      label: t('editor-language'),
      icon: Globe,
      items: languageItems({
        language: hooks?.language?.() ?? null,
        current,
        set: (tag) => exec(languageOverRun(pos, tag)),
        other: () => {
          exec(selectRun(pos));
          hooks?.askLanguage?.(view, current);
        },
      }),
    },
    { kind: 'separator' },
    {
      label: t('editor-run-select'),
      icon: TextSelect,
      action: () => exec(selectRun(pos)),
    },
    {
      label: t('editor-run-to-text'),
      icon: Pilcrow,
      disabled: run.kind === ordinaryOf(view.state),
      action: () => exec(runToText(pos)),
    },
  ];
  openMenu(anchor, items, { align: 'start', onclose: () => view.focus() });
}

/** What the name of a run says: its kind, by `name`. That it is numbered, its numbers say. */
export function wordsOfRun(run: Run, name: (kind: string) => string): string {
  return name(run.kind);
}

/** The name of a run as it is drawn, the same wherever that is: `press` is called where it is pressed. */
export function nameElement(words: string, press: (el: HTMLElement) => void): HTMLElement {
  const el = document.createElement('span');
  el.className = 'run-label';
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '-1');
  el.setAttribute('aria-label', words);
  el.dataset.name = words;
  // Said where one points only if there is no room for all of it.
  el.addEventListener('pointerenter', () => {
    el.title = el.scrollWidth > el.clientWidth ? words : '';
  });
  // The text keeps its cursor: the name is not a place in it.
  el.addEventListener('mousedown', (event) => event.preventDefault());
  el.addEventListener('click', (event) => {
    event.preventDefault();
    press(el);
  });
  return el;
}

/**
 * The names of all runs, each at the start of the first paragraph of its run. `name` gives the words
 * for a kind.
 */
function names(state: EditorState, name: (kind: string) => string): DecorationSet {
  const list: Decoration[] = [];
  eachHolder(state.doc, (parent, start) => {
    for (const run of runsIn(parent, start)) {
      const words = wordsOfRun(run, name);
      list.push(
        Decoration.widget(
          run.paragraphs[0].pos + 1,
          (view, getPos) =>
            nameElement(words, (el) => {
              const pos = getPos();
              if (pos === undefined || !view.editable) return;
              runMenu(view, view.state.doc.resolve(pos).before(), el);
            }),
          { side: -3, key: `run-name:${words}`, ignoreSelection: true, stopEvent: isOfSign },
        ),
      );
    }
  });
  return DecorationSet.create(state.doc, list);
}

/**
 * Draws the names of the runs. `name` gives the words for a kind.
 *
 * A run is found from the kinds of paragraphs and from what stands between
 * them, and from nothing within their lines: a change that only writes in
 * lines (`withinLines`), as a keystroke does, moves the names with the
 * text and finds no run anew, and one that only moves the cursor changes nothing.
 * Any other change, and the word that the kinds of
 * the document or their names have changed (a transaction with this
 * plugin's key as its meta, which `redrawShape` sends), draws them anew
 * from the whole text, which took some milliseconds on every keystroke and
 * every arrow key in a text of 2000 paragraphs.
 */
export function runBrackets(
  name: (kind: string) => string = (kind) => kind,
): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key: bracketsKey,
    state: {
      init: (_config, state) => names(state, name),
      apply: (tr, drawn, _old, state) => {
        if (tr.getMeta(bracketsKey) || (tr.docChanged && !withinLines(tr)))
          return names(state, name);
        return tr.docChanged ? drawn.map(tr.mapping, tr.doc) : drawn;
      },
    },
    props: { decorations: (state) => bracketsKey.getState(state) },
  });
}
