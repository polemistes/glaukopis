/**
 * The name of a run: paragraphs of one kind standing
 * together, with the speakers and directions among them, are one,
 * and have the name of their kind in the left margin, at their first line,
 * and "numbered" after it where a numbering holds for them. It is seen while the
 * formatting marks are shown (app.css), and pressed for the menu of the run: which
 * numberings hold for it, its language, selecting it, making it text, and where a run begins.
 *
 * Nothing is stored: the run is found anew from the kinds of the
 * paragraphs (`base/shape.ts`). Text has a name only where a numbering is
 * turned on for it alone, one at those that stand together with the same turned on, and not
 * at all the text standing together; speakers and directions of their own have none.
 *
 * The name is a widget at the start of the run's first paragraph, one empty element whose
 * words the style sheet writes, so that it takes no room from the text and is no part of it. The
 * paragraphs of a run are marked `data-run` with its kind, the first
 * `data-run-first`. A text that is drawn without an editor has the same names (`kinds-named.ts`).
 */

import Globe from '@lucide/svelte/icons/globe';
import Merge from '@lucide/svelte/icons/merge';
import Pilcrow from '@lucide/svelte/icons/pilcrow';
import SplitSquareVertical from '@lucide/svelte/icons/split-square-vertical';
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
import type { Node } from 'prosemirror-model';
import type { Numbering, NumberingsHeld } from '$lib/api/numberings';
import type { BasedKind } from '$lib/project/model/families';
import { holdsFor } from '$lib/project/model/numberings';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import { beginAs } from './base/begins';
import { languageItems } from './base/language-menu';
import { withinLines } from './base/changes';
import { spotAt } from './base/places';
import { eachHolder, kindOfNode, runsIn, type Placed, type Run } from './base/shape';
import { hooksOf } from './base/ui.svelte';

export const bracketsKey = new PluginKey<Drawn>('run-brackets');

/** The numberings that are turned on for a paragraph alone, of those that reach it, as one word; empty where none is. */
function turnedOn(node: Node, reaching: readonly Numbering[]): string {
  const held = (node.attrs.numberings ?? {}) as NumberingsHeld;
  return reaching
    .filter(({ id }) => held[id])
    .map(({ id }) => id)
    .join(' ');
}

/** Those of some paragraphs standing together that a numbering is turned on for alone, parted where another is. */
function turnedOnIn(paragraphs: readonly Placed[], reaching: readonly Numbering[]): Placed[][] {
  const out: Placed[][] = [];
  let last = '';
  for (const p of paragraphs) {
    const on = turnedOn(p.node, reaching);
    if (on && on === last) out[out.length - 1].push(p);
    else if (on) out.push([p]);
    last = on;
  }
  return out;
}

/**
 * What has a name in the margin among the children of a node whose content
 * begins at `start`: every run of a kind, whole; of a run of text, that for which
 * a numbering is turned on alone. Runs of speakers and directions alone have none.
 * `reaching` are the numberings that hold where the text stands.
 */
export function bracketsIn(
  parent: Node,
  start: number,
  own: readonly BasedKind[] = [],
  reaching: readonly Numbering[] = [],
): Run[] {
  const out: Run[] = [];
  for (const run of runsIn(parent, start, own)) {
    if (run.among) continue;
    if (run.kind !== 'text') out.push(run);
    else
      for (const paragraphs of turnedOnIn(run.paragraphs, reaching))
        out.push({ kind: run.kind, paragraphs, among: false });
  }
  return out;
}

/**
 * The run whose first paragraph begins at `pos`, where there is one: as
 * it is named, where it is, so that the menu of the name of
 * text is of what the name stands at, and not of all the text
 * standing together.
 */
export function runFrom(
  state: EditorState,
  pos: number,
  own: readonly BasedKind[] = [],
): Run | null {
  if (pos < 0 || pos >= state.doc.content.size) return null;
  const $pos = state.doc.resolve(pos);
  const first = (runs: Run[]) => runs.find((r) => r.paragraphs[0].pos === pos);
  const reaching = bracketsKey.getState(state)?.reaching;
  return (
    first(bracketsIn($pos.parent, $pos.start(), own, reaching)) ??
    first(runsIn($pos.parent, $pos.start(), own)) ??
    null
  );
}

