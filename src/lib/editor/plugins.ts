/** The behaviour of an editor: keys, rules for what is typed, the placeholder. */

import { pointNumbers } from './point-numbers';
import {
  baseKeymap,
  chainCommands,
  createParagraphNear,
  exitCode,
  joinBackward,
  liftEmptyBlock,
  selectNodeBackward,
  deleteSelection,
  splitBlock,
} from 'prosemirror-commands';
import { dropCursor } from 'prosemirror-dropcursor';
import { GapCursor, gapCursor } from 'prosemirror-gapcursor';
import { InputRule, inputRules, undoInputRule } from 'prosemirror-inputrules';
import { keymap } from 'prosemirror-keymap';
import type { Node as ProseNode, Schema } from 'prosemirror-model';
import {
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
  type Command,
  type EditorState,
  type Transaction,
} from 'prosemirror-state';
import { Mapping, ReplaceAroundStep, ReplaceStep } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import { rows } from '$lib/figures/placing';
import { tablePlugins } from '$lib/tables/plugins';
import {
  isAsWritten,
  POINT_KINDS,
  pointOf,
  type BasedKind,
  type PointSort,
} from '$lib/project/model/families';
import { THINGS } from '$lib/project/model/things-said';
import { newId } from '$lib/util/id';
import { keyWent, OPEN } from './base/ui.svelte';
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view';
import {
  insertEquation,
  insertFootnote,
  insertMath,
  isAtEnd,
  isAtStart,
  kindOf,
  setKind,
  toggle,
  toggleDone,
} from './base/commands';
import { boxRule, ticking } from './ticking';
import { runBrackets } from './brackets';
import { numberingTurns } from './numbering-turns';
import { beginAs } from './base/begins';
import {
  breakKey,
  enterKey,
  indentKey,
  joinLineKey,
  keysOfItsOwn,
  lineEnterKey,
  lineMarks,
} from './base/keys';
import { kindName } from './base/kinds';
import { ordinary, ordinaryOf } from './base/ordinary';
import { kindKeyOf } from '$lib/shell/keys.svelte';
import { settings } from '$lib/state/settings.svelte';
import { pastedInName, readsInName } from './clipboard';
import { continuesPlugin } from './continues';
import { movesDragged } from './base/dragged';
import {
  captions,
  deleteWithCaptions,
  leaveCaption,
  selectAfter,
  selectBefore,
} from './base/captions';
import { changedRanges } from './base/changes';
import { fieldMarks, FIELD, fieldsIn } from './base/field-marks';
import { targetCopies } from './base/targets';
import { toggleGround } from './ground';
import { annotations } from './annotations';
import { numbersAlong } from './numbered';
import { acrossParallel, backOutOfParallel, inParallel, staysWhole } from './parallel';
import { numberKey } from './numbers-put';
import { placeNumbers } from './place-numbers.svelte';
import { insertHardSpace, insertTab, spaces } from './spaces';
import type { EditorHooks, KeyAction } from './base/ui.svelte';

/**
 * Where the figures, tables and equations of a text stand, by their ids, and the counts that have one; those of the
 * others that have none by the empty id.
 */
function idsIn(doc: ProseNode): Map<string, number[]> {
  const out = new Map<string, number[]>();
  const put = (id: string, pos: number) => out.set(id, [...(out.get(id) ?? []), pos]);
  doc.descendants((node, pos) => {
    const name = node.type.name;
    if (name === FIELD) {
      if (node.attrs.id) put(String(node.attrs.id), pos);
      return false;
    }
    if (name !== 'figure' && name !== 'equation' && name !== 'tabular')
      return !node.isTextblock || fieldsIn(node) > 0;
    put(String(node.attrs.id ?? ''), pos);
    return fieldsIn(node) > 0;
  });
  return out;
}

/** The ids of what a change put into the text that is pointed to: told by its steps, so that a letter typed costs nothing. */
function putIn(transactions: readonly Transaction[]): Set<string> {
  const out = new Set<string>();
  for (const tr of transactions) {
    if (tr.getMeta(ySyncPluginKey)) continue;
    for (const step of tr.steps)
      if (step instanceof ReplaceStep || step instanceof ReplaceAroundStep)
        step.slice.content.descendants(({ type, attrs }) => {
          if (attrs.id && (type.name === FIELD || THINGS.includes(type.name)))
            out.add(String(attrs.id));
        });
  }
  return out;
}

