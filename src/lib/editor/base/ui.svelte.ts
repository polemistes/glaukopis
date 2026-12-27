/**
 * What the editors ask of the interface around them: a place to pick a work
 * to cite, to change a citation, to write a note. The panels are mounted once,
 * by `editor/EditorHost.svelte`.
 */

import type { Slice } from 'prosemirror-model';
import type { EditorView } from 'prosemirror-view';
import type { RectLike } from '$lib/ui/floating';
import type { Captioned } from '$lib/project/model/captions';
import type { Stands } from '$lib/ui/panel';
import type { Pointed } from '$lib/project/model/labels';
import type { RefForm, CiteItem, CiteMode, Inline } from '$lib/api/text';
import type { Cited } from '$lib/api/documents';
import type { FigureOf } from '$lib/project/model/picture-width';
import type { ShownKind } from '$lib/api/design';
import type { Side } from '$lib/api/text';

export interface PickRequest {
  anchor: RectLike;
  /** What the panel is for, in a few words: shown above the field. */
  purpose?: string;
  /** Words that are written in the search already, to be changed. */
  query?: string;
  onpick: (id: string) => void;
  /** It was left with nothing chosen: by Escape or a press beside it, or, where `back` is said, by Backspace in its empty field, which takes back what opened it. */
  oncancel?: (back: boolean) => void;
}

/** A request for something to point to, in the document of an element. */
export interface TargetRequest {
  anchor: RectLike;
  /** The element in view, whose document it is. */
  at: string;
  /** How what is replaced points, where something is. */
  form?: RefForm;
  onpick: (target: Pointed, form: RefForm) => void;
  oncancel?: () => void;
}

export interface CitationRequest {
  anchor: RectLike;
  items: CiteItem[];
  mode: CiteMode;
  /** The item whose place in the work is to be typed at once. */
  focus?: number;
  onchange: (items: CiteItem[], mode: CiteMode) => void;
  /** Parts the words before and after from the citation, into the line: see `splitCitation`. */
  onsplit?: () => void;
  /** Copies the citation as it is said now, as the reference style of its document writes it; where it is not given, nothing offers it. */
  oncopy?: (items: CiteItem[], mode: CiteMode) => void;
  onclose: () => void;
}

/** A request for the label of a reference mark: of a new one, or of one that stands in the text. */
export interface RefMarkRequest {
  anchor: RectLike;
  /** What the field begins with. */
  label: string;
  /** Whether the mark stands in the text already, and so can be taken away: by an empty label. */
  editing: boolean;
  onset: (label: string) => void;
  oncancel?: () => void;
}

/** A request for the words that go with a field in the text: what they are, and what the field is called. */
export interface FieldWordsRequest {
  name: string;
  before: string;
  after: string;
  onset: (words: { before: string; after: string }) => void;
  oncancel?: () => void;
}

/** The selection of the editor that has the focus, for the bar that formats it. */
export interface ActiveSelection {
  view: EditorView;
  empty: boolean;
  rect: RectLike;
  marks: Record<string, boolean>;
  /** Whether the editor can hold notes and citations: the text of an element can, its name and a note cannot hold notes. */
  kind: 'body' | 'title' | 'note';
  /** The element whose text or name it is, where it is one's. */
  element?: string;
  /** What a note stands as in the text: it is written in a panel of its own, which is in no part of the window. */
  stands?: Element;
}

class EditorUi {
  picking = $state.raw<PickRequest | null>(null);
  citation = $state.raw<CitationRequest | null>(null);
  pointing = $state.raw<TargetRequest | null>(null);
  marking = $state.raw<RefMarkRequest | null>(null);
  wording = $state.raw<FieldWordsRequest | null>(null);
  selection = $state.raw<ActiveSelection | null>(null);
  /** True while the pointer is held down in an editor: the bar waits for the selection to be made. */
  selecting = $state(false);

  pick(request: PickRequest) {
    this.picking?.oncancel?.(false);
    this.picking = request;
  }

  closePicker(cancelled = true, back = false) {
    const p = this.picking;
    this.picking = null;
    if (cancelled) p?.oncancel?.(back);
  }

  pickTarget(request: TargetRequest) {
    this.pointing?.oncancel?.();
    this.pointing = request;
  }

  closeTargets(cancelled = true) {
    const p = this.pointing;
    this.pointing = null;
    if (cancelled) p?.oncancel?.();
  }

  markRef(request: RefMarkRequest) {
    this.marking?.oncancel?.();
    this.marking = request;
  }

  closeMarking(cancelled = true) {
    const m = this.marking;
    this.marking = null;
    if (cancelled) m?.oncancel?.();
  }

