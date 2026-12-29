/**
 * What an editor asks of whatever holds its text. A project answers as
 * `editor/project-holder.ts` says; the notebook, whose texts belong to no element
 * and to no document, answers in its own small way. The editor knows
 * nothing else of where its text is kept.
 *
 * What is asked by an element is asked for the text of that element: the
 * language its document is written in, its kinds, its design, the numbers along it,
 * the comments on it. A holder whose texts belong to no element is asked
 * with none, and answers what holds for every text it has.
 */

import type { Slice } from 'prosemirror-model';
import type { Plugin } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { Awareness } from 'y-protocols/awareness';
import type * as Y from 'yjs';
import type { DesignShown } from '$lib/api/design';
import type { Cited, OwnKind } from '$lib/api/documents';
import type { Step } from '$lib/api/pages';
import type { Inline } from '$lib/api/text';
import type { NumbersShown } from '$lib/numberings/pressing';
import type { DragPayload } from '$lib/ui/drag.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { Captioned } from '$lib/project/model/captions';
import type { FigureOf } from '$lib/project/model/picture-width';
import type { Written } from '$lib/references/written';
import type { NumbersAlong } from './base/ui.svelte';
import type { RefRecord, Thread } from '$lib/project/model/types';

/** Where what is pasted came from, as much as the clipboard says. */
export interface Came {
  /** Whether it was copied in a text of Glaukopis, and not in another program. */
  fromGlaukopis: boolean;
  /**
   * The address it was copied from, where the clipboard says one. Firefox
   * says the site, not the page (`http://host`, tried with Firefox 159 on
   * Linux): the rest of the address is not known from a paste.
   */
  page: string | null;
}

/** What is dragged within the window that the texts of a holder take, beside references and images. */
export interface TextDrops {
  /** The kinds of what is dragged (`DragPayload.kind`). */
  accepts: string[];
  /** Dropped on a text: `at` is the place in it, or none where there is none under the pointer. */
  ondrop(view: EditorView, at: number | null, payload: DragPayload): void;
}

export interface TextHolder {
  // ---- one history for all its texts, and who else is in them ----

  undo(): void;
  redo(): void;
  readonly undoManager: Y.UndoManager;
  /** Who is in the text, and where: there for every holder, shared or not. */
  readonly awareness: Awareness;

  // ---- what the texts are written with ----

  /** The works the holder keeps a copy of, by their ids, beside those of the library. */
  readonly refs: ReadonlyMap<string, RefRecord>;
  /** The words spelling passes over in its texts. A new set whenever they change. */
  readonly ignored: ReadonlySet<string>;
  /** Has spelling pass a word over from now on; not there where the holder keeps no such words. */
  ignoreWord?(word: string): void;

  // ---- the element a text belongs to, and its document ----

  /** The element whose name or text a piece of the document is; none, where it is no element's. */
  ownerOf(fragment: Y.XmlFragment): string | null;
  /** Whether an element is there. */
  has(element: string | null | undefined): boolean;
  /** The language the text of an element is written in, as its document says; nothing where it is not known. */
  languageOf(element: string | null | undefined): string | null;
  /**
   * The kinds of paragraph and of words that the document of an element has: what a kind of
   * its text is, by this list (`project/model/families.ts`). A new list whenever they change, and the same one until then.
   */
  kindsOf(element: string | null | undefined): readonly OwnKind[];
  /** What a text shows of the design of the document that an element is in, when that has been told. */
  shownOf(element: string): DesignShown | undefined;
  /** The kinds of paragraph Ctrl+Alt with a digit gives where an element is written in, by the digit. */
  kindKeysOf(element: string | null | undefined): Readonly<Record<string, string>>;
  /** The top of the tree under the holder an element stands in: in its document what stands in the text is numbered, where none is in view. */
  topOf(element: string): string;
  /** Whether something that is pointed to by this id, an image or words that are a target, stands in the text of another element than this; not where its texts have none. */
  isElsewhere?(element: string, id: string): boolean;
  /**
   * The numbers along the text of an element, counted in the document of another; told anew only where they are others. Not there
   * where a holder's texts have none.
   */
  numbersAlong?(element: string, at: string): NumbersAlong | undefined;
  /** Has the numbers that are drawn within an element of the window be pressed, dragged and asked for their menu. The function returned ends it. */
  numbersPressed?(root: HTMLElement, shown: () => Omit<NumbersShown, 'project'>): () => void;
  /** *Numbering* in the menu of some paragraphs of the text of an element: of exactly those, or from there on where there is the cursor `alone`. */
  numberingItem?(
    element: string,
    at: string,
    paragraphs: readonly { steps: Step[] }[],
    alone: boolean,
  ): MenuItem | null;
  /** The threads of comments on an element. */
  threadsOf(element: string): readonly Thread[];
  /** A citation as the reference style of the document of an element writes it, alone. */
  citationWritten(element: string | null | undefined, said: Cited): Promise<Written>;
  /** Whether its texts cite works: they do, where it does not say they do not. */
  readonly cites?: boolean;
  /** Whether its texts hold tables and formulas: they do, where it does not say they do not. */
  readonly tablesAndFormulas?: boolean;

  /** What a caption of something in the text of an element begins with, as its document says it; not there where a holder has no documents. */
  captionBegins?(element: string, of: Captioned): Inline[];
  /** What a paragraph in the text of an element that is given a kind begins with; not there where a holder has no documents. */
  kindBegins?(element: string, kind: string): Inline[];

  // ---- what comes into a text ----

  /** Text of an element is being copied: the kinds that it is of are known by that where it is pasted. Not there where a holder has no documents. */
  copied?(element: string): void;
  /** Has the document of an element have the kinds that something pasted there is of, by their ids. Not there where a holder has no documents. */
  bringKinds?(element: string, ids: readonly string[]): void;

  /**
   * Takes in an image chosen or pasted into a text, from a file of this
   * computer or as it was pasted, and gives what a figure shows of it;
   * nothing where it could not be taken in, which is said.
   */
  pictureFromFile(path: string): Promise<FigureOf | null>;
  pictureFromBlob(blob: Blob, name: string): Promise<FigureOf | null>;
  /**
   * Shows the images that one for its texts is chosen among, where it has a place for them: one asked for from
   * the menu + or by the key is put in from there. Else one is asked for among the files of this computer.
   */
  showPictures?(): void;
  /**
   * What the holder makes of what is pasted into one of its texts: the
   * text to put in, at once or when it has been made; nothing, where what
   * was pasted goes in as it is. Not there where the holder makes nothing
   * of any paste. It is told the text pasted into, where that is known.
   */
  received?(slice: Slice, came: Came, fragment?: Y.XmlFragment): Slice | Promise<Slice> | null;
  /**
   * Where a picture put into one of its texts is to be no figure of it:
   * what is done with it instead, with the text it was put into. Where it
   * is given, no picture is offered in its texts, nor asked for by a key.
   */
  pictureElsewhere?(picture: FigureOf, fragment: Y.XmlFragment, came: 'pasted' | 'dropped'): void;
  /** What more than references and images its texts take of what is dragged within the window. */
  readonly drops?: TextDrops;
  /** Plugins of the holder's own for the editors of its texts: made anew for each editor. */
  plugins?(): Plugin[];
}