/** The cross-references that a change put into the text, or changed. */
function pointersIn(transactions: readonly Transaction[], doc: ProseNode): Map<number, ProseNode> {
  const out = new Map<number, ProseNode>();
  for (const [from, to] of changedRanges(transactions))
    doc.nodesBetween(from, Math.min(to, doc.content.size), (node, pos) => {
      if (node.type.name === 'crossref') out.set(pos, node);
    });
  return out;
}

/**
 * A figure, a table or an equation is pointed to by its id, and what was said of
 * it on the pages goes with it by that (`editor/things-moved.ts`). One that has
 * none, or has that of another in this text or in another (`elsewhere`), as when it was copied, is given
 * one of its own: of two, the one that was not there before, wherever it was put.
 * So is a count that has that of another; one that nothing points to has none. A cross-reference that was
 * copied with one of them points to the copy (`project/model/changing/copied.ts` does the same for elements).
 * What others have written is left to them.
 */
function ids(elsewhere: (id: string) => boolean): Plugin {
  return new Plugin({
    appendTransaction(transactions, before, state) {
      if (!transactions.some((tr) => tr.docChanged && !tr.getMeta(ySyncPluginKey))) return null;
      const tr = state.tr;
      let pointers: Map<number, ProseNode> | null = null;
      const given = (pos: number, had = '') => {
        const node = state.doc.nodeAt(pos)!;
        if (had) pointers ??= pointersIn(transactions, state.doc);
        const pointing = [...(pointers ?? [])].filter(([, one]) => had && one.attrs.target === had);
        // A copy of a count is another, which nothing points to but what was copied with it.
        const id = node.type.name === FIELD && !pointing.length ? null : newId();
        tr.setNodeMarkup(pos, undefined, { ...node.attrs, id }, node.marks);
        for (const [at, { attrs, marks }] of pointing) {
          tr.setNodeMarkup(at, undefined, { ...attrs, target: id }, marks);
          // Of two of one id that were put in, it is the first that they point to.
          pointers!.delete(at);
        }
      };
      let was: Map<string, number[]> | null = null;
      const put = putIn(transactions);
      for (const [id, all] of idsIn(state.doc)) {
        if (!id) {
          all.forEach((pos) => given(pos));
          continue;
        }
        if (all.length < 2 && !put.has(id)) continue;
        // The text before is read only where two have the same id or something was put in, which is seldom.
        was ??= idsIn(before.doc);
        const then = was.get(id)?.[0];
        if (then === undefined && elsewhere(id)) {
          all.forEach((pos) => given(pos, id));
          continue;
        }
        const mapping = new Mapping(transactions.flatMap((one) => one.mapping.maps));
        const now = then === undefined ? null : mapping.mapResult(then, 1);
        const kept = now && !now.deleted && all.includes(now.pos) ? now.pos : all[0];
        all.filter((pos) => pos !== kept).forEach((pos) => given(pos, id));
      }
      return tr.docChanged ? tr : null;
    },
  });
}

/**
 * A key that writes no letter is written as none. Escape closes a window that was opened from the text as it is pressed,
 * and the text has the keys again before the web view tells which letter the key gives, which is a control character:
 * ProseMirror would put that in the place of what is selected, where that is more than a paragraph.
 */
const noControls = (): Plugin =>
  new Plugin({
    props: {
      handleKeyPress: (_view, { charCode }) =>
        (charCode < 32 && charCode !== 13 && charCode !== 10) || charCode === 127,
    },
  });

/**
 * A press in the words right beside something that is selected, as in the caption under an image. To the web view the
 * beginning of those is the end of what is selected, and it leaves that as it was: the cursor did not come, and what
 * was written took the place of the image. ProseMirror sees to it where it runs in Chrome, and nowhere else.
 */
const besideSelected = (): Plugin =>
  new Plugin({
    props: {
      handleClick(view, pos, event) {
        const { selection, doc, tr } = view.state;
        if (event.button !== 0 || event.shiftKey || !(selection instanceof NodeSelection))
          return false;
        const $pos = doc.resolve(pos);
        const away = Math.min(Math.abs(pos - selection.from), Math.abs(pos - selection.to));
        const isOn = view.nodeDOM(selection.from)?.contains(event.target as Node | null);
        if (!$pos.parent.inlineContent || away > 2 || isOn) return false;
        view.dispatch(tr.setSelection(TextSelection.near($pos)).setMeta('pointer', true));
        return true;
      },
    },
  });

