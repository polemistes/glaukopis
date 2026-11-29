/**
 * Snippets as a tree of elements, and its reading by the page (stage 5 of
 * `docs/plans/a-general-writing-program.md`, record 0144). The document is a
 * project's, opened by the project's own code (`Project`), and belongs to no
 * project: its top is Snippets itself; a box is an element directly under
 * it, the first box (`FIRST_BOX`) first; under a box, an element with
 * elements under it is a stack, and one with none a snippet, a text snippet
 * one whose text is words and an image snippet one whose text is one
 * figure, its picture.
 *
 * What the page reads is what it read of the notebook before
 * (`notebook/model/types.ts`): a record for each snippet and each stack,
 * made from what the project reads of the element (`NodeRecord`: its name,
 * when it was collected, tags, looked at, first reading, the size of its
 * card, sources, what is known of it) and from where it stands in the tree.
 * Where a card lies on the surface of a box is the box's surface (record
 * 0143). The changes the page makes are changes of the tree: a snippet put
 * in a stack is moved under it, a stack taken apart is taken away with what
 * is under it kept in its place, a box deleted gives what it holds to the
 * first. A stack whose last element is taken out has nothing under it, and
 * is a snippet from then on, its text empty.
 *
 * Beside the elements the document keeps, at its top, what Snippets keeps of
 * its own: `files`, by hash, the files its snippets hold, what they are
 * called, where they came from and what was read in them; `settings`, what
 * is the same on every device (what names begin with, `prefix`, and the box
 * that receives, `receiving`); `starts`, the starting texts; and `toFiles`,
 * the files of old notes waiting to be put in Files. Sources are the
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
import type { NotebookSummary } from '$lib/api/notebook';
import { widthFor } from '$lib/editor/commands';
import { writeBody } from '$lib/project/model/blocks';
import { markUnlisted } from '$lib/project/elsewhere';
import { deleteNodes, makeNode } from '$lib/project/model/changing/elements';
import { nowIso, str } from '$lib/project/model/origins';
import { Project } from '$lib/project/model/project.svelte';
import { aboutOf, sameSource, sourcesIn } from '$lib/project/model/sources';
import { blocksText, fillTitle } from '$lib/project/model/text';
import { PROJECT, type LinkRecord } from '$lib/project/model/types';
import { newId } from '$lib/util/id';
import { USUAL_HEIGHT } from '../surface/geometry';
import { cleanBoxName, FIRST_BOX } from '../model/boxes';
import { nameFor, Names } from '../model/names';
import type {
  NewShapedSnippet,
  NewSnippet,
  NewTextSnippet,
  Notebook,
} from '../model/notebook.svelte';
import { intoElements } from '../model/to-elements';
import { beginsOf, holdsNothing, holdsOf, piecesOf, pictureOf, wordsOf } from '../model/pieces';
import { CARD_GAP, CARD_WIDTH, cardHeight, cardWidth, pointOf } from '../model/places';
import { LONG_STACK, STACK_HEAD } from '../model/stacks';
import { startChanges, startsOf } from '../model/starts';
import { cleanTag, compareWords } from '../model/tags';
import type {
  About,
  BoxRecord,
  HeldFile,
  NewSource,
  Passage,
  Piece,
  Point,
  SnippetImage,
  SnippetKind,
  SnippetRecord,
  Source,
  SourceChange,
  StackRecord,
  StartRecord,
  TagCount,
  ToFile,
  Went,
} from '../model/types';

/**
 * Origin of what Snippets records of itself, which is saved and not undone:
 * that a snippet was looked at, what was read in an image, a file a snippet
 * was found to hold.
 */
const RECORD = 'record';

/** What a file a snippet holds is kept as. */
type StoredFile = Omit<HeldFile, 'hash'>;

/**
 * What holds snippets: the tree (the notebook a phone held went with stage 6
 * of the plan, when the app that collects took its place).
 */
export type Snippets = SnippetTree;

/** What the tree tells of itself as it is changed: that its snippets hold files the store is to keep. */
export interface TreeTold {
  hold?(hashes: string[]): void;
}

/** A record as it is kept: without what is not said. */
function plain<T extends object>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T;
}

/** A paragraph of text, as the editor writes one, with words. */
function paragraphWith(fragment: Y.XmlFragment, words: string) {
  const el = new Y.XmlElement('paragraph');
  el.setAttribute('kind', 'text');
  el.setAttribute('indent', 0 as unknown as string);
  const text = new Y.XmlText();
  el.insert(0, [text]);
  fragment.insert(fragment.length, [el]);
  if (words) text.insert(0, words);
}

/** Whether a part of a text is a paragraph with nothing in it. */
function isEmptyParagraph(part: Y.XmlElement | Y.XmlText): boolean {
  if (!(part instanceof Y.XmlElement) || part.nodeName !== 'paragraph') return false;
  return part.toArray().every((c) => c instanceof Y.XmlText && !c.toString().trim());
}

