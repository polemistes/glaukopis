/**
 * Snippets as a tree of elements: what comes from outside is made in one that
 * is kept nowhere, before it is a document (`into-documents.ts`), and what
 * Snippets held is read as one, to be converted (`converting.ts`). The document is a
 * project's, opened by the project's own code (`Project`), and belongs to no
 * project: its top is Snippets itself; a box is an element directly under
 * it, the first box (`FIRST_BOX`) first; under a box, an element with
 * elements under it is a stack, and one with none a snippet, a text snippet
 * one whose text is words and an image snippet one whose text is one
 * figure, its picture.
 *
 * What is read is what was read of the notebook before
 * (`notebook/model/types.ts`): a record for each snippet and each stack,
 * made from what the project reads of the element (`NodeRecord`: its name,
 * when it was collected, tags, looked at, first reading, the size of its
 * card, sources, what is known of it) and from where it stands in the tree.
 * Where a snippet or a stack lies on the one surface of Snippets is kept with
 * its top (`surface`, `docs/plans/the-surface-without-frames.md`), whatever
 * it is kept in: a thing put into a stack lies on the surface no more.
 *
 * Beside the elements the document keeps, at its top, what Snippets keeps of
 * its own: `files`, by hash, the files its snippets hold, what they are
 * called, where they came from and what was read in them; `settings`, what
 * is the same on every device (what names begin with, `prefix`, and the box
 * that receives, `receiving`). Sources are the
 * project's (`sources`), links its associations (`links`).
 *
 * The records are made anew for the elements a change touched; where the
 * tree itself changed, an element come, gone or moved, they are made anew
 * for all, and each is given to the page only where it says otherwise than
 * before.
 */

import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import type { Node as PMNode } from 'prosemirror-model';
import { SvelteMap } from 'svelte/reactivity';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import * as Y from 'yjs';
import { widthFor } from '$lib/project/model/picture-width';
import { writeBody } from '$lib/project/model/blocks';
import { markUnlisted } from '$lib/projects/elsewhere';
import { deleteNodes, makeNode } from '$lib/project/model/changing/elements';
import type { FileToHold } from '$lib/project/model/changing/files';
import {
  imageIdOf,
  paragraphWith,
  pictureIn,
  type ElementPicture,
} from '$lib/project/model/changing/things';
import { str } from '$lib/project/model/origins';
import { Project } from '$lib/project/model/project.svelte';
import { aboutOf, sameSource, sourcesIn } from '$lib/project/model/sources';
import { fillTitle } from '$lib/project/model/text';
import { PROJECT, type LinkRecord } from '$lib/project/model/types';
import { newId } from '$lib/util/id';
import { placesOf } from '$lib/project/model/changing/surface';
import { cleanBoxName, FIRST_BOX } from '../model/boxes';
import { nameFor, Names } from '$lib/project/model/names';
import type { NewShapedSnippet, NewSnippet, NewTextSnippet } from '../model/notebook.svelte';
import { beginsOf, holdsNothing, holdsOf, piecesOf, pictureOf, wordsOf } from '../model/pieces';
import { CARD_GAP, CARD_WIDTH, cardWidth, pointOf } from '../model/places';
import { cleanTag, compareWords } from '../model/tags';
import type {
  About,
  BoxRecord,
  HeldFile,
  NewSource,
  Piece,
  Point,
  SnippetImage,
  SnippetKind,
  SnippetRecord,
  Source,
  StackRecord,
  Went,
} from '../model/types';

/**
 * Origin of what Snippets records of itself, which is saved and not undone:
 * that a snippet was looked at, what was read in an image, a file a snippet
 * was found to hold.
 */
const RECORD = 'record';

/** A record as it is kept: without what is not said. */
function plain<T extends object>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T;
}

/** The hashes of the files a text holds: what each figure shows, and each file. */
function hashesIn(parent: Y.XmlElement | Y.XmlFragment, into: Set<string>) {
  for (const child of parent.toArray()) {
    if (!(child instanceof Y.XmlElement)) continue;
    if (child.nodeName === 'figure') {
      const file = child.getAttribute('file') as unknown;
      if (typeof file === 'string' && file) into.add(file);
    } else if (child.nodeName === 'file') {
      const hash = child.getAttribute('hash') as unknown;
      if (typeof hash === 'string' && hash) into.add(hash);
    } else hashesIn(child, into);
  }
}

/** The image of a snippet, of the picture its text is. */
function imageOf(picture: ElementPicture): SnippetImage {
  const image: SnippetImage = {
    hash: picture.hash,
    extension: picture.extension,
    name: picture.name,
  };
  if (picture.alt) image.alt = picture.alt;
  return image;
}

/** What is read of an element's text, kept until the text changes. */
interface TextReading {
  kind: SnippetKind;
  image: SnippetImage | null;
  pieces: Piece[];
  begins: string;
  holds: SnippetRecord['holds'];
  picture: SnippetRecord['picture'];
  hashes: Set<string>;
}

/** Whether two lists hold the same, in the same order. */
function sameList<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