  wordField(request: FieldWordsRequest) {
    this.wording?.oncancel?.();
    this.wording = request;
  }

  closeWording(cancelled = true) {
    const w = this.wording;
    this.wording = null;
    if (cancelled) w?.oncancel?.();
  }

  editCitation(request: CitationRequest) {
    this.citation?.onclose();
    this.citation = request;
  }

  closeCitation() {
    const c = this.citation;
    this.citation = null;
    c?.onclose();
  }

  closeAll() {
    this.closePicker();
    this.closeTargets();
    this.closeCitation();
    this.closeMarking();
    this.closeWording();
    this.selection = null;
  }
}

export const editorUi = new EditorUi();

/**
 * The editors in which the cursor is being moved by a key, for as long as
 * the key is seen to. What the cursor selects on its way (a note, a
 * formula, a figure) is selected and not opened: see `passing`. Backspace
 * and Delete select what they come to before they take it away, and so
 * are among these keys.
 */
const moving = new WeakSet<EditorView>();

/** A key went down in an editor. */
export function keyWent(view: EditorView, event: KeyboardEvent) {
  if (!/^(Arrow|Home$|End$|PageUp$|PageDown$|Backspace$|Delete$)/.test(event.key)) return;
  moving.add(view);
  setTimeout(() => moving.delete(view), 0);
}

/**
 * Whether what is selected now was selected by the cursor passing, moved by
 * the arrows. It is then not opened: the writer is on the way through the
 * text, and Enter opens what the cursor has stopped at.
 */
export function passing(view: EditorView): boolean {
  return moving.has(view);
}

/**
 * Selects without opening what is selected: as the cursor passing does, for
 * a search that shows where something was found (`search/`).
 */
export function quietly(view: EditorView, change: () => void) {
  moving.add(view);
  try {
    change();
  } finally {
    moving.delete(view);
  }
}

/** The name of what is said to what is selected, to have it opened: see `openSelected`. */
export const OPEN = 'glaukopis-open';

/** The name of what is said to a formula in a note, as that is left by a press elsewhere: what is being written in it is kept, and its panel closed. */
export const LEFT = 'glaukopis-left';

/**
 * The name of what is said to a note to have it opened with a part of its
 * text selected, `{ from, to, focus }` in the note's own positions; with
 * `focus`, the cursor goes there. A search shows so what it found in a note.
 */
export const SHOW = 'glaukopis-show';

export interface ShowIn {
  from: number;
  to: number;
  focus: boolean;
}

/**
 * What each editor was given to reach the world outside it. Notes use their
 * editor's; what a note says, drawn in the text, is an editor within it,
 * made before its host is given its own, which asks the host when asked.
 */
class Hooks {
  #own = new WeakMap<EditorView, EditorHooks>();
  #host = new WeakMap<EditorView, EditorView>();

  get(view: EditorView): EditorHooks | undefined {
    const own = this.#own.get(view);
    if (own) return own;
    const host = this.#host.get(view);
    return host ? this.get(host) : undefined;
  }

  set(view: EditorView, hooks: EditorHooks) {
    this.#own.set(view, hooks);
  }

  /** An editor within another, which has the other's. */
  within(view: EditorView, host: EditorView) {
    this.#host.set(view, host);
  }
}

export const hooksOf = new Hooks();

/** The editor that a part of the page belongs to, for what is dropped on it. */
export const viewsByDom = new WeakMap<Element, EditorView>();

/** Where a thing in the text of an editor is seen, that something is to be opened beside: where it stands, or where the hooks have it. */
export const anchorOf = (view: EditorView, thing: Element, pos: number | undefined): RectLike =>
  (pos === undefined ? null : hooksOf.get(view)?.seenAt?.(view, pos)) ??
  thing.getBoundingClientRect();

/** The same for a panel, which asks where it is as long as it is open. */
export const standing = (
  view: EditorView,
  thing: Element,
  pos: () => number | undefined,
): Stands => ({ getBoundingClientRect: () => anchorOf(view, thing, pos()) });

export function rectAt(view: EditorView, pos: number): RectLike {
  const seen = hooksOf.get(view)?.seenAt?.(view, pos);
  if (seen) return seen;
  const c = view.coordsAtPos(pos);
  return {
    left: c.left,
    right: c.right,
    top: c.top,
    bottom: c.bottom,
    width: c.right - c.left,
    height: c.bottom - c.top,
  };
}