/** The picture a text is, where it is one figure and nothing else but empty paragraphs. */
function imageIn(fragment: Y.XmlFragment | null): { image: SnippetImage; at: Y.XmlElement } | null {
  if (!fragment) return null;
  let found: Y.XmlElement | null = null;
  for (const part of fragment.toArray() as (Y.XmlElement | Y.XmlText)[]) {
    if (isEmptyParagraph(part)) continue;
    if (found || !(part instanceof Y.XmlElement) || part.nodeName !== 'figure') return null;
    found = part;
  }
  if (!found) return null;
  const hash = str(found.getAttribute('file') as unknown);
  if (!hash) return null;
  const image: SnippetImage = {
    hash,
    extension: str(found.getAttribute('extension') as unknown),
    name: str(found.getAttribute('name') as unknown),
  };
  const alt = str(found.getAttribute('alt') as unknown);
  if (alt) image.alt = alt;
  return { image, at: found };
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

type StartChanges = typeof startChanges;

/** The starting texts of new snippets, kept as the notebook kept them: their changes, taken in below. */
export interface SnippetTree extends StartChanges {}

export class SnippetTree {
  /** The document, a project's. */
  readonly project: Project;
  readonly yFiles: Y.Map<StoredFile>;
  /** What is the same on every device: what names begin with (`prefix`), the box that receives (`receiving`). */
  readonly ySettings: Y.Map<unknown>;
  readonly yStarts: Y.Map<Y.Map<unknown>>;
  /** The files of notes of the old shape that are neither text nor image, by hash, waiting to be put in Files. */
  readonly yToFiles: Y.Map<unknown>;

  // ---- what the page reads ----
  readonly snippets = new SvelteMap<string, SnippetRecord>();
  /** The stacks: the elements under a box that have elements under them, by their ids. */
  readonly stacks = new SvelteMap<string, StackRecord>();
  readonly files = new SvelteMap<string, HeldFile>();
  /** Words taken in kept apart from the text, as notes of the old shape had them: none here. */
  readonly passages = new SvelteMap<string, Passage>();
  /** The boxes: the first, then the rest in their order. */
  boxes = $state.raw<BoxRecord[]>([{ id: FIRST_BOX, name: '', order: '' }]);
  /** The box that receives what is made outside the page of Snippets. */
  receiving = $state<string>(FIRST_BOX);
  /** The starting texts of new snippets, in their order. */
  starts = $state.raw<StartRecord[]>([]);
  /** What the names of snippets made without one begin with; empty where nothing is set. */
  prefix = $state('');
  /** The files of notes of the old shape waiting for a computer to put them in Files, by name. */
  toFiles = $state.raw<ToFile[]>([]);
  /** Every tag any snippet has, with how many snippets have it, sorted as words are. */
  tags = $state.raw<TagCount[]>([]);

  readonly #told: TreeTold;
  /** What was read of each element's text, until it changes. */
  #texts = new Map<string, TextReading>();
  /** The names of the snippets and stacks as they were read, for the numbering of a new one. */
  #names = new Names();
  /** Names given to what is being made that have not been read yet: made in one change with others. */
  #naming = new Set<string>();

  constructor(project: Project, told: TreeTold = {}) {
    this.project = project;
    this.#told = told;
    // No project of the list: what goes out of it says no project, and what comes into it remembers its project.
    markUnlisted(project);
    const doc = project.doc;
    this.yFiles = doc.getMap('files');
    this.ySettings = doc.getMap('settings');
    this.yStarts = doc.getMap('starts');
    this.yToFiles = doc.getMap('toFiles');
    // What Snippets keeps of its own is undone with the elements: a source made, a file held, a starting text, the box that receives.
    project.undoManager.addToScope([project.ySources, this.yFiles, this.yStarts, this.ySettings]);

    project.yNodes.observeDeep((events, transaction) => this.#nodesChanged(events, transaction));
    this.yFiles.observe((event) => {
      for (const hash of event.keysChanged) this.#readFile(hash);
      this.#filesChanged(event.keysChanged);
    });
    this.ySettings.observe(() => this.#readSettings());
    this.yStarts.observeDeep(() => (this.starts = startsOf(this.yStarts)));
    this.yToFiles.observe(() => this.#readToFiles());
    this.#readAll();
  }

  // =====================================================================
  // The document, through the project
  // =====================================================================

  get doc(): Y.Doc {
    return this.project.doc;
  }

  get undoManager(): Y.UndoManager {
    return this.project.undoManager;
  }

  get awareness() {
    return this.project.awareness;
  }

  get revision(): number {
    return this.project.revision;
  }

  get canUndo(): boolean {
    return this.project.canUndo;
  }

  get canRedo(): boolean {
    return this.project.canRedo;
  }

  get sources(): ReadonlyMap<string, Source> {
    return this.project.sources;
  }

  /** The links between snippets and stacks, as associations of the tree. */
  get links(): LinkRecord[] {
    return this.project.links;
  }

  get closed(): boolean {
    return this.project.closed;
  }

  get status() {
    return this.project.status;
  }

  get saveError(): string | null {
    return this.project.saveError;
  }

  flush(): Promise<void> {
    return this.project.flush();
  }

  snapshot(always = false): Promise<void> {
    return this.project.snapshot(always);
  }

  applyFromWindow(update: Uint8Array) {
    this.project.applyFromWindow(update);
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

  /** What is told of Snippets when it is saved: how many snippets, and the files they hold now. */
  summary(): NotebookSummary {
    const files = new Set<string>();
    for (const id of this.snippets.keys()) for (const h of this.#textOf(id).hashes) files.add(h);
    for (const hash of this.yToFiles.keys()) if (hash) files.add(hash);
    // A copy made to be shown is held with what it was made from.
    for (const hash of [...files]) {
      const from = this.files.get(hash)?.madeFrom;
      if (from) files.add(from);
    }
    return { notes: this.snippets.size, files: [...files].sort() };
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
    /** The boxes where cards lie otherwise on the surface. */
    const surfaces = new Set<string>();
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
        if (keys.has('surface')) surfaces.add(where.id);
      } else if (where.part === 'body') texts.add(where.id);
    }
    for (const id of texts) this.#texts.delete(id);
    if (structure) this.#readRecords();
    else {
      const tree = this.project.tree();
      for (const box of surfaces) for (const id of tree.children.get(box) ?? []) touched.add(id);
      this.#readRecords(touched);
    }
    // A file the text of a snippet holds that Snippets does not know of is known from now on.
    if (transaction.local && texts.size) this.#enterFiles(texts);
  }

  #readAll() {
    this.files.clear();
    for (const hash of this.yFiles.keys()) this.#readFile(hash);
    this.#readSettings();
    this.#readToFiles();
    this.starts = startsOf(this.yStarts);
    this.#texts.clear();
    this.#readRecords();
  }

  #readSettings() {
    this.prefix = str(this.ySettings.get('prefix'));
    this.#readBoxes();
  }

  #readToFiles() {
    const list: ToFile[] = [];
    for (const [hash, value] of this.yToFiles) {
      if (!hash || !value || typeof value !== 'object') continue;
      const v = value as Record<string, unknown>;
      const source = str(v.source);
      list.push({ hash, name: str(v.name), extension: str(v.extension), source: source || null });
    }
    this.toFiles = list.sort(
      (a, b) => a.name.localeCompare(b.name) || (a.hash < b.hash ? -1 : a.hash > b.hash ? 1 : 0),
    );
  }

  #readFile(hash: string) {
    const f = this.yFiles.get(hash);
    if (!f || typeof f !== 'object') this.files.delete(hash);
    else
      this.files.set(hash, {
        hash,
        name: str(f.name),
        extension: str(f.extension),
        source: typeof f.source === 'string' && f.source ? f.source : null,
        taken: str(f.taken),
        ...(typeof f.madeFrom === 'string' && f.madeFrom ? { madeFrom: f.madeFrom } : {}),
        ...(typeof f.text === 'string' ? { text: f.text } : {}),
      });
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
    const picture = imageIn(fragment);
    const pieces = piecesOf(fragment);
    const hashes = new Set<string>();
    if (fragment) hashesIn(fragment, hashes);
    const read: TextReading = {
      kind: picture ? 'image' : 'text',
      image: picture?.image ?? null,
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
    let tagsChanged = false;
    for (const id of ids) {
      const at = under.get(id);
      const n = p.node(id);
      const children = tree.children.get(id) ?? [];
      const beforeSnippet = this.snippets.get(id);
      if (!at || !n) {
        if (beforeSnippet) {
          this.#names.change(beforeSnippet.name, null);
          tagsChanged ||= beforeSnippet.tags.length > 0;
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
      const place = at.in === null ? (p.node(at.box)?.surface[id] ?? null) : null;
      if (children.length) {
        if (beforeSnippet) {
          this.#names.change(beforeSnippet.name, null);
          tagsChanged ||= beforeSnippet.tags.length > 0;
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
        tagsChanged ||= !beforeSnippet || !sameList(beforeSnippet.tags, record.tags);
        this.snippets.set(id, record);
      }
    }
    if (tagsChanged || !only) this.#countTags();
  }

  #countTags() {
    const counts = new Map<string, number>();
    for (const s of this.snippets.values())
      for (const tag of s.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    const list = [...counts]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => compareWords(a.tag, b.tag));
    if (
      list.length !== this.tags.length ||
      list.some((t, i) => t.tag !== this.tags[i].tag || t.count !== this.tags[i].count)
    )
      this.tags = list;
  }

  /**
   * The files snippets hold that Snippets does not know of, as an image of
   * the library dropped into a snippet: entered with no source, and told, so
   * that the store keeps them.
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
    if (!found.size) return;
    const taken = nowIso();
    this.doc.transact(() => {
      for (const [hash, f] of found)
        this.yFiles.set(hash, plain({ name: f.name, extension: f.extension, source: null, taken }));
    }, RECORD);
    this.#told.hold?.([...found.keys()]);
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

  /**
   * The snippets whose words hold every word of what is asked, the newest
   * first; all of them where nothing is. Within a box where one is given,
   * and having every tag given.
   */
  find(query: string, within: { box?: string | null; tags?: string[] } = {}): SnippetRecord[] {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const { box = null, tags = [] } = within;
    return this.list.filter(
      (n) =>
        (box === null || n.box === box) &&
        tags.every((t) => n.tags.includes(t)) &&
        words.every((w) => n.words.includes(w)),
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

  /** The snippet whose text a part of the document is; none where it is no snippet's text. */
  snippetOfText(fragment: Y.XmlFragment): string | null {
    const id = this.project.ownerOf(fragment);
    return id && this.snippets.has(id) ? id : null;
  }

  /** Every snippet is of the shape of snippets: it says its own sources. */
  isShaped(id: string): boolean {
    return this.snippets.has(id);
  }

  /** The snippets of a box, the newest first: those that lie in a stack too, which say which (`in`). */
  snippetsIn(box: string): SnippetRecord[] {
    return this.list.filter((n) => n.box === box);
  }

  /** The stacks that lie loose in a box, the newest first. */
  stacksIn(box: string): StackRecord[] {
    return [...this.stacks.values()]
      .filter((s) => s.box === box && s.in === null)
      .sort((a, b) => (a.made === b.made ? (a.id < b.id ? 1 : -1) : a.made < b.made ? 1 : -1));
  }

  /** The links of a snippet or a stack, either way. */
  linksAt(id: string): LinkRecord[] {
    return this.links.filter((l) => l.from === id || l.to === id);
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

  /** Where an element lies on the surface of its box; none where it does not lie loose there, or is not placed. */
  #setPlace(box: string, id: string, at: Point | null) {
    const n = this.project.yNodes.get(box);
    if (!n) return;
    const was = n.get('surface');
    const places = { ...(was && typeof was === 'object' ? (was as Record<string, Point>) : {}) };
    if (at) places[id] = { x: Math.round(at.x), y: Math.round(at.y) };
    else if (id in places) delete places[id];
    else return;
    if (Object.keys(places).length) n.set('surface', places);
    else n.delete('surface');
  }

  /** Takes an element off the surface of the box it lay loose in, where it was on it. */
  #unplaceFrom(id: string) {
    const parent = this.#parentNow(id);
    if (parent && this.#isBox(parent)) this.#setPlace(parent, id, null);
  }

  /** Moves an element under another at a place among what is under it, off the surface it lay on. */
  #moveUnder(id: string, parent: string, order: string) {
    const n = this.project.yNodes.get(id);
    if (!n) return;
    this.#unplaceFrom(id);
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

  /** The box what is carried in from a project goes to: the one given, where it is a box, else the box that receives. */
  boxFor(box: string | null): string {
    return box && this.project.yNodes.has(box) && this.#isBox(box)
      ? box
      : this.#boxOrFirst(this.receiving);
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
      return { parent, order, at: after.in === null ? this.beside(after.id) : null };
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
      if (place.at) this.#setPlace(place.parent, id, place.at);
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
    // The figure has the snippet's id, as a snippet made of the notebook's has.
    return this.#make(options, true, (body, id) =>
      writeBody(body, [
        {
          kind: 'figure',
          id,
          file: image.hash,
          extension: image.extension,
          name: image.name,
          caption: [],
          alt: image.alt ?? '',
          width: widthFor(image),
          numbered: null,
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

  /** A file of an old note has been put in Files: it waits no more. Kept, and not undone. */
  toFilesDone(hash: string) {
    if (!this.yToFiles.has(hash)) return;
    this.doc.transact(() => this.yToFiles.delete(hash), RECORD);
  }

  /** Deletes snippets, with their links. */
  deleteSnippets(ids: string[]) {
    const there = ids.filter((id) => this.project.yNodes.has(id));
    if (!there.length) return;
    this.transact(() => {
      for (const id of there) this.#unplaceFrom(id);
      this.project.remove(there);
    });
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

  /**
   * Takes away a text snippet that was made to be written in and was left
   * with nothing written: no words, no tag, no source, no link, and its name
   * the one it was made with. Kept, and not undone. Gives whether it was.
   */
  dropUnwritten(id: string, madeAs: string): boolean {
    const read = this.snippets.get(id);
    const body = this.project.fragment(id, 'body');
    if (!read || read.kind !== 'text' || !body || !holdsNothing(body)) return false;
    if (read.name !== madeAs || read.tags.length || read.sources.length) return false;
    if (this.linksAt(id).length) return false;
    this.doc.transact(() => {
      this.#unplaceFrom(id);
      this.project.yNodes.delete(id);
    }, RECORD);
    return true;
  }

  /** Makes the text of a snippet that is still empty what a document of the editor holds. Gives whether it was filled. */
  fillFrom(id: string, doc: PMNode): boolean {
    const fragment = this.fragment(id);
    if (!fragment || !holdsNothing(fragment)) return false;
    this.transact(() => prosemirrorToYXmlFragment(doc, fragment));
    return true;
  }

  /** Names a snippet; with nothing, it has no name, and is shown by how it begins. */
  setName(id: string, name: string) {
    this.project.setTitle(id, name);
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

  /** Puts a figure of a picture at the end of a snippet, as the editor makes one. */
  addFigure(
    snippet: string,
    file: { hash: string; name: string; extension: string; width?: number | null; alt?: string },
  ) {
    this.transact(() => {
      const fragment = this.#into(snippet);
      if (!fragment) return;
      const el = new Y.XmlElement('figure');
      const attrs: Record<string, unknown> = {
        id: newId(),
        file: file.hash,
        extension: file.extension,
        name: file.name,
        alt: file.alt ?? '',
        width: widthFor(file),
        numbered: null,
        align: '',
        flow: '',
      };
      for (const [key, value] of Object.entries(attrs))
        if (value !== null) el.setAttribute(key, value as unknown as string);
      fragment.insert(fragment.length, [el]);
    });
  }

  /** Puts a file that is no picture at the end of a snippet. */
  addFile(snippet: string, file: { hash: string; name: string; extension: string }) {
    this.transact(() => {
      const fragment = this.#into(snippet);
      if (!fragment) return;
      const el = new Y.XmlElement('file');
      el.setAttribute('hash', file.hash);
      el.setAttribute('name', file.name);
      el.setAttribute('extension', file.extension);
      fragment.insert(fragment.length, [el]);
    });
  }

  /** A snippet has been looked at: kept, and not undone. */
  lookedAt(id: string) {
    const n = this.project.yNodes.get(id);
    if (n?.get('seen') !== false) return;
    this.doc.transact(() => n.delete('seen'), RECORD);
  }

  /** What became of a snippet is no longer kept: a copy says where it came from (proposal 9 of the plan). */
  went(_id: string, _went: Omit<Went, 'when'>) {}

  wentAll(_list: readonly (readonly [string, Omit<Went, 'when'>])[]) {}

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

  /** Changes a source: what is given is set, what is given as undefined goes. Its sort stays. */
  changeSource(id: string, change: SourceChange) {
    const before = this.project.ySources.get(id);
    if (!before || typeof before !== 'object') return;
    const next: Record<string, unknown> = { ...(before as object) };
    for (const [key, value] of Object.entries(change)) {
      if (key === 'id' || key === 'sort') continue;
      if (value === undefined || value === null || value === '') delete next[key];
      else next[key] = value;
    }
    this.transact(() => this.project.ySources.set(id, next));
  }

  /** The source has been made a reference of the library. */
  madeReference(id: string, reference: string) {
    this.changeSource(id, { reference });
  }

  /** Removes a source that nothing uses; gives whether it was removed. */
  removeSource(id: string): boolean {
    const uses = this.usesOf(id);
    if (uses.files.length || uses.snippets.length) return false;
    if (!this.project.ySources.has(id)) return false;
    this.transact(() => this.project.ySources.delete(id));
    return true;
  }

  /** What has a source: the files that came from it, and the snippets that keep it. */
  usesOf(source: string): { passages: string[]; files: string[]; snippets: string[] } {
    return {
      passages: [],
      files: [...this.files.values()].filter((f) => f.source === source).map((f) => f.hash),
      snippets: [...this.project.nodes.values()]
        .filter((n) => n.sources.includes(source))
        .map((n) => n.id),
    };
  }

  /** The snippets that keep a source, the newest first. */
  snippetsOf(source: string): string[] {
    return this.list.filter((n) => n.sources.includes(source)).map((n) => n.id);
  }

  /** The snippets whose source is, or has been made, a reference of the library, the newest first. */
  snippetsFrom(reference: string): string[] {
    const sources = new Set(
      [...this.sources.values()].filter((s) => s.reference === reference).map((s) => s.id),
    );
    if (!sources.size) return [];
    return this.list
      .filter((n) => n.sources.some((s) => s !== null && sources.has(s)))
      .map((n) => n.id);
  }

  /** Makes the sources of a snippet those given, in their order, each once; none for none. */
  setSources(id: string, sources: readonly string[]) {
    const n = this.project.yNodes.get(id);
    if (!n) return;
    const given = sourcesIn([...sources]);
    const now = sourcesIn(n.get('sources'));
    if (sameList(given, now)) return;
    this.transact(() => {
      if (given.length) n.set('sources', given);
      else n.delete('sources');
    });
  }

  // =====================================================================
  // Files
  // =====================================================================

  /** Words taken in kept apart from the text, as notes of the old shape had them: none are made here. */
  addPassage(_source: string | null, _text: string): string {
    return '';
  }

  setPassageSource(_passage: string, _source: string | null) {}

  /** Holds a file in Snippets, with its source. A file held already keeps when it was taken, and its source where none is given. */
  holdFile(
    file: {
      hash: string;
      name: string;
      extension: string;
      madeFrom?: string | null;
      text?: string;
    },
    source: string | null,
  ) {
    const before = this.yFiles.get(file.hash);
    this.transact(() =>
      this.yFiles.set(
        file.hash,
        plain({
          name: file.name,
          extension: file.extension,
          source: source ?? before?.source ?? null,
          taken: before?.taken || nowIso(),
          madeFrom: file.madeFrom ?? before?.madeFrom ?? undefined,
          text: file.text ?? before?.text,
        }),
      ),
    );
  }

  /**
   * Shows in an image snippet another image of the store, made from the one
   * it shows, which Snippets then holds with the source and, unless it is
   * the one edited (`words: false`), the words read of the one it was made
   * from: one step of undo. Nothing for a snippet that is no image.
   */
  setImage(id: string, image: SnippetImage, { words = true }: { words?: boolean } = {}) {
    const picture = imageIn(this.project.fragment(id, 'body'));
    const was = picture?.image;
    if (!picture || !was || !image.hash || was.hash === image.hash) return;
    const from = this.yFiles.get(was.hash);
    this.transact(() => {
      this.holdFile({ ...image, madeFrom: was.hash }, from?.source ?? null);
      const held = this.yFiles.get(image.hash);
      if (words && held && held.text === undefined && from?.text !== undefined)
        this.yFiles.set(image.hash, plain({ ...held, text: from.text }));
      picture.at.setAttribute('file', image.hash);
      picture.at.setAttribute('extension', image.extension);
      picture.at.setAttribute('name', image.name);
    });
  }

  setFileSource(hash: string, source: string | null) {
    const f = this.yFiles.get(hash);
    if (!f || (f.source ?? null) === source) return;
    this.transact(() => this.yFiles.set(hash, plain({ ...f, source })));
  }

  /** Keeps what was read in an image a snippet holds, in the place of what was read before: kept, and not undone. */
  setFileText(hash: string, text: string) {
    const f = this.yFiles.get(hash);
    if (!f || typeof f !== 'object' || f.text === text) return;
    this.doc.transact(() => this.yFiles.set(hash, { ...f, text }), RECORD);
  }

  // ---- words taken in, as notes of the old shape kept them: there are none ----

  ownWords(_snippet: string, _passage: string) {}

  readsNow(_snippet: string, _passage: string): string {
    return '';
  }

  changedSince(_snippet: string, _passage: string): boolean {
    return false;
  }

  bringBack(_snippet: string, _passage: string): boolean {
    return false;
  }

  // ---- the first reading ----

  /** How the text of a snippet reads now, as a first reading is kept: its words plain, paragraphs by a line break. */
  readsNowPlain(id: string): string {
    const snippet = this.snippets.get(id);
    if (!snippet) return '';
    return snippet.pieces
      .flatMap((p) => (p.kind === 'file' ? [] : p.blocks.map((b) => blocksText([b]))))
      .filter((line) => line.trim())
      .join('\n');
  }

  /** Whether a text snippet reads otherwise now than when it was collected, whitespace at the ends apart. */
  changedFromFirst(id: string): boolean {
    const first = this.snippets.get(id)?.first;
    if (first === null || first === undefined) return false;
    return this.readsNowPlain(id).trim() !== first.trim();
  }

  /** Bring back: the text of a snippet made the paragraphs of its first reading again. One step of undo. */
  bringBackFirst(id: string): boolean {
    const first = this.snippets.get(id)?.first;
    const fragment = this.fragment(id);
    if (first === null || first === undefined || !fragment) return false;
    this.#oneStep(() => {
      fragment.delete(0, fragment.length);
      const lines = first.split(/\r?\n/).filter((line) => line.trim());
      for (const line of lines.length ? lines : ['']) paragraphWith(fragment, line);
    });
    return true;
  }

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

  /** Names a box. The first given nothing has no name again; another given nothing keeps the name it has. */
  renameBox(id: string, name: string) {
    const given = cleanBoxName(name);
    if (!this.#isBox(id) || (!given && id !== FIRST_BOX)) return;
    this.transact(() => {
      this.#firstBox();
      this.project.setTitle(id, given);
    });
  }

  /** Moves a box before another, or with none to the end. The first stays first. */
  moveBox(id: string, before: string | null) {
    if (id === FIRST_BOX || !this.#isBox(id) || before === id) return;
    const rest = this.#childrenNow(PROJECT).filter((x) => x !== id && x !== FIRST_BOX);
    const at = before === null ? rest.length : before === FIRST_BOX ? 0 : rest.indexOf(before);
    if (at < 0) return;
    this.transact(() => {
      const first = this.#firstBox();
      const all = [first, ...rest];
      this.project.yNodes.get(id)!.set('order', this.#keyAt(all, at + 1));
    });
  }

  /** Deletes a box, not the first: what lies in it goes to the first, and is not put anywhere there. */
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
  // Places on the surface of a box
  // =====================================================================

  /**
   * Puts cards (snippets and stacks) where they are to lie, all in one step
   * of undo. One that lies in a stack is out of it from then: it lies loose
   * in its box, where it is put.
   */
  place(moves: { id: string; at: Point }[]) {
    const changes = moves.filter(
      ({ id, at }) => this.#isThing(id) && Number.isFinite(at.x) && Number.isFinite(at.y),
    );
    if (!changes.length) return;
    this.transact(() => {
      for (const { id, at } of changes) {
        const box = this.#boxNow(id);
        if (!box) continue;
        if (this.#parentNow(id) !== box)
          this.#moveUnder(id, box, generateKeyBetween(null, this.#firstOrderUnder(box)));
        this.#setPlace(box, id, at);
      }
    });
  }

  /** Takes cards off the surface: they stand in the strip again. */
  unplace(ids: string[]) {
    this.transact(() => {
      for (const id of ids) this.#unplaceFrom(id);
    });
  }

  /** Makes a card as wide as given, kept between the narrowest and the widest; with none, the usual. */
  setWidth(id: string, width: number | null) {
    this.#setCard(id, 'width', width === null || !Number.isFinite(width) ? null : cardWidth(width));
  }

  /** Makes a card at most as high as given, kept between the lowest and the highest; with none, as high as what it holds. */
  setHeight(id: string, height: number | null) {
    if (!this.#isThing(id)) return;
    this.#setCard(
      id,
      'height',
      height === null || !Number.isFinite(height) ? null : cardHeight(height),
    );
  }

  #setCard(id: string, which: 'width' | 'height', to: number | null) {
    const n = this.project.yNodes.get(id);
    const now = this.project.node(id)?.card;
    if (!n || !now || now[which] === to) return;
    const next = { ...now, [which]: to };
    const kept = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== null));
    this.transact(() => {
      if (Object.keys(kept).length) n.set('card', kept);
      else n.delete('card');
    });
  }

  /** Where a snippet cut from this one is put: to the right of its card, at the same height; none where it is not put itself. */
  beside(id: string): Point | null {
    const record = this.snippets.get(id);
    if (!record?.at) return null;
    return { x: record.at.x + (record.width ?? CARD_WIDTH) + CARD_GAP, y: record.at.y };
  }

  /** How high a card is reckoned to stand on the surface where it is not measured. */
  #reckonedHeight(id: string): number {
    const stack = this.stacks.get(id);
    if (!stack) return this.snippets.get(id)?.height ?? USUAL_HEIGHT;
    if (stack.folded || stack.count > LONG_STACK) return STACK_HEAD;
    let height = STACK_HEAD;
    for (const s of [...stack.snippets, ...stack.stacks])
      height += CARD_GAP + this.#reckonedHeight(s);
    return height;
  }

  /** Where things lie that are put on the ground from a point, one under another in their order. */
  #laidUnder(at: Point, ids: readonly string[]): Point[] {
    const x = Math.round(at.x);
    let y = Math.round(at.y);
    return ids.map((id) => {
      const place = { x, y };
      y += Math.round(this.#reckonedHeight(id) + CARD_GAP);
      return place;
    });
  }

  // =====================================================================
  // Tags
  // =====================================================================

  #setTags(id: string, tags: string[]) {
    const n = this.project.yNodes.get(id);
    if (!n) return;
    const sorted = [...new Set(tags)].sort(compareWords);
    if (sorted.length) n.set('tags', sorted);
    else n.delete('tags');
  }

  /** Gives snippets a tag; nothing where the tag is none. */
  addTag(ids: string[], tag: string) {
    const clean = cleanTag(tag);
    if (!clean) return;
    const changing = ids.filter((id) => {
      const n = this.project.node(id);
      return n && !n.tags.includes(clean);
    });
    if (!changing.length) return;
    this.transact(() => {
      for (const id of changing) this.#setTags(id, [...this.project.node(id)!.tags, clean]);
    });
  }

  /** Takes a tag away from snippets. */
  removeTag(ids: string[], tag: string) {
    const changing = ids.filter((id) => this.project.node(id)?.tags.includes(tag));
    if (!changing.length) return;
    this.transact(() => {
      for (const id of changing)
        this.#setTags(
          id,
          this.project.node(id)!.tags.filter((t) => t !== tag),
        );
    });
  }

  /** Renames a tag on every snippet that has it; where a snippet has the new name already, the two are one. */
  renameTag(from: string, to: string) {
    const clean = cleanTag(to);
    if (!clean || clean === from) return;
    const changing = [...this.project.nodes.values()].filter((n) => n.tags.includes(from));
    if (!changing.length) return;
    this.transact(() => {
      for (const n of changing) this.#setTags(n.id, [...n.tags.filter((t) => t !== from), clean]);
    });
  }

  /** Takes a tag away from every snippet. */
  deleteTag(tag: string) {
    this.removeTag([...this.project.nodes.keys()], tag);
  }

  // =====================================================================
  // Links: the associations of the tree
  // =====================================================================

  /** Links two snippets or stacks; gives the id of the link, or of the one that was there. */
  addLink(from: string, to: string): string | null {
    if (!this.#isThing(from) || !this.#isThing(to)) return null;
    return this.project.addLink(from, to);
  }

  removeLink(id: string) {
    this.project.removeLink(id);
  }

  setLinkLabel(id: string, label: string) {
    this.project.setLinkLabel(id, label);
  }

  setLinkArrow(id: string, arrow: Parameters<Project['setLinkArrow']>[1]) {
    this.project.setLinkArrow(id, arrow);
  }

  setLinkColour(id: string, colour: string | null) {
    this.project.setLinkColour(id, colour);
  }

  // =====================================================================
  // Join
  // =====================================================================

  /**
   * Joins text snippets into the first of them, in the order given: the
   * texts of the others after its own; the tags of all; every link of the
   * others its own from then; the sources of all, in order. It keeps its
   * place, and its name, or takes the first name among the others where it
   * has none; it has no first reading any more. The others are gone. One
   * step of undo. Gives the id of the snippet that stands.
   */
  join(ids: string[]): string | null {
    const snippets = [...new Set(ids)].filter((id) => this.snippets.get(id)?.kind === 'text');
    if (snippets.length < 2) return null;
    const [first, ...others] = snippets;
    const p = this.project;
    const keep = p.yNodes.get(first)!;
    this.#oneStep(() => {
      const into = p.fragment(first, 'body')!;
      const parts = others.flatMap((id) => {
        const text = p.fragment(id, 'body');
        if (!text || holdsNothing(text)) return [];
        return text.toArray().map((c) => (c as Y.XmlElement | Y.XmlText).clone());
      });
      if (parts.length) {
        if (holdsNothing(into)) into.delete(0, into.length);
        into.insert(into.length, parts);
      }
      const tags = snippets.flatMap((id) => p.node(id)?.tags ?? []);
      if (tags.length) this.#setTags(first, tags);

      // The links: those of the first, then those of each of the others.
      const joined = new Set(snippets);
      const pairs = new Set<string>();
      const done = new Set<string>();
      const links = [...p.yLinks].sort(([a], [b]) => (a < b ? -1 : 1));
      for (const id of snippets)
        for (const [linkId, l] of links) {
          if (done.has(linkId) || !(l instanceof Y.Map)) continue;
          const from = str(l.get('from'));
          const to = str(l.get('to'));
          if (from !== id && to !== id) continue;
          done.add(linkId);
          const ends = [joined.has(from) ? first : from, joined.has(to) ? first : to];
          const pair = [...ends].sort().join('\n');
          if (ends[0] === ends[1] || pairs.has(pair)) {
            p.yLinks.delete(linkId);
            continue;
          }
          pairs.add(pair);
          if (ends[0] !== from) l.set('from', ends[0]);
          if (ends[1] !== to) l.set('to', ends[1]);
        }

      const sources: string[] = [];
      for (const id of snippets)
        for (const source of this.snippets.get(id)?.sources ?? [])
          if (source && !sources.includes(source)) sources.push(source);
      if (sources.length) keep.set('sources', sources);
      keep.delete('first');

      if (!p.node(first)?.title) {
        const name = others.map((id) => p.node(id)?.title ?? '').find(Boolean);
        if (name) p.setTitle(first, name);
      }
      for (const id of others) this.#unplaceFrom(id);
      p.remove(others);
    });
    return first;
  }

  // =====================================================================
  // Stacks
  // =====================================================================

  /**
   * Makes a stack of the snippets and stacks given, in the order given, and
   * gives its id; none where none of them is there. One that lies under
   * another of them goes with it. The stack lies where the first lay: on
   * the surface at its place, or in the stack the first lay in at its
   * place there, or not placed.
   */
  stack(ids: readonly string[], options: { id?: string } = {}): string | null {
    const given = this.#wholes(ids);
    if (!given.length) return null;
    const first = given[0];
    const parent = this.#parentNow(first);
    if (!parent) return null;
    const surface = this.project.yNodes.get(parent)?.get('surface') as
      Record<string, Point> | undefined;
    const at = this.#isBox(parent) ? pointOf(surface?.[first]) : null;
    const id = options.id || newId();
    return this.#oneStep(() => {
      const n = makeNode(this.project, id, { parent, order: this.#orderOf(first) });
      n.set('made', new Date().toISOString());
      const keys = generateNKeysBetween(null, null, given.length);
      given.forEach((g, i) => this.#moveUnder(g, id, keys[i]));
      if (at && this.#isBox(parent)) this.#setPlace(parent, id, at);
      return id;
    });
  }

  /**
   * Puts snippets and stacks into a stack before the one given of those in
   * it, or with none at the end, in the order given. A stack is never put
   * into itself or into one under it.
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
      moving.forEach((id, i) => this.#moveUnder(id, stack, keys[i]));
    });
  }

  /**
   * Takes snippets and stacks out of the stack they lie in, loose in their
   * box: placed one under another in the order given, the first at `at`, or
   * not placed where `at` is none. Whatever lies loose already is placed at
   * `at` too, and left where it lies where `at` is none.
   */
  takeOut(ids: readonly string[], at: Point | null) {
    const moving = this.#wholes(ids).filter((id) => {
      const r = this.snippets.get(id) ?? this.stacks.get(id);
      return at !== null || r?.in !== null;
    });
    if (!moving.length) return;
    const places = at ? this.#laidUnder(at, moving) : null;
    this.#oneStep(() => {
      moving.forEach((id, i) => {
        const box = this.#boxNow(id);
        if (!box) return;
        if (this.#parentNow(id) !== box)
          this.#moveUnder(id, box, generateKeyBetween(null, this.#firstOrderUnder(box)));
        this.#setPlace(box, id, places ? places[i] : null);
      });
    });
  }

  /**
   * Takes a stack apart: what lay directly in it lies where it was, in the
   * order it was in: in the stack it lay in, at its place there; or on the
   * surface where it lay, one under another; or not placed. The stack goes,
   * and the links that ended at it.
   */
  takeApart(stack: string) {
    const was = this.stacks.get(stack);
    if (!was) return;
    const lying = this.#childrenNow(stack);
    const places = was.in === null && was.at ? this.#laidUnder(was.at, lying) : null;
    this.#oneStep(() => {
      this.#unplaceFrom(stack);
      this.project.remove([stack], { keepChildren: true });
      if (places) lying.forEach((id, i) => this.#setPlace(was.box, id, places[i]));
    });
  }

  /**
   * Deletes stacks, with all that lies in them at every depth, and the links
   * that end at any of it. Snippets given with them are deleted in the same
   * step.
   */
  deleteStacks(ids: readonly string[]) {
    const given = [...new Set(ids)].filter((id) => this.#isThing(id));
    if (!given.length) return;
    this.#oneStep(() => {
      for (const id of given) this.#unplaceFrom(id);
      this.project.remove(given);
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

  /** Folds the head of a stack on the surface, or opens it. */
  foldStack(id: string, folded: boolean) {
    const stack = this.stacks.get(id);
    if (!stack || stack.folded === folded) return;
    this.#oneStep(() => this.project.setCollapsed(id, folded));
  }

  /**
   * Moves snippets and stacks to a box, a stack with all it holds: what lay
   * in a stack is out of it, and what is moved is not put anywhere in the
   * box.
   */
  moveToBox(ids: readonly string[], box: string) {
    if (!this.#isBox(box) && box !== FIRST_BOX) return;
    const moving = this.#wholes(ids).filter((id) => {
      const here = this.snippets.get(id) ?? this.stacks.get(id);
      return here && (here.box !== box || here.in !== null);
    });
    if (!moving.length) return;
    this.#oneStep(() => {
      const target = box === FIRST_BOX ? this.#firstBox() : box;
      const lo = this.#firstOrderUnder(target);
      const keys = generateNKeysBetween(null, lo, moving.length);
      moving.forEach((id, i) => this.#moveUnder(id, target, keys[i]));
    });
  }
}

Object.assign(SnippetTree.prototype, startChanges);

/** The tree made of a notebook of before, kept nowhere: as Snippets is first opened, for what is tried without a disk. */
export function treeOf(notebook: Notebook): SnippetTree {
  const project = new Project(null);
  intoElements(notebook, project, 'Snippets');
  return new SnippetTree(project);
}

/** A tree of Snippets with nothing in it but its top, kept nowhere: for what is tried without a disk. */
export function treeKeptNowhere(): SnippetTree {
  const project = new Project(null);
  project.begin('Snippets');
  return new SnippetTree(project);
}