function samePoint(a: Point | null, b: Point | null): boolean {
  return a === b || (!!a && !!b && a.x === b.x && a.y === b.y);
}

function sameSnippet(a: SnippetRecord, b: SnippetRecord): boolean {
  return (
    a.name === b.name &&
    a.made === b.made &&
    a.kind === b.kind &&
    a.pieces === b.pieces &&
    a.image === b.image &&
    a.first === b.first &&
    a.words === b.words &&
    a.box === b.box &&
    a.in === b.in &&
    samePoint(a.at, b.at) &&
    a.width === b.width &&
    a.height === b.height &&
    a.seen === b.seen &&
    sameList(a.tags, b.tags) &&
    sameList(a.sources, b.sources) &&
    JSON.stringify(a.about) === JSON.stringify(b.about)
  );
}

function sameStack(a: StackRecord, b: StackRecord): boolean {
  return (
    a.name === b.name &&
    a.made === b.made &&
    a.box === b.box &&
    a.in === b.in &&
    samePoint(a.at, b.at) &&
    a.width === b.width &&
    a.folded === b.folded &&
    a.count === b.count &&
    sameList(a.snippets, b.snippets) &&
    sameList(a.stacks, b.stacks)
  );
}

const NO_WENT: Went[] = [];

export class SnippetTree {
  /** The document, a project's. */
  readonly project: Project;
  readonly yFiles: Y.Map<unknown>;
  /** What is the same on every device: what names begin with (`prefix`), the box that receives (`receiving`). */
  readonly ySettings: Y.Map<unknown>;

  // ---- what the page reads ----
  readonly snippets = new SvelteMap<string, SnippetRecord>();
  /** The stacks: the elements under a box that have elements under them, by their ids. */
  readonly stacks = new SvelteMap<string, StackRecord>();
  /** The boxes: the first, then the rest in their order. */
  boxes = $state.raw<BoxRecord[]>([{ id: FIRST_BOX, name: '', order: '' }]);
  /** The box that receives what is made outside the page of Snippets. */
  receiving = $state<string>(FIRST_BOX);
  /** What the names of snippets made without one begin with; empty where nothing is set. */
  prefix = $state('');

  /** What was read of each element's text, until it changes. */
  #texts = new Map<string, TextReading>();
  /** The names of the snippets and stacks as they were read, for the numbering of a new one. */
  #names = new Names();
  /** Names given to what is being made that have not been read yet: made in one change with others. */
  #naming = new Set<string>();

  constructor(project: Project) {
    this.project = project;
    // No project of the list: what goes out of it says no project, and what comes into it remembers its project.
    markUnlisted(project);
    const doc = project.doc;
    this.yFiles = project.yFiles;
    this.ySettings = doc.getMap('settings');
    // What Snippets keeps of its own is undone with the elements: a source made, a file held, the box that receives.
    project.undoManager.addToScope([project.ySources, this.yFiles, this.ySettings]);

    project.yNodes.observeDeep((events, transaction) => this.#nodesChanged(events, transaction));
    this.yFiles.observe((event) => {
      this.#filesChanged(event.keysChanged);
    });
    this.ySettings.observe(() => this.#readSettings());
    this.#readAll();
  }

  // =====================================================================
  // The document, through the project
  // =====================================================================

  get doc(): Y.Doc {
    return this.project.doc;
  }

  /** What is known of the files the snippets hold: the project's (`project/model/files.ts`). */
  get files(): ReadonlyMap<string, HeldFile> {
    return this.project.files;
  }

  get sources(): ReadonlyMap<string, Source> {
    return this.project.sources;
  }

  /** The links between snippets and stacks, as associations of the tree. */
  get links(): LinkRecord[] {
    return this.project.links;
  }

  close(): Promise<void> {
    return this.project.close();
  }

  transact<T>(change: () => T): T {
    return this.project.transact(change);
  }

  checkpoint() {
    this.project.checkpoint();
  }

  undo() {
    this.project.undo();
  }

  redo() {
    this.project.redo();
  }

  // =====================================================================
  // Reading
  // =====================================================================

  /** The element a part of the document stands in, and the part of it (`body`, `title`): none where it is the element itself. */
  #whereIn(type: Y.AbstractType<unknown>): { id: string; part: string | null } | null {
    let at: Y.AbstractType<unknown> = type;
    let part: string | null = null;
    while (at._item) {
      const parent = at._item.parent as Y.AbstractType<unknown>;
      if (parent === this.project.yNodes) {
        const id = at._item.parentSub;
        return id ? { id, part } : null;
      }
      part = at._item.parentSub;
      at = parent;
    }
    return null;
  }

  #nodesChanged(events: Y.YEvent<Y.AbstractType<unknown>>[], transaction: Y.Transaction) {
    let structure = false;
    const touched = new Set<string>();
    const texts = new Set<string>();
    /** What lies otherwise on the surface than before. */
    const moved = new Set<string>();
    for (const event of events) {
      if (event.target === this.project.yNodes) {
        structure = true;
        for (const key of (event as Y.YMapEvent<unknown>).keysChanged) {
          touched.add(key);
          texts.add(key);
        }
        continue;
      }
      const where = this.#whereIn(event.target);
      if (!where) continue;
      touched.add(where.id);
      if (where.part === null) {
        const keys = (event as Y.YMapEvent<unknown>).keysChanged;
        if (keys.has('parent') || keys.has('order')) structure = true;
        if (keys.has('body')) texts.add(where.id);
        if (keys.has('surface') && where.id === PROJECT) {
          const was = placesOf(
            (event as Y.YMapEvent<unknown>).changes.keys.get('surface')?.oldValue,
          );
          const now = placesOf(this.project.yNodes.get(PROJECT)?.get('surface'));
          for (const id of new Set([...Object.keys(was), ...Object.keys(now)]))
            if (was[id]?.x !== now[id]?.x || was[id]?.y !== now[id]?.y) moved.add(id);
        }
      } else if (where.part === 'body') texts.add(where.id);
    }
    for (const id of texts) this.#texts.delete(id);
    if (structure) this.#readRecords();
    else {
      for (const id of moved) if (this.project.yNodes.has(id)) touched.add(id);
      this.#readRecords(touched);
    }
    // A file the text of a snippet holds that Snippets does not know of is known from now on.
    if (transaction.local && texts.size) this.#enterFiles(texts);
  }