/** The signs that are made of others as they are typed; not in a paragraph of a kind that is kept as written, nor in words that are code. */
export function dashes(own: () => readonly BasedKind[] = () => []): InputRule[] {
  const rule = (typed: RegExp, sign: string) =>
    new InputRule(
      typed,
      (state, _match, from, to) =>
        isAsWritten(kindOf(state), own()) ? null : state.tr.insertText(sign, from, to),
      { inCodeMark: false },
    );
  // Three hyphens make an em dash, two an en dash. The third hyphen finds the
  // en dash that the first two made.
  return [rule(/–-$/, '—'), rule(/--$/, '–'), rule(/\.\.\.$/, '…')];
}

/**
 * `@`, typed where a word could begin, opens the search for a work to cite. It is a letter in an address, *a@b*,
 * and in what is kept as written, a paragraph of such a kind or words that are code: *@media*.
 */
export function citesByAt(
  cite: () => ((view: EditorView, typed: boolean) => void) | undefined,
  own: () => readonly BasedKind[] = () => [],
): Plugin {
  return new Plugin({
    props: {
      handleTextInput(view, from, _to, text) {
        const opens = cite();
        if (text !== '@' || !opens) return false;
        const { state } = view;
        const before = state.doc.textBetween(Math.max(0, from - 1), from, '\n', ' ');
        if (before && !/[\s(\[{“"'‘—–;,]/.test(before)) return false;
        const marks = state.storedMarks ?? state.doc.resolve(from).marks();
        if (marks.some((mark) => mark.type.spec.code)) return false;
        if (isAsWritten(kindOf(state), own())) return false;
        opens(view, true);
        return true;
      },
    },
  });
}

/** What prosemirror-inputrules puts for a leaf, such as a line mark, in the text it matches. */
const LEAF = '\uFFFC';

/**
 * A rule that makes a paragraph of the ordinary kind a point of a list when a
 * sign is typed at its start: "- " one with a bullet, "1. " one with a number;
 * one that begins at another number is given that number by hand, in the mark
 * of its line. The sign is taken away. No other kind is made by a sign.
 */
function pointRule(
  regexp: RegExp,
  sort: PointSort,
  number?: (match: RegExpMatchArray) => string | null,
) {
  return new InputRule(regexp, (state, match, from, end) => {
    // The rules read a leaf in the text before as the object replacement
    // character, so a line mark at the start of the line is in the match:
    // the sign begins after it.
    const start = match[0].startsWith(LEAF) ? from + 1 : from;
    const $start = state.doc.resolve(start);
    const paragraph = $start.parent;
    const was = ordinaryOf(state);
    if (paragraph.type.name !== 'paragraph' || paragraph.attrs.kind !== was) return null;
    // Only at the very start of the paragraph, after the mark of its line if it has one.
    const marks = paragraph.firstChild?.type.name === 'linemark' ? 1 : 0;
    if ($start.parentOffset !== marks) return null;
    const kind = POINT_KINDS[sort];
    const tr = state.tr
      .delete(start, end)
      .setNodeMarkup($start.before(), undefined, { ...paragraph.attrs, kind });
    const given = number?.(match);
    const linemark = state.schema.nodes.linemark;
    if (given && linemark) {
      const at = $start.start();
      const had = marks ? paragraph.firstChild : null;
      if (had) tr.setNodeMarkup(at, undefined, { ...had.attrs, number: given });
      else tr.insert(at, linemark.create({ number: given }));
    }
    beginAs(state, tr, $start.before(), was, kind);
    return tr;
  });
}

function pointRules(schema: Schema, own: () => readonly BasedKind[]): InputRule[] {
  if (!schema.nodes.linemark) return [];
  return [
    pointRule(/^\uFFFC?\s*([-+*])\s$/, 'sign'),
    pointRule(/^\uFFFC?(\d+)\.\s$/, 'number', (match) => (match[1] === '1' ? null : match[1])),
    boxRule(own),
  ];
}

const placeholderKey = new PluginKey('placeholder');

/** Shows words in an empty text. They are not part of the text. */
export function placeholder(text: () => string): Plugin {
  return new Plugin({
    key: placeholderKey,
    props: {
      decorations(state: EditorState) {
        const { doc } = state;
        const first = doc.firstChild;
        if (doc.childCount !== 1) return null;
        if (!first?.isTextblock || first.content.size > 0) return null;
        const words = text();
        if (!words) return null;
        return DecorationSet.create(doc, [
          Decoration.node(0, first.nodeSize, { class: 'is-empty', 'data-placeholder': words }),
        ]);
      },
    },
  });
}

function act(
  hooks: EditorHooks,
  action: KeyAction,
  when?: (state: EditorState, view: EditorView) => boolean,
): Command {
  return (state, _dispatch, view) => {
    if (!view || !hooks.action) return false;
    if (when && !when(state, view)) return false;
    return hooks.action(action, view);
  };
}

/** Whether the cursor is before all that the text holds, or after it, where something stands there that is no text: beside it, and in nothing. */
const besideEdge = ({ selection, doc }: EditorState, edge: 'top' | 'bottom'): boolean =>
  selection instanceof GapCursor && selection.from === (edge === 'top' ? 0 : doc.content.size);

/** Whether the cursor is on the first or last line of the text, as it is laid out. */
function onEdgeLine(view: EditorView, edge: 'top' | 'bottom'): boolean {
  const { state } = view;
  if (!state.selection.empty) return false;
  // Beside a table or two texts side by side, where a paragraph can be begun, one comes first, and then out.
  if (besideEdge(state, edge)) return true;
  if (inParallel(state)) return false;
  try {
    const { $from } = state.selection;
    if (edge === 'top') {
      const first = TextSelection.atStart(state.doc).$from;
      return $from.start() === first.start() && view.endOfTextblock('up');
    }
    const last = TextSelection.atEnd(state.doc).$to;
    return $from.end() === last.end() && view.endOfTextblock('down');
  } catch {
    return false;
  }
}

/** What is opened by a press, and by Enter when it is selected: what has a box of its own. */
export const OPENED = [
  'citation',
  'footnote',
  'math',
  'equation',
  'figure',
  'crossref',
  'place',
  'field',
];

/**
 * Opens what is selected, if it is something that has a box of its own. The
 * arrows select such things on their way through the text without opening
 * them; Enter opens the one the cursor has stopped at.
 */
export const openSelected: Command = (state, _dispatch, view) => {
  const { selection } = state;
  if (!(selection instanceof NodeSelection) || !OPENED.includes(selection.node.type.name))
    return false;
  const dom = view?.nodeDOM(selection.from);
  if (!dom) return false;
  dom.dispatchEvent(new CustomEvent(OPEN));
  return true;
};

/** Sees the keys that move the cursor, so that what it passes is not opened. */
export function passes(): Plugin {
  return new Plugin({
    props: {
      handleKeyDown(view, event) {
        keyWent(view, event);
        return false;
      },
    },
  });
}

export function bodyPlugins(schema: Schema, hooks: EditorHooks): Plugin[] {
  const br = schema.nodes.hard_break;
  // The kinds of the document, for what is said of them and what they are called: a line of verse, a caption, the name of a run.
  const own = () => hooks.passageKinds?.() ?? [];
  /** A key that makes a point of a list, and the ordinary kind again of one that is such a point. */
  const pointKey =
    (sort: PointSort): Command =>
    (state, dispatch, view) => {
      const is = pointOf(kindOf(state), own()) === sort;
      return setKind(is ? ordinaryOf(state) : POINT_KINDS[sort], own())(state, dispatch, view);
    };

  const keys: Record<string, Command> = {
    'Mod-z': () => (hooks.undo(), true),
    'Mod-y': () => (hooks.redo(), true),
    'Shift-Mod-z': () => (hooks.redo(), true),
    'Mod-b': toggle('strong'),
    'Mod-i': toggle('em'),
    'Mod-u': toggle('underline'),
    'Mod-.': toggle('sup'),
    'Mod-,': toggle('sub'),
    'Shift-Mod-k': toggle('smallcaps'),
    'Shift-Mod-x': toggle('strike'),
    // The highlight, in the colour last chosen: see `ground.ts`.
    'Mod-Alt-h': toggleGround,
    'Shift-Mod-Space': insertHardSpace,
    // The key Control on a Mac too, where the system has Cmd+Tab.
    'Ctrl-Tab': insertTab,
    'Shift-Mod-8': pointKey('sign'),
    'Shift-Mod-7': pointKey('number'),
    'Shift-Mod-9': pointKey('tick'),
    'Mod-Enter': (state, dispatch, view) => toggleDone(own())(state, dispatch, view),
    'Mod-Alt-f': insertFootnote,
    'Mod-Alt-m': insertMath,
    'Mod-Alt-e': insertEquation,
    'Mod-Alt-p': (_state, _dispatch, view) => {
      if (view && hooks.picture) hooks.picture(view);
      return !!hooks.picture;
    },
    'Mod-Alt-r': (_state, _dispatch, view) => {
      if (view && hooks.point) hooks.point(view);
      return !!hooks.point;
    },
    'Mod-Alt-k': numberKey,
    'Shift-Mod-c': (_state, _dispatch, view) => {
      if (view && hooks.cite) hooks.cite(view, false);
      return !!hooks.cite;
    },
    Escape: act(hooks, 'escape'),
    // Beside what stands at the edge of a text that nothing is over or under, the cursor stays: it would go back into that.
    ArrowUp: chainCommands(
      act(hooks, 'up-out', (_s, view) => onEdgeLine(view, 'top')),
      (state) => besideEdge(state, 'top'),
    ),
    ArrowDown: chainCommands(
      act(hooks, 'down-out', (_s, view) => onEdgeLine(view, 'bottom')),
      (state) => besideEdge(state, 'bottom'),
    ),
    Backspace: chainCommands(
      undoInputRule,
      deleteWithCaptions,
      deleteSelection,
      act(
        hooks,
        'backspace-at-start',
        (state) => isAtStart(state) && state.selection.$from.depth === 1,
      ),
      backOutOfParallel,
      selectBefore,
      joinLineKey,
      joinBackward,
      selectNodeBackward,
    ),
    Delete: chainCommands(
      deleteWithCaptions,
      deleteSelection,
      act(hooks, 'delete-at-end', (state) => isAtEnd(state) && state.selection.$from.depth === 1),
      selectAfter,
    ),
  };
  // The same in every kind of paragraph: see `base/keys.ts`. What comes before the
  // break itself is the same whichever break the key makes.
  const before: Command[] = [openSelected, leaveCaption];
  /** The break between paragraphs. */
  const parts = chainCommands(...before, enterKey, createParagraphNear, liftEmptyBlock, splitBlock);
  /** Whether the writer has Enter make the line break, and Shift+Enter the paragraph's: read as the key is pressed. */
  const lines = () => !!br && settings.value.enterBreaks === 'line';
  const linesFirst = chainCommands(...before, lineEnterKey, parts);
  keys.Enter = (state, dispatch, view) => (lines() ? linesFirst : parts)(state, dispatch, view);
  // In a table, the table's own Tab comes first (its plugins stand before the keys); across texts side by side next.
  keys.Tab = chainCommands(acrossParallel(false), indentKey(1, own), act(hooks, 'tab'));
  keys['Shift-Tab'] = chainCommands(
    acrossParallel(true),
    indentKey(-1, own),
    act(hooks, 'shift-tab'),
  );
  if (br) {
    const hardBreak: Command = chainCommands(exitCode, breakKey);
    // Shift+Enter is the one line break: Ctrl+Enter is not a second. Where
    // Enter makes the line break, Shift+Enter makes the other.
    keys['Shift-Enter'] = (state, dispatch, view) =>
      (lines() ? parts : hardBreak)(state, dispatch, view);
  }

  // Ctrl+Alt with a digit: the paragraphs selected, or the one the cursor is
  // in, are given the kind the document type gives the digit, the ordinary one for 0;
  // a digit it gives nothing is left to others. AltGr, which
  // Windows sends as Ctrl+Alt, writes what it writes (`kindKeyOf`).
  const kindKeys = new Plugin({
    props: {
      handleKeyDown(view, event) {
        const digit = kindKeyOf(event);
        if (digit === null) return false;
        const kind = digit === '0' ? ordinaryOf(view.state) : hooks.kindKeys?.()[digit];
        if (!kind) return false;
        return setKind(kind, own())(view.state, view.dispatch, view);
      },
    },
  });

  const isElsewhere = (id: string) => hooks.isElsewhere?.(id) ?? false;
  return [
    noControls(),
    keysOfItsOwn(),
    // The ordinary kind of the document, for what makes a paragraph: see `base/ordinary.ts`.
    ordinary(own),
    besideSelected(),
    passes(),
    inputRules({ rules: [...dashes(own), ...pointRules(schema, own)] }),
    kindKeys,
    citesByAt(() => hooks.cite, own),
    ids(isElsewhere),
    targetCopies(isElsewhere),
    // What a field says of its marks: see `base/field-marks.ts`.
    fieldMarks(),
    rows(),
    // What goes along with an image, a table or an equation: see `base/captions.ts`.
    captions({
      begins: (of) => hooks.captionBegins?.(of) ?? [],
      kindBegins: (kind) => hooks.kindBegins?.(kind) ?? [],
      own,
    }),
    // What is pasted where it cannot stand: see `parallel.ts`.
    staysWhole(),
    // The numbers at places in the text: see `place-numbers.svelte.ts`.
    placeNumbers(),
    // The signs of the hard spaces and the tabs: see `spaces.ts`.
    spaces(),
    // The marks of lines kept at the start of their lines: see `base/keys.ts`.
    lineMarks(),
    // The lines that begin where the line before ended, set in by measuring it: see `continues.ts`.
    continuesPlugin(),
    // The numbers along the text, and the words beside its lines: see `numbered.ts` and `annotations.ts`.
    numbersAlong(() => hooks.numbered?.()),
    annotations(),
    // The signs and the numbers before the points of lists: see `point-numbers.ts`.
    pointNumbers(own, () => hooks.lines?.().kinds),
    // A press on the box of a point to tick: see `ticking.ts`.
    ticking(own),
    // The name of every run, in the margin: see `brackets.ts`.
    runBrackets((kind) => kindName(kind, own())),
    // Where numberings are started and stopped, in the same margin: see `numbering-turns.ts`.
    numberingTurns(() => hooks.numbered?.()?.reaching.map((one) => one.of) ?? []),
    // Tables: before the keys of the text, since Tab and the arrows mean something of their own in them.
    ...tablePlugins(),
    keymap(keys),
    keymap(baseKeymap),
    // What is dragged within a text is moved: see `base/dragged.ts`.
    movesDragged(),
    dropCursor({ color: 'var(--accent)', width: 2 }),
    gapCursor(),
  ];
}

/** What is pasted into a name comes on its one line (`clipboard.ts`): a break within a paragraph is a space too. */
const pastesInName = (): Plugin =>
  new Plugin({
    props: {
      transformPastedHTML: (html) => html.replace(/<br\b[^>]*>/gi, '\n'),
      clipboardParser: readsInName,
      transformPasted: pastedInName,
    },
  });

export function titlePlugins(hooks: EditorHooks): Plugin[] {
  const keys: Record<string, Command> = {
    'Mod-z': () => (hooks.undo(), true),
    'Mod-y': () => (hooks.redo(), true),
    'Shift-Mod-z': () => (hooks.redo(), true),
    'Mod-i': toggle('em'),
    'Mod-.': toggle('sup'),
    'Mod-,': toggle('sub'),
    'Shift-Mod-k': toggle('smallcaps'),
    'Shift-Mod-Space': insertHardSpace,
    Enter: chainCommands(
      openSelected,
      (_state, _dispatch, view) =>
        (view && hooks.action ? hooks.action('enter', view) : false) || true,
    ),
    'Shift-Enter': () => true,
    Escape: act(hooks, 'escape'),
    Tab: act(hooks, 'tab'),
    'Shift-Tab': act(hooks, 'shift-tab'),
    ArrowUp: act(hooks, 'up-out'),
    ArrowDown: act(hooks, 'down-out'),
    Backspace: chainCommands(
      deleteSelection,
      act(hooks, 'backspace-at-start', (state) => isAtStart(state)),
    ),
  };
  return [
    keysOfItsOwn(),
    passes(),
    inputRules({ rules: dashes() }),
    pastesInName(),
    spaces(),
    keymap(keys),
    keymap(baseKeymap),
    movesDragged(),
  ];
}