/** The run the cursor is in, and which of its paragraphs the cursor is in; nothing outside a paragraph. */
export function runAt(
  state: EditorState,
  own: readonly BasedKind[] = [],
): { run: Run; index: number } | null {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type.name !== 'paragraph') continue;
    const pos = $from.before(d);
    for (const run of runsIn($from.node(d - 1), $from.start(d - 1), own)) {
      const index = run.paragraphs.findIndex((p) => p.pos === pos);
      if (index >= 0) return { run, index };
    }
    return null;
  }
  return null;
}

/** Where a run's text begins and ends. */
function spanOf(run: Run): { from: number; to: number } {
  const last = run.paragraphs[run.paragraphs.length - 1];
  return { from: run.paragraphs[0].pos + 1, to: last.pos + last.node.nodeSize - 1 };
}

/** Selects the whole run that begins at `pos`. */
export function selectRun(pos: number, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos, own);
    if (!run) return false;
    if (dispatch) {
      const { from, to } = spanOf(run);
      dispatch(state.tr.setSelection(TextSelection.create(state.doc, from, to)).scrollIntoView());
    }
    return true;
  };
}

/**
 * Makes the paragraphs of the kind of the run that begins at `pos` text,
 * and changes nothing else but what the kind began them with (`base/begins.ts`): their lines, their indents, their numbering,
 * and the speakers and directions among them, stay as they are.
 */
export function runToText(pos: number, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos, own);
    if (!run || run.kind === 'text') return false;
    if (dispatch) {
      const tr = state.tr;
      for (const { node, pos: at } of run.paragraphs)
        if (kindOfNode(node) === run.kind) {
          const there = tr.mapping.map(at);
          tr.setNodeMarkup(there, undefined, { ...node.attrs, kind: 'text' });
          beginAs(state, tr, there, run.kind, 'text');
        }
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/** Whether a new run can begin at the paragraph the cursor is in: within a run, and not at its first. */
export function canBeginRun(state: EditorState, own: readonly BasedKind[] = []): boolean {
  const at = runAt(state, own);
  return !!at && at.index > 0;
}

/** A new run of its kind begins at the paragraph the cursor is in, though the one before is of the same kind. */
export function beginRun(own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const at = runAt(state, own);
    if (!at || at.index === 0) return false;
    const { node, pos } = at.run.paragraphs[at.index];
    if (dispatch)
      dispatch(
        state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, new: true }).scrollIntoView(),
      );
    return true;
  };
}

/** The run that begins at `pos` is joined with the run before it again, where it was begun as a new one. */
export function joinRunBefore(pos: number, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos, own);
    const begun = run?.paragraphs.find((p) => p.node.attrs.new === true);
    if (!begun) return false;
    if (dispatch)
      dispatch(state.tr.setNodeMarkup(begun.pos, undefined, { ...begun.node.attrs, new: null }));
    return true;
  };
}

/** The language the run that begins at `pos` is in, by the first of its words that have one of their own; nothing where it is the text's. */
export function runLanguage(
  state: EditorState,
  pos: number,
  own: readonly BasedKind[] = [],
): string | null {
  const run = runFrom(state, pos, own);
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
export function languageOverRun(
  pos: number,
  tag: string | null,
  own: readonly BasedKind[] = [],
): Command {
  return (state, dispatch) => {
    const run = runFrom(state, pos, own);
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
  const own = hooks?.passageKinds?.() ?? [];
  const run = runFrom(state, pos, own);
  if (!run) return;
  const at = runAt(state, own);
  const inside = at?.run.paragraphs[0].pos === pos;
  const exec = (command: Command) => {
    if (view.isDestroyed) return;
    command(view.state, view.dispatch, view);
    view.focus();
  };
  const current = runLanguage(state, pos, own);
  const numbering = hooks?.numberingItem?.(
    run.paragraphs.map((p) => ({ steps: spotAt(state.doc, p.pos + 1, 'body').steps })),
    [run.kind],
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
        set: (tag) => exec(languageOverRun(pos, tag, own)),
        other: () => {
          exec(selectRun(pos, own));
          hooks?.askLanguage?.(view, current);
        },
      }),
    },
    { kind: 'separator' },
    {
      label: t('editor-run-select'),
      icon: TextSelect,
      action: () => exec(selectRun(pos, own)),
    },
    {
      label: t('editor-run-to-text'),
      icon: Pilcrow,
      disabled: run.kind === 'text',
      action: () => exec(runToText(pos, own)),
    },
    {
      label: t('editor-run-begin'),
      icon: SplitSquareVertical,
      disabled: !inside || !canBeginRun(state, own),
      action: () => exec(beginRun(own)),
    },
    {
      label: t('editor-run-join'),
      icon: Merge,
      disabled: !run.paragraphs.some((p) => p.node.attrs.new === true),
      action: () => exec(joinRunBefore(pos, own)),
    },
  ];
  openMenu(anchor, items, { align: 'start', onclose: () => view.focus() });
}