export interface EditorHooks {
  /**
   * Where a place in the text is seen, in the window, where that is not in the editor itself: on
   * the pages, for the editor that is written in there and not seen. What is opened stands there.
   */
  seenAt?: (view: EditorView, pos: number) => RectLike | null;
  undo: () => void;
  redo: () => void;
  /** Keys that may mean something outside the text. Returns whether it took the key. */
  action?: (action: KeyAction, view: EditorView) => boolean;
  /** Asks for a work to cite. `typed` is true when the user typed "@". */
  cite?: (view: EditorView, typed: boolean) => void;
  /** Has what holds the text keep the works that something pasted cites, and gives it back as it is. */
  keepsCited?: (slice: Slice) => Slice;
  /** Asks for a picture, and puts a figure with it where the cursor is: *Image* in the menu +, and its key. */
  picture?: (view: EditorView) => void;
  /** Whether the text holds tables and formulas: where it does not, they are not offered. */
  tablesAndFormulas?: boolean;
  /** What a caption of something in the text begins with, as the document says it; nothing where it says nothing. */
  captionBegins?: (of: Captioned) => Inline[];
  /** What a paragraph that is given a kind begins with, as the document says it. */
  kindBegins?: (kind: string) => Inline[];
  /** Takes in an image chosen among the files of this computer, as what holds the text takes its images in. */
  takePicture?: (path: string) => Promise<FigureOf | null>;
  /**
   * Asks what the text is to point to, and puts the words where the cursor
   * is; or, with `at`, in place of the words that stand there.
   */
  point?: (view: EditorView, at?: number) => void;
  /** Whether something that is pointed to by this id, an image or words that are a target, stands in another text of the same holder. */
  isElsewhere?: (id: string) => boolean;
  /** The element whose text the editor holds, by which what stands in it is numbered. */
  element?: string;
  /**
   * The element in view, in whose document what stands in the text is
   * numbered and pointed to. Where it is not given, the tree under the
   * project the element stands in.
   */
  at?: string;
  /**
   * The element in view, where a citation that was found is gone through
   * when it is pressed; `at`, where it is not given.
   */
  inView?: string;
  /**
   * The kinds of paragraph of the writer's own, by which Tab knows a line
   * of verse, the count which lines are counted, and the brackets the
   * names of runs: as the kind it is based on has it. None, where they are
   * not given.
   */
  passageKinds?: () => { id: string; name?: string; basedOn: string }[];
  /** Shows on the pages what stands at a place in the text, where the document can be seen so. */
  showOnPage?: (view: EditorView, pos: number) => void;
  /**
   * Goes to something by its id, in the text of an element: what a cross-reference refers to, also where that is folded
   * away or not in view. Not there where the text stands by itself, as in a box of the diagram.
   */
  goTo?: (element: string, id: string) => void;
  /** Asks how the lines are numbered from the paragraph the cursor is in, in *Line numbering from here*. */
  askNumbering?: (view: EditorView) => void;
  /** Asks what is said of the line the cursor is in, in *Numbering of this line*. */
  askLine?: (view: EditorView) => void;
  /** Asks for the language of what is selected, by its tag; `tag` is the one it has now. */
  askLanguage?: (view: EditorView, tag: string | null) => void;
  /** The language of the document whose text the editor holds, as a tag; nothing where it is not known. */
  language?: () => string | null;
  /**
   * Whether others may be in the text through a server. Where they may,
   * what an earlier version of the application does not know is asked
   * about before it is first put in: those who have such a
   * version are kept out of the project from then on.
   */
  shared?: () => boolean;
  /** Copies a citation of the text as the reference style of its document writes it. */
  copyCitation?: (said: Cited) => void;
  /** What the document's layout says of the numbers of a stretch that does not say: every how many, on which side, and where the annotations stand. */
  numbers?: () => NumbersLayout;
  /**
   * The kinds of paragraph Ctrl+Alt with a digit gives, by the digit: those
   * that the document of the element written in says, with text for 0
   * (`kindKeysOf`). Only text where it is not given.
   */
  kindKeys?: () => Readonly<Record<string, string>>;
}

export type KeyAction =
  | 'enter'
  | 'escape'
  | 'up-out'
  | 'down-out'
  | 'backspace-at-start'
  | 'delete-at-end'
  | 'tab'
  | 'shift-tab';

/**
 * How the design shows the numbers of a stretch that does not say: every
 * how many, and on which side; on which side the annotations stand,
 * nothing for across from the numbers; and the step of an indent, in
 * points, by which lines and paragraphs are set in.
 */
export interface NumbersLayout {
  every: number;
  side: Side;
  annotations: Side | null;
  step: number;
  /** How each kind of paragraph is set, by its id: what stands before the points of a list is of its kind. */
  kinds?: Readonly<Record<string, ShownKind>>;
}