  #readAll() {
    this.#readSettings();
    this.#texts.clear();
    this.#readRecords();
  }

  #readSettings() {
    this.prefix = str(this.ySettings.get('prefix'));
    this.#readBoxes();
  }

  /** Files were changed: the snippets that hold them say anew the words read in their images. */
  #filesChanged(keys: Set<string>) {
    const touched = new Set<string>();
    for (const id of this.snippets.keys())
      if ([...this.#textOf(id).hashes].some((h) => keys.has(h))) touched.add(id);
    if (touched.size) this.#readRecords(touched);
  }

  #readBoxes() {
    const p = this.project;
    const tree = p.tree();
    const ids = tree.children.get(PROJECT) ?? [];
    const first = p.node(FIRST_BOX);
    const boxes: BoxRecord[] = [
      { id: FIRST_BOX, name: first?.title ?? '', order: '' },
      ...ids
        .filter((id) => id !== FIRST_BOX)
        .map((id) => {
          const n = p.node(id)!;
          return { id, name: n.title, order: n.order };
        }),
    ];
    const was = this.boxes;
    if (
      was.length !== boxes.length ||
      was.some((b, i) => b.id !== boxes[i].id || b.name !== boxes[i].name)
    )
      this.boxes = boxes;
    const said = str(this.ySettings.get('receiving'));
    this.receiving = said && boxes.some((b) => b.id === said) ? said : FIRST_BOX;
  }

  /** What was read of an element's text, read now where it was not or has changed since. */
  #textOf(id: string): TextReading {
    const known = this.#texts.get(id);
    if (known) return known;
    const fragment = this.project.fragment(id, 'body');
    const picture = pictureIn(fragment);
    const pieces = piecesOf(fragment);
    const hashes = new Set<string>();
    if (fragment) hashesIn(fragment, hashes);
    const read: TextReading = {
      kind: picture ? 'image' : 'text',
      image: picture ? imageOf(picture.picture) : null,
      pieces,
      begins: beginsOf(pieces),
      holds: holdsOf(pieces),
      picture: pictureOf(pieces),
      hashes,
    };
    this.#texts.set(id, read);
    return read;
  }

  /** A snippet's words for finding: its name, its text, and what was read in the images it holds. */
  #wordsOf(read: TextReading, name: string): string {
    const words = wordsOf(read.pieces, name);
    const seen: string[] = [];
    for (const hash of read.hashes) {
      const text = this.files.get(hash)?.text;
      if (text) seen.push(text);
    }
    return seen.length ? `${words}\n${seen.join('\n').toLowerCase()}` : words;
  }

  /**
   * Makes the records anew: of the elements given, or of all where none are
   * given; each given to the page only where it says otherwise than before.
   * Those that are no snippet or stack any more are taken away. Elements are
   * given only where the tree itself did not change, so that how many a
   * stack holds stays as it was.
   */
  #readRecords(only: Set<string> | null = null) {
    const p = this.project;
    const tree = p.tree();
    this.#readBoxes();
    /**
     * Where an element lies under a box: its box, and its parent where that
     * is no box. Of all, walked down from the boxes; of a few, where only
     * they changed, found by going up from each, so that a keystroke in a
     * snippet does not walk the whole tree.
     */
    const under = new Map<string, { box: string; in: string | null }>();
    if (only === null) {
      const visit = (box: string, at: string) => {
        for (const id of tree.children.get(at) ?? []) {
          under.set(id, { box, in: at === box ? null : at });
          visit(box, id);
        }
      };
      for (const box of tree.children.get(PROJECT) ?? []) visit(box, box);
    } else
      for (const id of only) {
        const parent = tree.parent.get(id) ?? null;
        let box: string | null = id;
        for (let i = 0; box && i < 10_000 && tree.parent.get(box) !== PROJECT; i++)
          box = tree.parent.get(box) ?? null;
        if (box && box !== id && parent) under.set(id, { box, in: parent === box ? null : parent });
      }
    // How many snippets lie under each stack, at every depth.
    const counts = new Map<string, number>();
    const countOf = (id: string): number => {
      const known = counts.get(id);
      if (known !== undefined) return known;
      const children = tree.children.get(id) ?? [];
      const n = children.length
        ? children.reduce(
            (sum, c) => sum + ((tree.children.get(c)?.length ?? 0) ? countOf(c) : 1),
            0,
          )
        : 0;
      counts.set(id, n);
      return n;
    };

    const ids = only ?? new Set([...under.keys(), ...this.snippets.keys(), ...this.stacks.keys()]);
    const places = p.node(PROJECT)?.surface ?? {};
    for (const id of ids) {
      const at = under.get(id);
      const n = p.node(id);
      const children = tree.children.get(id) ?? [];
      const beforeSnippet = this.snippets.get(id);
      if (!at || !n) {
        if (beforeSnippet) {
          this.#names.change(beforeSnippet.name, null);
          this.snippets.delete(id);
        }
        const beforeStack = this.stacks.get(id);
        if (beforeStack) {
          this.#names.change(beforeStack.name, null);
          this.stacks.delete(id);
        }
        this.#texts.delete(id);
        continue;
      }
      const place = places[id] ?? null;
      if (children.length) {
        if (beforeSnippet) {
          this.#names.change(beforeSnippet.name, null);
          this.snippets.delete(id);
        }
        const record: StackRecord = {
          id,
          name: n.title,
          made: n.made ?? '',
          box: at.box,
          at: place ? { x: place.x, y: place.y } : null,
          width: n.card.width,
          folded: n.collapsed,
          in: at.in,
          snippets: children.filter((c) => !(tree.children.get(c)?.length ?? 0)),
          stacks: children.filter((c) => (tree.children.get(c)?.length ?? 0) > 0),
          count: countOf(id),
          went: NO_WENT,
        };
        const before = this.stacks.get(id);
        this.#names.change(before?.name ?? null, record.name);
        this.#naming.delete(record.name);
        if (!before || !sameStack(before, record)) this.stacks.set(id, record);
        continue;
      }
      const beforeStack = this.stacks.get(id);
      if (beforeStack) {
        this.#names.change(beforeStack.name, null);
        this.stacks.delete(id);
      }
      const read = this.#textOf(id);
      const record: SnippetRecord = {
        id,
        name: n.title,
        made: n.made ?? '',
        kind: read.kind,
        image: read.image,
        first: n.first,
        about: n.about,
        pieces: read.pieces,
        words: this.#wordsOf(read, n.title),
        begins: read.begins,
        holds: read.holds,
        sources: n.sources,
        picture: read.picture,
        went: NO_WENT,
        box: at.box,
        in: at.in,
        at: place ? { x: place.x, y: place.y } : null,
        width: n.card.width,
        height: n.card.height,
        tags: n.tags,
        seen: n.seen,
      };
      this.#names.change(beforeSnippet?.name ?? null, record.name);
      this.#naming.delete(record.name);
      if (!beforeSnippet || !sameSnippet(beforeSnippet, record)) {
        this.snippets.set(id, record);
      }
    }
  }

  /**
   * The files snippets hold that Snippets does not know of, as an image of
   * the library dropped into a snippet: entered with no source.
   */
  #enterFiles(ids: Set<string>) {
    const found = new Map<string, { name: string; extension: string }>();
    for (const id of ids) {
      const fragment = this.project.fragment(id, 'body');
      if (!fragment || !this.snippets.has(id)) continue;
      const visit = (parent: Y.XmlElement | Y.XmlFragment) => {
        for (const child of parent.toArray()) {
          if (!(child instanceof Y.XmlElement)) continue;
          const isFigure = child.nodeName === 'figure';
          if (isFigure || child.nodeName === 'file') {
            const hash = str(child.getAttribute(isFigure ? 'file' : 'hash') as unknown);
            if (hash && !this.yFiles.has(hash))
              found.set(hash, {
                name: str(child.getAttribute('name') as unknown),
                extension: str(child.getAttribute('extension') as unknown),
              });
          } else visit(child);
        }
      };
      visit(fragment);
    }
    this.project.enterFiles(found);
  }

  // =====================================================================
  // What the page asks
  // =====================================================================

  /** The snippets, the newest first. */
  get list(): SnippetRecord[] {
    return [...this.snippets.values()].sort((a, b) =>
      a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1,
    );
  }

  snippet(id: string): SnippetRecord | undefined {
    return this.snippets.get(id);
  }

  /**
   * The text of a snippet or a stack, asked of the document, within the
   * change that made it too. Of an image snippet it is its picture: the page
   * shows it as an image, and what is put into it makes it a text.
   */
  fragment(id: string): Y.XmlFragment | null {
    const body = this.project.yNodes.get(id)?.get('body');
    return body instanceof Y.XmlFragment && id !== PROJECT ? body : null;
  }

  /**
   * A name for what is made without one: what names begin with (the
   * setting, where `prefix` is not given), a space, and the time, in the time
   * of this device; ` 2`, ` 3` after it where a snippet or a stack has that
   * name already.
   */
  newName(time: Date | string, prefix: string = this.prefix): string {
    const name = nameFor(time, prefix);
    if (!name) return name;
    return this.#names.free(name, (n) => this.#naming.has(n));
  }

  // =====================================================================
  // Where things stand in the tree
  // =====================================================================

  /** The elements directly under one, in their order, as the document has them now, within a change too. */
  #childrenNow(parent: string): string[] {
    const list: { id: string; order: string }[] = [];
    for (const [id, n] of this.project.yNodes)
      if (n.get('parent') === parent) list.push({ id, order: str(n.get('order'), 'a0') });
    return list
      .sort((a, b) =>
        a.order < b.order ? -1 : a.order > b.order ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
      )
      .map((x) => x.id);
  }

  #orderOf(id: string): string {
    return str(this.project.yNodes.get(id)?.get('order'), 'a0');
  }

  /** An order key at a place among siblings: before `index`, or at the end. */
  #keyAt(siblings: string[], index: number): string {
    const at = Math.max(0, Math.min(index, siblings.length));
    const lo = at > 0 ? this.#orderOf(siblings[at - 1]) : null;
    const hi = at < siblings.length ? this.#orderOf(siblings[at]) : null;
    try {
      return generateKeyBetween(lo, hi);
    } catch {
      return generateKeyBetween(lo ?? hi, null);
    }
  }

  /** The parent an element names, as the document has it now. */
  #parentNow(id: string): string | null {
    const parent = this.project.yNodes.get(id)?.get('parent');
    return typeof parent === 'string' ? parent : null;
  }

  /** Whether an element is a snippet or a stack, as the document has it now: under a box, within a change too. */
  #isThing(id: string): boolean {
    return id !== PROJECT && this.project.yNodes.has(id) && this.#boxNow(id) !== null;
  }

  /** Whether an element is a box: directly under the top. */
  #isBox(id: string): boolean {
    return id === FIRST_BOX || this.#parentNow(id) === PROJECT;
  }

  /** The box an element lies under, as the document has it now; none where it lies under none. */
  #boxNow(id: string): string | null {
    let at: string | null = id;
    for (let i = 0; at && i < 1000; i++) {
      const parent = this.#parentNow(at);
      if (parent === PROJECT) return at === id ? null : at;
      at = parent;
    }
    return null;
  }

  /** The first box, made where it is not there (as in a tree made by a version of the page with none). */
  #firstBox(): string {
    if (!this.project.yNodes.has(FIRST_BOX))
      makeNode(this.project, FIRST_BOX, {
        parent: PROJECT,
        order: generateKeyBetween(null, this.#firstOrderUnder(PROJECT)),
      });
    return FIRST_BOX;
  }

  #firstOrderUnder(parent: string): string | null {
    const first = this.#childrenNow(parent)[0];
    return first ? this.#orderOf(first) : null;
  }

  /** A box there is: the one given where it is one, else the first. */
  #boxOrFirst(box: string | undefined): string {
    return box && box !== FIRST_BOX && this.project.yNodes.has(box) && this.#isBox(box)
      ? box
      : this.#firstBox();
  }

  /** Where an element lies on the one surface of Snippets; none to take its place away. */
  #setPlace(id: string, at: Point | null) {
    const n = this.project.yNodes.get(PROJECT);
    if (!n) return;
    const was = n.get('surface');
    const places = { ...(was && typeof was === 'object' ? (was as Record<string, Point>) : {}) };
    if (at) places[id] = { x: Math.round(at.x), y: Math.round(at.y) };
    else if (id in places) delete places[id];
    else return;
    if (Object.keys(places).length) n.set('surface', places);
    else n.delete('surface');
  }

  /** Takes an element off the surface, where it lay on it. */
  #unplaceFrom(id: string) {
    this.#setPlace(id, null);
  }

  /** Moves an element under another at a place among what is under it; where it lies is the caller's. */
  #moveUnder(id: string, parent: string, order: string) {
    const n = this.project.yNodes.get(id);
    if (!n) return;
    if (n.get('parent') !== parent) n.set('parent', parent);
    n.set('order', order);
    n.delete('pos');
  }

  /** Of the elements given, those that are there, without one that lies under another of them, in the order given. */
  #wholes(ids: readonly string[]): string[] {
    const given = new Set(ids.filter((id) => this.#isThing(id)));
    return [...given].filter((id) => {
      for (let up = this.#parentNow(id); up && up !== PROJECT; up = this.#parentNow(up))
        if (given.has(up)) return false;
      return true;
    });
  }

  /** The files an element's text holds, by their hashes: what each figure shows, and each file. */
  hashesOf(id: string): Set<string> {
    return new Set(this.#textOf(id).hashes);
  }

  /** Of the snippets and stacks given, those there are, without one that lies in another of them, in the order given. */
  wholes(ids: readonly string[]): string[] {
    return this.#wholes(ids);
  }

  /** Whether `id` lies under `over`, at any depth. */
  #liesUnder(id: string, over: string): boolean {
    for (let up = this.#parentNow(id); up && up !== PROJECT; up = this.#parentNow(up))
      if (up === over) return true;
    return false;
  }

  /** Makes each change one step of undo of its own, whatever came before and follows. */
  #oneStep<T>(change: () => T): T {
    this.checkpoint();
    const done = this.transact(change);
    this.checkpoint();
    return done;
  }

  // =====================================================================
  // Snippets
  // =====================================================================

  /** Writes on a new element what every snippet is made with. */
  #facts(n: Y.Map<unknown>, made: string, options: NewShapedSnippet & { first?: string }) {
    n.set('made', made);
    const tags = [...new Set((options.tags ?? []).map(cleanTag).filter(Boolean))].sort(
      compareWords,
    );
    if (tags.length) n.set('tags', tags);
    if (typeof options.width === 'number' && Number.isFinite(options.width))
      n.set('card', { width: cardWidth(options.width) });
    if (options.seen === false) n.set('seen', false);
    const sources = sourcesIn(options.sources);
    if (sources.length) n.set('sources', sources);
    const about = aboutOf(options.about);
    if (Object.keys(about).length) n.set('about', about);
    if (typeof options.first === 'string' && options.first) n.set('first', options.first);
  }

  /**
   * Where a new snippet goes: after the one it is made from, in its stack,
   * or beside its card in its box; else the first in its box, where it is
   * put on the surface where `at` says.
   */
  #placeOfNew(options: NewSnippet & { after?: string }): {
    parent: string;
    order: string;
    at: Point | null;
  } {
    const after = options.after ? this.snippets.get(options.after) : undefined;
    if (after && this.project.yNodes.has(after.id)) {
      const parent = this.#parentNow(after.id) ?? this.#firstBox();
      const siblings = this.#childrenNow(parent);
      const order = this.#keyAt(siblings, siblings.indexOf(after.id) + 1);
      return { parent, order, at: this.beside(after.id) };
    }
    const box = this.#boxOrFirst(options.box);
    return {
      parent: box,
      order: generateKeyBetween(null, this.#firstOrderUnder(box)),
      at: pointOf(options.at),
    };
  }

  /** Makes a snippet, and gives its id: what `fill` puts in its text, its name the one given or made of the time where `named`. */
  #make(
    options: NewShapedSnippet & { first?: string },
    named: boolean,
    fill: (body: Y.XmlFragment, id: string) => void,
  ): string {
    const id = options.id || newId();
    const made = options.made ?? new Date().toISOString();
    const name =
      options.name?.trim() || (named ? this.newName(made, options.prefix ?? this.prefix) : '');
    if (name) this.#naming.add(name);
    this.transact(() => {
      const place = this.#placeOfNew(options);
      const n = makeNode(this.project, id, {
        parent: place.parent,
        order: place.order,
        title: name,
      });
      this.#facts(n, made, options);
      if (place.at) this.#setPlace(id, place.at);
      fill(n.get('body') as Y.XmlFragment, id);
    });
    return id;
  }

  /** Makes a snippet with one empty paragraph to write in, named only where a name is given; gives its id. */
  addSnippet(options: NewSnippet = {}): string {
    return this.#make(options, false, (body) => paragraphWith(body, ''));
  }

  /**
   * Makes a text snippet, with one empty paragraph to write in, and gives its
   * id; words are put in after (`addText`). Always named. Its first reading
   * is kept where one is given.
   */
  addTextSnippet(options: NewTextSnippet = {}): string {
    return this.#make(options, true, (body) => paragraphWith(body, ''));
  }

  /** Makes an image snippet: an element whose text is one figure of an image of the store, which Snippets is to hold (`holdFile`). */
  addImageSnippet(image: SnippetImage, options: NewShapedSnippet = {}): string {
    return this.#make(options, true, (body, id) =>
      writeBody(body, [
        {
          kind: 'figure',
          id: imageIdOf(id),
          file: image.hash,
          extension: image.extension,
          name: image.name,
          alt: image.alt ?? '',
          width: widthFor(image),
        },
      ]),
    );
  }

  /**
   * Makes an empty stack for what a way in collects as several things at
   * once, to be filled in the same change by `layInStack`; gives its id.
   * Named as given, else by its time; in the box given, the first where none
   * is, not placed.
   */
  addStack(
    options: { name?: string; made?: string; box?: string; prefix?: string; id?: string } = {},
  ): string {
    return this.#make({ ...options, at: null }, true, () => {});
  }

  /**
   * Lays snippets and stacks made in the same change as a stack made by
   * `addStack` under it, in the order given.
   */
  layInStack(stack: string, ids: readonly string[]) {
    if (!this.project.yNodes.has(stack) || !ids.length) return;
    const orders = generateNKeysBetween(null, null, ids.length);
    this.transact(() =>
      ids.forEach((id, i) => {
        if (id !== stack && this.project.yNodes.has(id)) this.#moveUnder(id, stack, orders[i]);
      }),
    );
  }

  /** Takes away a stack made in this change that nothing was laid in: it was made first, to be named before its parts. */
  dropEmptyStack(id: string) {
    if (!this.#childrenNow(id).length) this.transact(() => this.project.yNodes.delete(id));
  }

  /** Sets what the names of snippets made without one begin with, on every device; nothing for none. Kept, and not undone. */
  setPrefix(prefix: string) {
    const given = prefix.replace(/\s+/g, ' ').trim();
    if (given === str(this.ySettings.get('prefix'))) return;
    this.doc.transact(() => {
      if (given) this.ySettings.set('prefix', given);
      else this.ySettings.delete('prefix');
    }, RECORD);
  }

  /** Adds to what is known of snippets what was learnt of them after they were made. Kept, and not undone. */
  addKnown(ids: readonly string[], more: Omit<About, 'way'>) {
    this.doc.transact(() => {
      for (const id of ids) {
        const n = this.project.yNodes.get(id);
        if (n) n.set('about', aboutOf({ ...aboutOf(n.get('about')), ...more }));
      }
    }, RECORD);
  }

  /** Makes the text of a snippet that is still empty what a document of the editor holds. Gives whether it was filled. */
  fillFrom(id: string, doc: PMNode): boolean {
    const fragment = this.fragment(id);
    if (!fragment || !holdsNothing(fragment)) return false;
    this.transact(() => prosemirrorToYXmlFragment(doc, fragment));
    return true;
  }

  /** The text of a snippet to put something into: one that holds nothing but empty paragraphs is emptied first. */
  #into(snippet: string): Y.XmlFragment | null {
    const fragment = this.fragment(snippet);
    if (fragment && fragment.length && holdsNothing(fragment)) fragment.delete(0, fragment.length);
    return fragment;
  }

  /** Puts words at the end of a snippet: each line a paragraph of text. */
  addText(snippet: string, text: string, _passage: string | null = null) {
    this.transact(() => {
      const fragment = this.#into(snippet);
      if (!fragment) return;
      for (const line of text.split(/\r?\n/).filter((l) => l.trim())) paragraphWith(fragment, line);
    });
  }

  // =====================================================================
  // Sources
  // =====================================================================

  /** Makes a source and gives its id; the same source again is the one that is there. */
  addSource(source: NewSource): string {
    for (const s of this.sources.values()) if (sameSource(s, source)) return s.id;
    const id = newId();
    this.transact(() => this.project.ySources.set(id, plain({ ...source, id })));
    return id;
  }

  // =====================================================================
  // Files
  // =====================================================================

  /** Holds a file in Snippets, with its source (the project's, `changing/files.ts`). */
  holdFile(file: FileToHold, source: string | null) {
    this.project.holdFile(file, source);
  }

  // ---- words taken in, as notes of the old shape kept them: there are none ----

  // ---- the first reading ----

  // =====================================================================
  // Boxes
  // =====================================================================

  /** Makes a box, the last of them, and gives its id. */
  addBox(name: string): string {
    const id = newId();
    this.transact(() => {
      this.#firstBox();
      const boxes = this.#childrenNow(PROJECT);
      makeNode(this.project, id, {
        parent: PROJECT,
        order: this.#keyAt(boxes, boxes.length),
        title: cleanBoxName(name),
      });
    });
    return id;
  }

  /** Deletes a box, not the first: what lies in it goes to the first, and lies nowhere on the surface. */
  deleteBox(id: string) {
    if (id === FIRST_BOX || !this.#isBox(id)) return;
    this.transact(() => {
      const first = this.#firstBox();
      const moving = this.#childrenNow(id);
      const lo = this.#childrenNow(first).at(-1);
      const keys = moving.length
        ? generateNKeysBetween(lo ? this.#orderOf(lo) : null, null, moving.length)
        : [];
      moving.forEach((child, i) => {
        const n = this.project.yNodes.get(child)!;
        n.set('parent', first);
        n.set('order', keys[i]);
      });
      const tree = this.project.tree();
      const all = [...moving];
      for (let i = 0; i < all.length; i++) all.push(...(tree.children.get(all[i]) ?? []));
      for (const x of all) this.#unplaceFrom(x);
      if (str(this.ySettings.get('receiving')) === id) this.ySettings.delete('receiving');
      // The box alone: what was under it is under the first now, which the tree read before the change does not know.
      deleteNodes(this.project, new Set([id]));
    });
  }

  /** Makes a box the one that receives what is made outside the page of Snippets. */
  receiveIn(id: string) {
    if (!this.#isBox(id) || this.receiving === id) return;
    this.transact(() => {
      if (id === FIRST_BOX) this.ySettings.delete('receiving');
      else this.ySettings.set('receiving', id);
    });
  }

  // =====================================================================
  // Places on the surface
  // =====================================================================

  /**
   * Puts snippets and stacks where they are to lie on the surface, all in
   * one step of undo; where each is kept is unchanged.
   */
  place(moves: { id: string; at: Point }[]) {
    const changes = moves.filter(
      ({ id, at }) => this.#isThing(id) && Number.isFinite(at.x) && Number.isFinite(at.y),
    );
    if (!changes.length) return;
    this.transact(() => {
      for (const { id, at } of changes) this.#setPlace(id, at);
    });
  }

  /** Where a snippet cut from this one is put: to the right of its card, at the same height; none where it is not put itself. */
  beside(id: string): Point | null {
    const record = this.snippets.get(id);
    if (!record?.at) return null;
    return { x: record.at.x + (record.width ?? CARD_WIDTH) + CARD_GAP, y: record.at.y };
  }

  // =====================================================================
  // Tags
  // =====================================================================

  // =====================================================================
  // Links: the associations of the tree
  // =====================================================================

  /** Links two snippets or stacks; gives the id of the link, or of the one that was there. */
  addLink(from: string, to: string): string | null {
    if (!this.#isThing(from) || !this.#isThing(to)) return null;
    return this.project.addLink(from, to);
  }

  // =====================================================================
  // Join
  // =====================================================================

  // =====================================================================
  // Stacks
  // =====================================================================

  /**
   * Makes a stack of the snippets and stacks given, in the order given, and
   * gives its id; none where none of them is there. One that lies under
   * another of them goes with it. The stack is kept where the first was,
   * and lies where the first lay, which lies on the surface no more, nor do
   * the others.
   */
  stack(ids: readonly string[], options: { id?: string } = {}): string | null {
    const given = this.#wholes(ids);
    if (!given.length) return null;
    const first = given[0];
    const parent = this.#parentNow(first);
    if (!parent) return null;
    const at = pointOf(placesOf(this.project.yNodes.get(PROJECT)?.get('surface'))[first]);
    const id = options.id || newId();
    return this.#oneStep(() => {
      const n = makeNode(this.project, id, { parent, order: this.#orderOf(first) });
      n.set('made', new Date().toISOString());
      const keys = generateNKeysBetween(null, null, given.length);
      given.forEach((g, i) => {
        this.#unplaceFrom(g);
        this.#moveUnder(g, id, keys[i]);
      });
      if (at) this.#setPlace(id, at);
      return id;
    });
  }

  /**
   * Puts snippets and stacks into a stack before the one given of those in
   * it, or with none at the end, in the order given; they lie on the
   * surface no more. A stack is never put into itself or into one under it.
   */
  putInStack(ids: readonly string[], stack: string, before: string | null = null) {
    if (!this.#isThing(stack)) return;
    const moving = this.#wholes(ids).filter((id) => id !== stack && !this.#liesUnder(stack, id));
    if (!moving.length) return;
    const going = new Set(moving);
    const all = this.#childrenNow(stack);
    let to = before;
    if (to !== null && going.has(to)) {
      const at = all.indexOf(to);
      to = all.slice(at + 1).find((x) => !going.has(x)) ?? null;
    }
    const rest = all.filter((x) => !going.has(x));
    const at = to === null ? rest.length : rest.indexOf(to);
    const place = at < 0 ? rest.length : at;
    this.#oneStep(() => {
      const lo = rest[place - 1] ? this.#orderOf(rest[place - 1]) : null;
      const hi = rest[place] ? this.#orderOf(rest[place]) : null;
      let keys: string[];
      try {
        keys = generateNKeysBetween(lo, hi, moving.length);
      } catch {
        // Two of one order: all that lie in the stack are ordered anew, as they are to stand.
        const standing = [...rest.slice(0, place), ...moving, ...rest.slice(place)];
        const orders = generateNKeysBetween(null, null, standing.length);
        standing.forEach((x, i) => {
          if (!going.has(x)) this.project.yNodes.get(x)?.set('order', orders[i]);
        });
        keys = moving.map((x) => orders[standing.indexOf(x)]);
      }
      moving.forEach((id, i) => {
        this.#unplaceFrom(id);
        this.#moveUnder(id, stack, keys[i]);
      });
    });
  }

  /** Names a stack; with nothing it has no name, and the page says what a stack without one is. */
  renameStack(id: string, name: string) {
    if (!this.#isThing(id)) return;
    const given = name.replace(/\s+/g, ' ').trim();
    const title = this.project.fragment(id, 'title');
    // The record is not read yet within the change that made the stack: then it is named.
    if (!title || given === this.project.node(id)?.title) return;
    this.#oneStep(() => fillTitle(title, given));
  }
}

/** A tree of Snippets with nothing in it but its top, kept nowhere: for what is tried without a disk. */
export function treeKeptNowhere(): SnippetTree {
  const project = new Project(null);
  project.begin('Snippets');
  return new SnippetTree(project);
}