/** What the name of a run says: its kind, by `name`, and that it is numbered where any of its paragraphs is. */
export function wordsOfRun(
  run: Run,
  name: (kind: string) => string,
  own: readonly BasedKind[],
  reaching: readonly Numbering[],
  inTable: boolean,
): string {
  const isNumbered = reaching.some(
    (of) =>
      of.numbers !== 'places' &&
      run.paragraphs.some(({ node }) => {
        const numberings = (node.attrs.numberings ?? undefined) as NumberingsHeld | undefined;
        return holdsFor(of, { name: kindOfNode(node), numberings }, inTable, own);
      }),
  );
  return isNumbered ? `${name(run.kind)} · ${t('editor-bracket-numbered')}` : name(run.kind);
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

/** The names as they are drawn: see `names`. */
interface Drawn {
  /** The names of the runs, and their kinds on their paragraphs. */
  runs: DecorationSet;
  /** The numberings that hold where the text stands, by which it was drawn. */
  reaching: readonly Numbering[];
}

/**
 * The names of all runs: on each paragraph its run's kind, on the
 * first that it is the first, with the name at its start. `name` gives the words
 * for a kind: of the catalogue, or a kind of the writer's own; `reaching`
 * are the numberings that hold where the text stands.
 */
function names(
  state: EditorState,
  own: readonly BasedKind[],
  name: (kind: string) => string,
  reaching: readonly Numbering[],
): Drawn {
  const list: Decoration[] = [];
  eachHolder(state.doc, (parent, start) => {
    const inTable = parent.type.name === 'table_cell' || parent.type.name === 'table_header';
    for (const run of bracketsIn(parent, start, own, reaching)) {
      const words = wordsOfRun(run, name, own, reaching, inTable);
      run.paragraphs.forEach(({ node, pos }, i) => {
        const first = i === 0 ? { 'data-run-first': '' } : {};
        list.push(Decoration.node(pos, pos + node.nodeSize, { 'data-run': run.kind, ...first }));
      });
      list.push(
        Decoration.widget(
          run.paragraphs[0].pos + 1,
          (view, getPos) =>
            nameElement(words, (el) => {
              const pos = getPos();
              if (pos === undefined || !view.editable) return;
              runMenu(view, view.state.doc.resolve(pos).before(), el);
            }),
          { side: -3, key: `run-name:${words}`, ignoreSelection: true, stopEvent: () => true },
        ),
      );
    }
  });
  return { runs: DecorationSet.create(state.doc, list), reaching };
}

/**
 * Draws the names of the runs. `own` gives the kinds of the writer's own, `name` the
 * words for a kind, and `reaching` the numberings that hold where the text stands.
 *
 * A run is found from the kinds of paragraphs and from what stands between
 * them, and from nothing within their lines: a change that only writes in
 * lines (`withinLines`), as a keystroke does, moves the names with the
 * text and finds no run anew, and one that only moves the cursor changes nothing.
 * Any other change, and the word that the kinds of
 * the writer's own or their names have changed (a transaction with this
 * plugin's key as its meta, which `redrawShape` sends), draws them anew
 * from the whole text, which took some milliseconds on every keystroke and
 * every arrow key in a text of 2000 paragraphs.
 */
export function runBrackets(
  own: () => readonly BasedKind[] = () => [],
  name: (kind: string) => string = (kind) => kind,
  reaching: () => readonly Numbering[] = () => [],
): Plugin<Drawn> {
  return new Plugin<Drawn>({
    key: bracketsKey,
    state: {
      init: (_config, state) => names(state, own(), name, reaching()),
      apply: (tr, drawn, _old, state) => {
        if (tr.getMeta(bracketsKey) || (tr.docChanged && !withinLines(tr)))
          return names(state, own(), name, reaching());
        return tr.docChanged ? { ...drawn, runs: drawn.runs.map(tr.mapping, tr.doc) } : drawn;
      },
    },
    props: { decorations: (state) => bracketsKey.getState(state)?.runs },
  });
}
