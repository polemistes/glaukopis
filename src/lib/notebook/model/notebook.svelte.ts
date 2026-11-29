/**
 * The notebook: one document outside all projects, and its reactive
 * reading (record 0101; `docs/plans/the-notebook.md`). It follows a
 * project in small (`project/model/project.svelte.ts`): made, read,
 * undone, saved, loaded and passed between windows as a project is.
 *
 * Six parts stand at its top: `notes`, by id, each a map with its text
 * (`body`, written in the editor of the texts), its `name`, when it was
 * collected (`made`), what became of pieces of it (`went`), its `box`,
 * where its card lies on the surface of the box (`at`) and how wide it is
 * (`width`), and its `tags`; `sources`, by id, plain records; `passages`,
 * by id, where words taken in came from and how they read when they were
 * taken; `files`, by the hash of a file a snippet holds, what it is called and
 * where it came from; `boxes`, by id, what snippets lie in (`boxes.ts`); and
 * `links`, by id, between snippets and stacks, as a project's (`links.ts`).
 * From stage 4 a seventh: `starts`, the starting texts of new snippets
 * (`starts.ts`); a snippet taken in from elsewhere says it has not been
 * looked at (`seen`), and a file what was read in it (`text`). And
 * `stacks`, by id, in which snippets and stacks lie in order (`stacks.ts`,
 * which has the rules the document is read by); a snippet says which stack
 * it lies in (`in`) and where (`order`).
 *
 * From stage 3 of `docs/plans/snippets-and-stacks.md` a snippet is one
 * thing and says which (`kind`, `text` or `image`): a text keeps its `body`,
 * an image its `image` of the store; each keeps its own `sources`, what is
 * known of it (`about`), and a text taken in its `first` reading. A map of
 * `notes` without a kind is a note of the old shape, brought to the new by
 * the rule of reading (`reshape.ts`) when the notebook is loaded and when one
 * arrives from elsewhere. Two more parts stand at the top: `settings`, what
 * is the same on every device (what names begin with, `prefix`), and
 * `toFiles`, the files of old notes that wait to be put in Files.
 * `passages` is no longer written for a snippet of the new shape.
 *
 * What changes boxes, places, tags, links and stacks, and joins snippets,
 * stands in modules of its own beside this, as a project's changes stand in
 * `changing/`, and is taken in below.
 *
 * Nothing outside this writes to the document, except the editors, which
 * write the text of snippets through y-prosemirror.
 */

import type { Node as PMNode } from 'prosemirror-model';
import { SvelteMap } from 'svelte/reactivity';
import * as Y from 'yjs';
import { prosemirrorToYXmlFragment, ySyncPluginKey } from 'y-prosemirror';
import { Awareness } from 'y-protocols/awareness';
import type { NotebookSummary } from '$lib/api/notebook';
import { widthFor } from '$lib/editor/commands';
import { Copying } from '$lib/org/folder';
import { LOAD, LOCAL, WINDOW, nowIso, str } from '$lib/project/model/origins';
import { Saving, type Persistence, type SaveStatus } from '$lib/project/model/saving.svelte';
import type { LinkRecord } from '$lib/project/model/types';
import { newId } from '$lib/util/id';
import { generateNKeysBetween } from 'fractional-indexing';
import { raiseForm } from '$lib/editor/form';
import { blocksText } from '$lib/project/model/text';
import { boxChanges, boxesOf, FIRST_BOX, receivingOf } from './boxes';
import { joinChanges } from './joining';
import { linksOf, linksTouching, snippetLinkChanges } from './links';
import { bringBack, readsNow, unmark } from './marks';
import { nameFor, Names } from './names';
import {
  beginsOf,
  holdsNothing,
  holdsOf,
  metOf,
  pictureOf,
  piecesOf,
  wordsOf,
  type Met,
} from './pieces';
import { cardWidth, heightOf, placeChanges, pointOf, widthOf } from './places';
import { isOldShape, oldNotes, reshapeNotes } from './reshape';
import {
  placeAfter,
  Placing,
  rawStackOf,
  recordsOf,
  stackChanges,
  standingOf,
  type RawStack,
  type Standing,
} from './stacks';
import { startChanges, startsOf } from './starts';
import { cleanTag, TagCounts, tagChanges, tagsIn } from './tags';
import type {
  About,
  AboutPage,
  BoxRecord,
  HeldFile,
  NewSource,
  SnippetImage,
  SnippetKind,
  SnippetRecord,
  Passage,
  Piece,
  Point,
  Source,
  SourceChange,
  StackRecord,
  StartRecord,
  TagCount,
  ToFile,
  Way,
  Went,
} from './types';
import { wentsOf } from './went';

/**
 * The form of the texts a document of Snippets is of once a snippet of the
 * new shape is in it (`editor/form.ts`): what an earlier version must not do
 * is write notes of the old shape into it, or read its snippets as notes.
 */
export const SNIPPETS_FORM = 3;

/** Where the notebook is written: as a project is, and its readable copy (`notebook/org.ts`). */
export interface NotebookPersistence extends Omit<Persistence<NotebookSummary>, 'readable'> {
  /**
   * Writes the readable copy of the notebook into its folder. Where it is
   * given, it is written a little after the whole is saved.
   */
  readable?(notebook: Notebook): Promise<void>;
}

/** What the notebook tells of itself as it is changed: that its snippets hold files the store is to keep. */
export interface NotebookTold {
  hold?(hashes: string[]): void;
  /**
   * Keeps the notebook's folder as it is on disk before notes of the old
   * shape are first brought to the new (`reshape.ts`), and settles when it is
   * kept, or was kept before; fails where it could not be kept, and then
   * nothing is brought to the new shape. Where it is not given, as where the
   * notebook is kept nowhere, they are brought to the new shape at once.
   */
  keepBefore?(): Promise<unknown>;
  /**
   * Where the device is in a home of synchronization and no round of this
   * run has yet reached the server, what settles when one has; none where
   * nothing is to be waited for. Notes of the old shape read on loading are
   * brought to the new only then, so that a copy that is behind is never
   * reshaped apart from what another device reshaped and wrote in since.
   */
  synchronized?(): Promise<unknown> | null;
}

/**
 * Origin of what the notebook records of itself, which is saved and not
 * undone: what became of a piece, and a file a snippet was found to hold.
 */
const RECORD = 'record';

/** A snippet as the document holds it. */
type YSnippet = Y.Map<unknown>;

/** What a passage is kept as. */
type StoredPassage = Omit<Passage, 'id'>;
/** What a file a snippet holds is kept as. */
type StoredFile = Omit<HeldFile, 'hash'>;

/** A record as it is kept: without what is not said. */
function plain<T extends object>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T;
}

/** A source from what the document holds; none, where it is no source. */
function sourceOf(id: string, value: unknown): Source | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const reference = typeof v.reference === 'string' && v.reference ? v.reference : undefined;
  const base = reference ? { id, reference } : { id };
  switch (v.sort) {
    case 'web':
      return { ...base, sort: 'web', url: str(v.url), title: str(v.title), read: str(v.read) };
    case 'reference':
      if (!reference) return null;
      return plain({
        ...base,
        sort: 'reference' as const,
        reference,
        locator: str(v.locator) || undefined,
        label: str(v.label) || undefined,
      });
    case 'file': {
      const place = v.place as { lat?: unknown; lon?: unknown } | undefined;
      return plain({
        ...base,
        sort: 'file' as const,
        name: str(v.name),
        time: str(v.time) || undefined,
        taken: str(v.taken) || undefined,
        place:
          place && Number.isFinite(place.lat) && Number.isFinite(place.lon)
            ? { lat: place.lat as number, lon: place.lon as number }
            : undefined,
        locator: str(v.locator) || undefined,
      });
    }
    case 'words':
      return { ...base, sort: 'words', words: str(v.words) };
    default:
      return null;
  }
}

/** Whether two sources are one: of one sort, and the same in what tells them apart. */
function sameSource(a: Source, b: NewSource): boolean {
  if (a.sort !== b.sort) return false;
  const trim = (s: string | undefined) => (s ?? '').trim();
  switch (b.sort) {
    case 'web':
      return trim((a as typeof b).url) === trim(b.url);
    case 'reference':
      return (
        (a as typeof b).reference === b.reference &&
        trim((a as typeof b).locator) === trim(b.locator) &&
        trim((a as typeof b).label) === trim(b.label)
      );
    case 'file':
      return (
        (a as typeof b).name === b.name &&
        trim((a as typeof b).time) === trim(b.time) &&
        trim((a as typeof b).locator) === trim(b.locator)
      );
    case 'words':
      return trim((a as typeof b).words) === trim(b.words);
  }
}

const WAYS = new Set<Way>([
  'written',
  'pasted',
  'file',
  'selection',
  'area',
  'image',
  'page',
  'window',
  'shared',
  'camera',
  'read',
  'import',
]);

/** The image of an image snippet, as the document holds it; none where it holds none. */
export function imageOf(value: unknown): SnippetImage | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const hash = str(v.hash);
  if (!hash) return null;
  const image: SnippetImage = { hash, extension: str(v.extension), name: str(v.name) };
  const alt = str(v.alt);
  if (alt) image.alt = alt;
  return image;
}

/** Whether a value is a whole number above nought: a count of pixels. */
const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0;

/** What is known of a snippet, as the document holds it: what it says that is known to this version. */
export function aboutOf(value: unknown): About {
  if (!value || typeof value !== 'object') return {};
  const v = value as Record<string, unknown>;
  const about: About = {};
  if (WAYS.has(v.way as Way)) about.way = v.way as Way;
  for (const key of ['program', 'device', 'writer', 'app', 'caption', 'readFrom'] as const) {
    const said = str(v[key]);
    if (said) about[key] = said;
  }
  if (v.camera && typeof v.camera === 'object') {
    const c = v.camera as Record<string, unknown>;
    const camera: NonNullable<About['camera']> = {};
    if (str(c.make)) camera.make = str(c.make);
    if (str(c.model)) camera.model = str(c.model);
    if (camera.make || camera.model) about.camera = camera;
  }
  if (v.pixels && typeof v.pixels === 'object') {
    const { width, height } = v.pixels as Record<string, unknown>;
    if (isCount(width) && isCount(height)) about.pixels = { width, height };
  }
  if (typeof v.turned === 'number' && Number.isInteger(v.turned) && v.turned >= 1 && v.turned <= 8)
    about.turned = v.turned;
  const page = aboutPageOf(v.page);
  if (page) about.page = page;
  return about;
}

/** What a page said of itself, as the document holds it: its words, each of those known; none where it says none. */
function aboutPageOf(value: unknown): AboutPage | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const page: AboutPage = {};
  for (const key of PAGE_SAYS) {
    const said = str(v[key]);
    if (said) page[key] = said;
  }
  return Object.keys(page).length ? page : null;
}

/** What a page may say of itself, as `About.page` holds it. */
export const PAGE_SAYS = [
  'author',
  'published',
  'site',
  'language',
  'doi',
  'back',
  'image',
] as const satisfies readonly (keyof AboutPage)[];

/** The sources a snippet of the new shape keeps: a plain list of ids, each once. */
function sourcesIn(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const id of value) if (typeof id === 'string' && id && !out.includes(id)) out.push(id);
  return out;
}

/** Whether a part of the document is a snippet of the new shape: it says its kind (stage 3). */
export function isShaped(snippet: Y.Map<unknown>): boolean {
  return snippet.has('kind');
}

/** A paragraph of text, as the editor writes one, with words, taken in a passage where one is given. */
function paragraphWith(fragment: Y.XmlFragment, words: string, passage: string | null) {
  const el = new Y.XmlElement('paragraph');
  el.setAttribute('kind', 'text');
  el.setAttribute('indent', 0 as unknown as string);
  const text = new Y.XmlText();
  el.insert(0, [text]);
  fragment.insert(fragment.length, [el]);
  if (words) text.insert(0, words, passage ? { taken: { passage } } : {});
}

/** The one piece of an image snippet: its image, as a figure stands in a text. */
function imagePiece(id: string, image: SnippetImage): Piece {
  return {
    kind: 'figure',
    from: 0,
    to: 1,
    blocks: [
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
    ],
    hash: image.hash,
    extension: image.extension,
    name: image.name,
  };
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

/** What is kept of a snippet as it was last read, beside its record. */
interface Reading {
  pieces: Piece[];
  met: Met[];
  hashes: Set<string>;
  /** Whether it is of the new shape, whose sources are its own and not those of what it holds. */
  shaped: boolean;
}

/** What a snippet is made with, beside its text. */
export interface NewSnippet {
  name?: string;
  /** When it was collected; now, to the thousandth of a second, where none is given. */
  made?: string;
  /** Its box; the first where none is given, or the box is not there. */
  box?: string;
  tags?: string[];
  at?: Point | null;
  width?: number | null;
  /** False for a snippet taken in from elsewhere, which has not been looked at. */
  seen?: boolean;
}

/** What a snippet of the new shape is made with, beside what every snippet is made with (stage 3). */
export interface NewShapedSnippet extends NewSnippet {
  /** Its sources, in their order. */
  sources?: string[];
  /** What is known of it: the way it came, and the device and the writer, which the caller knows and the notebook does not. */
  about?: About;
  /**
   * Its name where one is given; else what names begin with (the setting,
   * where `prefix` is not given) and the time it was collected, numbered
   * where another has that name.
   */
  name?: string;
  /** What names begin with, in place of the setting. */
  prefix?: string;
  /**
   * A snippet it is made from or beside: it lies after that one in its
   * stack where that one lies in a stack, else beside its card on the
   * surface; in its box either way, whatever `box` and `at` say.
   */
  after?: string;
}

/** What a text snippet of the new shape is made with. */
export interface NewTextSnippet extends NewShapedSnippet {
  /** Of a text taken in, its words as they read when it was collected, paragraphs by a line break. */
  first?: string;
}

type BoxChanges = typeof boxChanges;
type PlaceChanges = typeof placeChanges;
type TagChanges = typeof tagChanges;
type SnippetLinkChanges = typeof snippetLinkChanges;
type JoinChanges = typeof joinChanges;
type StartChanges = typeof startChanges;
type StackChanges = typeof stackChanges;

/** What changes boxes, places, tags, links and stacks, and joins snippets, in modules beside this: its methods, which it takes in below. */
export interface Notebook
  extends
    BoxChanges,
    PlaceChanges,
    TagChanges,
    SnippetLinkChanges,
    JoinChanges,
    StartChanges,
    StackChanges {}

export class Notebook {
  readonly doc: Y.Doc;
  readonly ySnippets: Y.Map<YSnippet>;
  readonly ySources: Y.Map<unknown>;
  readonly yPassages: Y.Map<StoredPassage>;
  readonly yFiles: Y.Map<StoredFile>;
  readonly yBoxes: Y.Map<Y.Map<unknown>>;
  readonly yLinks: Y.Map<Y.Map<unknown>>;
  readonly yStarts: Y.Map<Y.Map<unknown>>;
  readonly yStacks: Y.Map<Y.Map<unknown>>;
  /** The settings of Snippets that are the same on every device: what names begin with (`prefix`). */
  readonly ySettings: Y.Map<unknown>;
  /** The files of notes of the old shape that are neither text nor image, by hash, waiting to be put in Files. */
  readonly yToFiles: Y.Map<unknown>;
  readonly undoManager: Y.UndoManager;
  /** Who is in the texts: nobody else is ever there, but the editor asks. */
  readonly awareness: Awareness;

  // ---- what the interface reads ----
  readonly snippets = new SvelteMap<string, SnippetRecord>();
  readonly sources = new SvelteMap<string, Source>();
  readonly passages = new SvelteMap<string, Passage>();
  readonly files = new SvelteMap<string, HeldFile>();
  /** The stacks, as the rules of reading have them (`stacks.ts`), by their ids. */
  readonly stacks = new SvelteMap<string, StackRecord>();
  /** The boxes: the first, then the rest in their order. */
  boxes = $state.raw<BoxRecord[]>([{ id: FIRST_BOX, name: '', order: '' }]);
  /** The box that receives what is made outside the notebook's page (`boxes.ts`). */
  receiving = $state<string>(FIRST_BOX);
  /** The links between snippets that are there, by their ids. */
  links = $state.raw<LinkRecord[]>([]);
  /** The starting texts of new snippets, in their order. */
  starts = $state.raw<StartRecord[]>([]);
  /** What the names of snippets made without one begin with; empty where nothing is set. */
  prefix = $state('');
  /** The files of notes of the old shape waiting for a computer to put them in Files, by name. */
  toFiles = $state.raw<ToFile[]>([]);
  /** Every tag any snippet has, with how many snippets have it, sorted as words are. */
  tags = $state.raw<TagCount[]>([]);
  /** Rises with every change to the notebook, whoever made it. */
  revision = $state(0);
  canUndo = $state(false);
  canRedo = $state(false);

  readonly #saving: Saving<NotebookSummary>;
  /** The readable copy in the notebook's folder, where it has one: see `org/folder.ts`. */
  readonly #copy: Copying | null;
  readonly #told: NotebookTold;
  /** For each snippet, what was read of it beside its record. */
  #readings = new Map<string, Reading>();
  /** The stacks as the document says, where each stands by the rules of reading, and which snippets lie in each (`stacks.ts`). */
  #rawStacks = new Map<string, RawStack>();
  #standing = new Map<string, Standing>();
  #placing = new Placing();
  /** The stacks whose snippets came, went or moved since their records were made. */
  #dirty = new Set<string>();
  #tagCounts = new TagCounts();
  /** The names of the snippets as they were read, for the numbering of a new one. */
  #names = new Names();
  /** The names of the stacks as they were read. */
  #stackNames = new Set<string>();
  /** Names given to snippets being made that have not been read yet: made in one change with others. */
  #naming = new Set<string>();
  /** Whether notes of the old shape may be brought to the new: once the folder from before is kept, where the notebook is told how. */
  #kept: boolean;
  /** Notes of the old shape met before the folder from before was kept, to be brought to the new once it is. */
  #waiting = new Set<string>();
  /** The keeping of the folder from before, while it is under way. */
  #keeping: Promise<void> | null = null;
  #closed = false;
  /**
   * Settled when the notes of the old shape read on loading are brought to
   * the new, or could not be because the folder from before could not be
   * kept: never rejected. At once where nothing waited for the folder.
   */
  reshaped: Promise<void> = Promise.resolve();
  /**
   * Settled when the notes of the old shape read on loading that waited for
   * a round of the synchronization (`NotebookTold.synchronized`) are brought
   * to the new, or left as they are: never rejected. At once where none
   * waited. Nobody waits for it to be given the notebook.
   */
  afterRound: Promise<void> = Promise.resolve();

  constructor(persistence: NotebookPersistence | null = null, told: NotebookTold = {}) {
    this.doc = new Y.Doc();
    this.ySnippets = this.doc.getMap('notes');
    this.ySources = this.doc.getMap('sources');
    this.yPassages = this.doc.getMap('passages');
    this.yFiles = this.doc.getMap('files');
    this.yBoxes = this.doc.getMap('boxes');
    this.yLinks = this.doc.getMap('links');
    this.yStacks = this.doc.getMap('stacks');
    this.ySettings = this.doc.getMap('settings');
    this.yToFiles = this.doc.getMap('toFiles');
    this.awareness = new Awareness(this.doc);
    this.#told = told;
    this.#kept = !told.keepBefore;
    const readable = persistence?.readable?.bind(persistence);
    this.#copy = readable
      ? new Copying(() => readable(this), 'the readable copy of the notebook')
      : null;
    this.#saving = new Saving<NotebookSummary>(
      persistence && {
        append: (update, here, time) => persistence.append(update, here, time),
        saveState: (state, summary, keep) => persistence.saveState(state, summary, keep),
      },
      {
        doc: this.doc,
        summary: () => this.summary(),
        keepsHistory: () => false,
        beforeBatch: () => {},
        beforeState: () => {},
        afterState: () => this.#copy?.schedule(),
      },
    );

    this.undoManager = new Y.UndoManager(
      [
        this.ySnippets,
        this.ySources,
        this.yPassages,
        this.yFiles,
        this.yBoxes,
        this.yLinks,
        this.yStacks,
      ],
      { trackedOrigins: new Set<unknown>([LOCAL, ySyncPluginKey]), captureTimeout: 600 },
    );
    const stacks = () => {
      this.canUndo = this.undoManager.undoStack.length > 0;
      this.canRedo = this.undoManager.redoStack.length > 0;
    };
    this.undoManager.on('stack-item-added', stacks);
    this.undoManager.on('stack-item-popped', stacks);
    this.undoManager.on('stack-cleared', stacks);

    this.ySnippets.observeDeep((events) => {
      const touched = new Set<string>();
      /** The snippets whose text changed, or that came or went: read whole; the rest only for what stands beside their text. */
      const texts = new Set<string>();
      let comeOrGone = false;
      let local = false;
      /** Notes of the old shape that came from elsewhere: from another window, or a device not yet updated. */
      const arrived: string[] = [];
      for (const event of events) {
        local ||= event.transaction.local && event.transaction.origin !== WINDOW;
        if (event.target === this.ySnippets) {
          comeOrGone = true;
          const elsewhere = !event.transaction.local && event.transaction.origin !== LOAD;
          for (const key of (event as Y.YMapEvent<unknown>).keysChanged) {
            touched.add(key);
            texts.add(key);
            if (elsewhere && isOldShape(this.ySnippets.get(key))) arrived.push(key);
          }
          continue;
        }
        const where = this.#whereIn(event.target);
        if (!where) continue;
        touched.add(where.snippet);
        const keys = where.part === null ? (event as Y.YMapEvent<unknown>).keysChanged : null;
        if (
          where.part === 'body' ||
          (keys && (keys.has('body') || keys.has('image') || keys.has('kind')))
        )
          texts.add(where.snippet);
      }
      for (const id of touched) this.#readSnippet(id, texts.has(id));
      this.#publishDirty();
      this.#tagsRead();
      if (comeOrGone) this.#readLinks();
      if (local) this.#enterFiles(texts);
      // Brought to the new shape in a change of its own, which is read as any is.
      if (arrived.length) void this.#meet(arrived);
    });
    this.yBoxes.observeDeep((events) => {
      this.boxes = boxesOf(this.yBoxes);
      this.receiving = receivingOf(this.yBoxes, this.boxes);
      // A box come or gone: the snippets said to lie in it lie in it, or in the first.
      const changed = new Set<string>();
      for (const event of events)
        if (event.target === this.yBoxes)
          for (const key of (event as Y.YMapEvent<unknown>).keysChanged) changed.add(key);
      if (!changed.size) return;
      // A stack in a box that came or went has the box it stands in now.
      this.#readStacks();
      for (const [id, n] of this.ySnippets) {
        const box = n.get('box');
        if (typeof box === 'string' && changed.has(box)) this.#readSnippet(id, false);
      }
    });
    this.yLinks.observeDeep(() => this.#readLinks());
    this.yStacks.observeDeep(() => this.#readStacks());
    this.yStarts = this.doc.getMap('starts');
    this.undoManager.addToScope(this.yStarts);
    this.yStarts.observeDeep(() => (this.starts = startsOf(this.yStarts)));
    this.ySources.observe((event) => {
      for (const id of event.keysChanged) {
        const source = sourceOf(id, this.ySources.get(id));
        if (source) this.sources.set(id, source);
        else this.sources.delete(id);
      }
    });
    this.yPassages.observe((event) => {
      for (const id of event.keysChanged) this.#readPassage(id);
      this.#metChanged(event.keysChanged, 'passage');
    });
    this.yFiles.observe((event) => {
      for (const hash of event.keysChanged) this.#readFile(hash);
      this.#metChanged(event.keysChanged, 'hash');
    });
    this.ySettings.observe(() => this.#readSettings());
    this.yToFiles.observe(() => this.#readToFiles());

    this.doc.on(
      'update',
      (update: Uint8Array, origin: unknown, _doc: Y.Doc, transaction: Y.Transaction) => {
        if (origin === LOAD || this.#closed) return;
        this.revision++;
        // What another window wrote, that window saved.
        if (origin === WINDOW) return;
        this.#saving.change(update, transaction.local);
      },
    );
  }

  // =====================================================================
  // Loading and saving
  // =====================================================================

  get status(): SaveStatus {
    return this.#saving.status;
  }

  get saveError(): string | null {
    return this.#saving.saveError;
  }

  /** Whether changes are waiting to be written, or could not be: kept to be tried again. */
  get unwritten(): boolean {
    return this.#saving.unwritten;
  }

  /** Writes the changes not yet written to the log. */
  flush(): Promise<void> {
    return this.#saving.flush();
  }

  /** Writes the whole document as one state, and empties the log; with `always`, even when nothing was written since. */
  snapshot(always = false): Promise<void> {
    return this.#saving.snapshot(always);
  }

  /** Applies what was read from disk. */
  load(state: Uint8Array | null, updates: Uint8Array[]) {
    this.doc.transact(() => {
      if (state) Y.applyUpdate(this.doc, state, LOAD);
      for (const u of updates) {
        try {
          Y.applyUpdate(this.doc, u, LOAD);
        } catch (error) {
          console.error('a stored change to the notebook could not be applied', error);
        }
      }
    }, LOAD);
    // Notes of the old shape are brought to the new before the notebook is
    // read, where nothing waits for the folder from before to be kept.
    const old = oldNotes(this.ySnippets);
    // Where a round of the synchronization is to come first, they are read as they are until it has.
    const round = old.length ? (this.#told.synchronized?.() ?? null) : null;
    if (old.length && !round && this.#kept) this.#reshape(old);
    this.#readAll();
    // A file a snippet holds that the notebook does not know of, as where it
    // was left unwritten, is known from now on.
    this.#enterFiles(new Set(this.ySnippets.keys()));
    this.undoManager.clear();
    this.#saving.loaded(updates);
    if (round)
      this.afterRound = round.then(
        // What the round brought of the same notes is reshaped already: `#reshape` passes it over.
        () => (this.#closed ? undefined : this.#meet(old)),
        (error) =>
          console.error(
            'the notes of the old shape are left as they are: the synchronization was not waited for',
            error,
          ),
      );
    else if (old.length && !this.#kept) this.reshaped = this.#meet(old);
  }

  // =====================================================================
  // The rule of reading (`reshape.ts`)
  // =====================================================================

  /**
   * Notes of the old shape were met: brought to the new at once where the
   * folder from before is kept, else once it is. Where it cannot be kept,
   * they stay as they are, said in the log, and are brought to the new when
   * notes of the old shape are next met and it is kept then. Never rejected.
   */
  #meet(ids: string[]): Promise<void> {
    if (this.#kept) {
      this.#reshape(ids);
      return Promise.resolve();
    }
    for (const id of ids) this.#waiting.add(id);
    const keep = this.#told.keepBefore;
    if (!keep) return Promise.resolve();
    // Asked within the promise, so that what fails at once fails as what fails later.
    this.#keeping ??= Promise.resolve()
      .then(() => keep())
      .then(
        () => {
          this.#kept = true;
          this.#keeping = null;
          const waiting = [...this.#waiting];
          this.#waiting.clear();
          if (!this.#closed) this.#reshape(waiting);
        },
        (error) => {
          this.#keeping = null;
          console.error(
            'the notes of the old shape are left as they are: the folder of the notebook could not be kept as it was before',
            error,
          );
        },
      );
    return this.#keeping;
  }

  /**
   * Brings notes to the new shape, those that are still of the old: the form
   * of the document raised first, in a change of its own, then all of them
   * in one change that is saved and not undone. Gives the ids brought.
   */
  #reshape(ids: string[]): string[] {
    const old = ids.filter((id) => isOldShape(this.ySnippets.get(id)));
    if (!old.length) return [];
    raiseForm(this.doc, SNIPPETS_FORM);
    let done: string[] = [];
    this.doc.transact(() => {
      done = reshapeNotes(old, {
        snippets: this.ySnippets,
        stacks: this.yStacks,
        passages: this.yPassages as Y.Map<unknown>,
        files: this.yFiles as Y.Map<unknown>,
        toFiles: this.yToFiles,
      });
    }, RECORD);
    return done;
  }

  /** Applies what another window wrote into the notebook: drawn here, not saved again, not undone here. */
  applyFromWindow(update: Uint8Array) {
    if (this.#closed) return;
    Y.applyUpdate(this.doc, update, WINDOW);
  }

  /** Whether the notebook is closed, and its document let go. */
  get closed(): boolean {
    return this.#closed;
  }

  /** Writes at once the readable copy that waits to be written, while the document is there. */
  finishCopy(): Promise<void> {
    return this.#copy?.finish() ?? Promise.resolve();
  }

  async close(): Promise<void> {
    if (this.#closed) return;
    await this.snapshot();
    await this.finishCopy();
    this.#closed = true;
    this.#saving.stop();
    this.undoManager.destroy();
    this.awareness.destroy();
    this.doc.destroy();
  }

  /** What is told of the notebook when it is saved: how many snippets, and the files they hold now. */
  summary(): NotebookSummary {
    const files = new Set<string>();
    for (const [id, snippet] of this.ySnippets) {
      const reading = this.#readings.get(id);
      if (reading) for (const h of reading.hashes) files.add(h);
      else {
        const body = snippet.get('body');
        if (body instanceof Y.XmlFragment) hashesIn(body, files);
        const image = imageOf(snippet.get('image'));
        if (image) files.add(image.hash);
      }
    }
    // The files of old notes that wait to be put in Files are held until they are.
    for (const hash of this.yToFiles.keys()) if (hash) files.add(hash);
    // A copy made to be shown is held with what it was made from.
    for (const hash of [...files]) {
      const from = this.files.get(hash)?.madeFrom;
      if (from) files.add(from);
    }
    return { notes: this.ySnippets.size, files: [...files].sort() };
  }

  // =====================================================================
  // Reading
  // =====================================================================

  #readAll() {
    this.sources.clear();
    for (const [id, value] of this.ySources) {
      const source = sourceOf(id, value);
      if (source) this.sources.set(id, source);
    }
    this.passages.clear();
    for (const id of this.yPassages.keys()) this.#readPassage(id);
    this.files.clear();
    for (const hash of this.yFiles.keys()) this.#readFile(hash);
    this.boxes = boxesOf(this.yBoxes);
    this.receiving = receivingOf(this.yBoxes, this.boxes);
    this.#readSettings();
    this.#readToFiles();
    this.snippets.clear();
    this.#readings.clear();
    this.#tagCounts.clear();
    this.#names.clear();
    this.stacks.clear();
    this.#placing.clear();
    this.#rawStacks = new Map();
    this.#standing = new Map();
    this.#readStacks();
    for (const id of this.ySnippets.keys()) this.#readSnippet(id);
    this.#dirty.clear();
    this.#publishStacks(null);
    this.#tagsRead();
    this.#readLinks();
    this.starts = startsOf(this.yStarts);
  }

  #readLinks() {
    this.links = linksOf(this.yLinks, this.ySnippets, this.yStacks);
  }

  #readSettings() {
    this.prefix = str(this.ySettings.get('prefix'));
  }

  #readToFiles() {
    const list: ToFile[] = [];
    for (const [hash, value] of this.yToFiles) {
      if (!hash || !value || typeof value !== 'object') continue;
      const v = value as Record<string, unknown>;
      const source = str(v.source);
      list.push({
        hash,
        name: str(v.name),
        extension: str(v.extension),
        source: source || null,
      });
    }
    this.toFiles = list.sort(
      (a, b) => a.name.localeCompare(b.name) || (a.hash < b.hash ? -1 : a.hash > b.hash ? 1 : 0),
    );
  }

  /**
   * Reads the stacks again, all of them, which are few: where each stands by
   * the rules of reading, and what lies in each. The snippets of a stack that
   * came, went or has another box are read again (not all snippets: those
   * the stack holds); a link to a stack that came or went is read again.
   */
  #readStacks() {
    const raw = new Map<string, RawStack>();
    for (const [id, value] of this.yStacks) {
      const stack = rawStackOf(id, value);
      if (stack) raw.set(id, stack);
    }
    this.#stackNames = new Set([...raw.values()].map((s) => s.name).filter(Boolean));
    // A stack named in a change now ended is read: its name is known as a stack's.
    for (const name of this.#stackNames) this.#naming.delete(name);
    const before = this.#standing;
    const known = this.#rawStacks;
    const standing = standingOf(raw, (box) => this.yBoxes.has(box));
    this.#rawStacks = raw;
    this.#standing = standing;
    for (const id of new Set([...before.keys(), ...standing.keys()]))
      if (before.get(id)?.box !== standing.get(id)?.box)
        for (const snippet of this.#placing.among(id)) this.#readSnippet(snippet, false);
    this.#dirty.clear();
    this.#publishStacks(null);
    if (raw.size !== known.size || [...raw.keys()].some((id) => !known.has(id))) this.#readLinks();
  }

  /** Makes the records of the stacks asked for (all, with none asked for), where they say otherwise than before; those that are gone are taken away. */
  #publishStacks(only: Iterable<string> | null) {
    if (only === null)
      for (const id of [...this.stacks.keys()])
        if (!this.#rawStacks.has(id)) this.stacks.delete(id);
    const ids = only === null ? null : [...only];
    if (ids) for (const id of ids) if (!this.#rawStacks.has(id)) this.stacks.delete(id);
    const made = recordsOf(this.#rawStacks, this.#standing, this.#placing, ids, this.stacks);
    for (const [id, record] of made) this.stacks.set(id, record);
  }

  /** The records of the stacks whose snippets came, went or moved, and of every stack they lie in. */
  #publishDirty() {
    if (!this.#dirty.size) return;
    const ids = new Set<string>();
    for (const id of this.#dirty)
      for (
        let at: string | null = id;
        at !== null && !ids.has(at);
        at = this.#standing.get(at)?.in ?? null
      )
        ids.add(at);
    this.#dirty.clear();
    this.#publishStacks(ids);
  }

  /** The list of tags made anew, where the tags of a snippet changed. */
  #tagsRead() {
    const list = this.#tagCounts.takeList();
    if (list) this.tags = list;
  }

  #readPassage(id: string) {
    const p = this.yPassages.get(id);
    if (!p || typeof p !== 'object') this.passages.delete(id);
    else
      this.passages.set(id, {
        id,
        source: typeof p.source === 'string' && p.source ? p.source : null,
        text: str(p.text),
        taken: str(p.taken),
      });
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

  /**
   * The snippet a part of the document stands in, found by going up from it,
   * and the part of the snippet it is or stands in (`body`, `tags`, `went`):
   * none where it is the snippet itself.
   */
  #whereIn(type: Y.AbstractType<unknown>): { snippet: string; part: string | null } | null {
    let at: Y.AbstractType<unknown> = type;
    let part: string | null = null;
    while (at._item) {
      const parent = at._item.parent as Y.AbstractType<unknown>;
      if (parent === this.ySnippets) {
        const snippet = at._item.parentSub;
        return snippet ? { snippet, part } : null;
      }
      part = at._item.parentSub;
      at = parent;
    }
    return null;
  }

  /** The sources of what a snippet holds, in the order met. */
  #sourcesOf(met: Met[]): (string | null)[] {
    const out: (string | null)[] = [];
    for (const m of met) {
      const source =
        'passage' in m
          ? (this.passages.get(m.passage)?.source ?? null)
          : (this.files.get(m.hash)?.source ?? null);
      if (!out.includes(source)) out.push(source);
    }
    return out;
  }

  /**
   * Reads a snippet into its record. With `text` false, where it was read
   * before, its text is not read again: only what stands beside it.
   */
  #readSnippet(id: string, text = true) {
    const n = this.ySnippets.get(id);
    const before = this.snippets.get(id);
    if (!(n instanceof Y.Map)) {
      if (before) this.#tagCounts.change(before.tags, []);
      if (before) this.#names.change(before.name, null);
      for (const stack of this.#placing.set(id, null, '')) this.#dirty.add(stack);
      this.snippets.delete(id);
      this.#readings.delete(id);
      return;
    }
    const shaped = isShaped(n);
    const kind: SnippetKind = n.get('kind') === 'image' ? 'image' : 'text';
    let read: Pick<SnippetRecord, 'pieces' | 'begins' | 'holds' | 'sources' | 'picture' | 'image'>;
    if (!text && before && this.#readings.get(id)?.shaped === shaped) read = before;
    else {
      const image = kind === 'image' ? imageOf(n.get('image')) : null;
      const body = n.get('body');
      const fragment = kind === 'text' && body instanceof Y.XmlFragment ? body : null;
      const pieces = image ? [imagePiece(id, image)] : piecesOf(fragment);
      const met = metOf(pieces);
      const hashes = new Set<string>();
      if (fragment) hashesIn(fragment, hashes);
      if (image) hashes.add(image.hash);
      this.#readings.set(id, { pieces, met, hashes, shaped });
      read = {
        pieces,
        begins: beginsOf(pieces),
        holds: holdsOf(pieces),
        sources: this.#sourcesOf(met),
        picture: pictureOf(pieces),
        image,
      };
    }
    const went = n.get('went');
    const name = str(n.get('name'));
    this.#names.change(before?.name ?? null, name);
    this.#naming.delete(name);
    const first = n.get('first');
    const box = n.get('box');
    const tags = tagsIn(n);
    this.#tagCounts.change(before?.tags ?? [], tags);
    // Where it lies in a stack, if that is a stack there is: in its box, and with no place of its own on the ground.
    const saidIn = n.get('in');
    const stack = typeof saidIn === 'string' && saidIn ? saidIn : null;
    for (const dirty of this.#placing.set(id, stack, str(n.get('order')))) this.#dirty.add(dirty);
    const standing = stack === null ? undefined : this.#standing.get(stack);
    this.snippets.set(id, {
      id,
      name,
      made: str(n.get('made')),
      kind,
      image: read.image,
      first: typeof first === 'string' ? first : null,
      about: aboutOf(n.get('about')),
      pieces: read.pieces,
      words: this.#wordsOf(id, read.pieces, name),
      begins: read.begins,
      holds: read.holds,
      // Of the new shape its own; of the old, those of what it holds.
      sources: shaped ? sourcesIn(n.get('sources')) : read.sources,
      picture: read.picture,
      box: standing
        ? standing.box
        : typeof box === 'string' && this.yBoxes.has(box)
          ? box
          : FIRST_BOX,
      in: standing ? stack : null,
      at: standing ? null : pointOf(n.get('at')),
      width: widthOf(n.get('width')),
      height: heightOf(n.get('height')),
      tags,
      went: wentsOf(went),
      seen: n.get('seen') !== false,
    });
  }

  /** A snippet's words for finding: its name, its text, and what was read in the images it holds. */
  #wordsOf(id: string, pieces: Piece[], name: string): string {
    const words = wordsOf(pieces, name);
    const read: string[] = [];
    for (const hash of this.#readings.get(id)?.hashes ?? []) {
      const text = this.files.get(hash)?.text;
      if (text) read.push(text);
    }
    return read.length ? `${words}\n${read.join('\n').toLowerCase()}` : words;
  }

  /**
   * Passages or files were changed: the snippets that hold them say their
   * sources anew, and the words read in their images, their text not read
   * again.
   */
  #metChanged(keys: Set<string>, what: 'passage' | 'hash') {
    for (const [id, reading] of this.#readings) {
      const touches = reading.met.some((m) =>
        what === 'passage'
          ? 'passage' in m && keys.has(m.passage)
          : 'hash' in m && keys.has(m.hash),
      );
      const read = what === 'hash' && [...reading.hashes].some((h) => keys.has(h));
      const record = this.snippets.get(id);
      if ((touches || read) && record)
        this.snippets.set(id, {
          ...record,
          // A snippet of the new shape keeps its sources itself.
          sources: reading.shaped ? record.sources : this.#sourcesOf(reading.met),
          words: this.#wordsOf(id, reading.pieces, record.name),
        });
    }
  }

  /**
   * The files snippets hold that the notebook does not know of, as an image of
   * the library dropped into a snippet: entered with no source, and told, so
   * that the store keeps them.
   */
  #enterFiles(snippets: Set<string>) {
    const found = new Map<string, { name: string; extension: string }>();
    for (const id of snippets) {
      const image = imageOf(this.ySnippets.get(id)?.get('image'));
      if (image && !this.yFiles.has(image.hash))
        found.set(image.hash, { name: image.name, extension: image.extension });
      const fragment = this.fragment(id);
      if (!fragment) continue;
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
  // Snippets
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

  /** The text of a snippet, for an editor to write in; none for an image snippet, which has none. */
  fragment(id: string): Y.XmlFragment | null {
    const snippet = this.ySnippets.get(id);
    if (snippet?.get('kind') === 'image') return null;
    const body = snippet?.get('body');
    return body instanceof Y.XmlFragment ? body : null;
  }

  /** The snippet whose text a part of the document is; none where it is no snippet's text. */
  snippetOfText(fragment: Y.XmlFragment): string | null {
    const where = this.#whereIn(fragment as unknown as Y.AbstractType<unknown>);
    return where?.part === 'body' ? where.snippet : null;
  }

  /** Whether a snippet is of the new shape, one thing that says its kind (stage 3). */
  isShaped(id: string): boolean {
    const n = this.ySnippets.get(id);
    return n instanceof Y.Map && isShaped(n);
  }

  /**
   * Makes the sources of a snippet of the new shape those given, in their
   * order, each once; none for none. Nothing for a note of the old shape,
   * whose sources are those of what it holds.
   */
  setSources(id: string, sources: readonly string[]) {
    const n = this.ySnippets.get(id);
    if (!(n instanceof Y.Map) || !isShaped(n)) return;
    const given = sourcesIn([...sources]);
    const now = sourcesIn(n.get('sources'));
    if (given.length === now.length && given.every((s, i) => s === now[i])) return;
    this.transact(() => {
      if (given.length) n.set('sources', given);
      else n.delete('sources');
    });
  }

  /**
   * Makes a snippet, with one empty paragraph to write in, and gives its id.
   * When it was made is kept to the thousandth of a second, so that snippets
   * made one right after another stand in the order they were made.
   */
  addSnippet(options: NewSnippet = {}): string {
    const id = newId();
    this.transact(() => {
      const n = new Y.Map<unknown>();
      const body = new Y.XmlFragment();
      n.set('body', body);
      n.set('made', options.made ?? new Date().toISOString());
      n.set('went', new Y.Array());
      const tags = new Y.Map<boolean>();
      for (const tag of options.tags ?? []) {
        const clean = cleanTag(tag);
        if (clean) tags.set(clean, true);
      }
      n.set('tags', tags);
      if (options.name?.trim()) n.set('name', options.name.trim());
      if (options.box && options.box !== FIRST_BOX && this.yBoxes.has(options.box))
        n.set('box', options.box);
      const at = pointOf(options.at);
      if (at) n.set('at', { x: Math.round(at.x), y: Math.round(at.y) });
      if (typeof options.width === 'number' && Number.isFinite(options.width))
        n.set('width', cardWidth(options.width));
      if (options.seen === false) n.set('seen', false);
      this.ySnippets.set(id, n);
      paragraphWith(body, '', null);
    });
    return id;
  }

  /**
   * A name for what is made without one (*Names*): what names begin with
   * (the setting, where `prefix` is not given), a space, and the time, in the
   * time of this device; ` 2`, ` 3` after it where a snippet or a stack has
   * that name already.
   */
  newName(time: Date | string, prefix: string = this.prefix): string {
    const name = nameFor(time, prefix);
    if (!name) return name;
    return this.#names.free(name, (n) => this.#stackNames.has(n) || this.#naming.has(n));
  }

  /**
   * Makes a snippet of the new shape, of the kind given, with what it is
   * made with and what `fill` puts into it; gives its id. Always named.
   * The document says the form of Snippets first, in a change of its own.
   */
  #makeShaped(
    kind: SnippetKind,
    options: NewShapedSnippet,
    fill: (snippet: Y.Map<unknown>) => void,
  ): string {
    const id = newId();
    const made = options.made ?? new Date().toISOString();
    const name = options.name?.trim() || this.newName(made, options.prefix ?? this.prefix);
    if (name) this.#naming.add(name);
    raiseForm(this.doc, SNIPPETS_FORM);
    this.transact(() => {
      const n = new Y.Map<unknown>();
      n.set('kind', kind);
      n.set('made', made);
      if (name) n.set('name', name);
      n.set('went', new Y.Array());
      const tags = new Y.Map<boolean>();
      for (const tag of options.tags ?? []) {
        const clean = cleanTag(tag);
        if (clean) tags.set(clean, true);
      }
      n.set('tags', tags);
      // Made from another, it lies where that one lies: after it in its stack, or beside its card.
      const after = options.after ? this.snippets.get(options.after) : undefined;
      const inStack = after ? placeAfter(this, after.id) : null;
      const box = after ? after.box : options.box;
      if (box && box !== FIRST_BOX && this.yBoxes.has(box)) n.set('box', box);
      const at = inStack ? null : after ? this.beside(after.id) : pointOf(options.at);
      if (at) n.set('at', { x: Math.round(at.x), y: Math.round(at.y) });
      if (inStack) {
        n.set('in', inStack.in);
        n.set('order', inStack.order);
      }
      if (typeof options.width === 'number' && Number.isFinite(options.width))
        n.set('width', cardWidth(options.width));
      if (options.seen === false) n.set('seen', false);
      const sources = sourcesIn(options.sources);
      if (sources.length) n.set('sources', sources);
      const about = aboutOf(options.about);
      if (Object.keys(about).length) n.set('about', about);
      this.ySnippets.set(id, n);
      fill(n);
    });
    return id;
  }

  /**
   * Makes a text snippet of the new shape (stage 3), with one empty
   * paragraph to write in, and gives its id; words are put in after, as into
   * any snippet (`addText`). Its first reading is kept where one is given.
   */
  addTextSnippet(options: NewTextSnippet = {}): string {
    return this.#makeShaped('text', options, (n) => {
      if (typeof options.first === 'string' && options.first) n.set('first', options.first);
      const body = new Y.XmlFragment();
      n.set('body', body);
      paragraphWith(body, '', null);
    });
  }

  /**
   * Makes an image snippet of the new shape (stage 3): one image of the
   * store, which the notebook is to hold (`holdFile`); gives its id.
   */
  addImageSnippet(image: SnippetImage, options: NewShapedSnippet = {}): string {
    const kept = imageOf(image);
    return this.#makeShaped('image', options, (n) => {
      if (kept) n.set('image', { ...kept });
    });
  }

  /**
   * Makes an empty stack for what a way in collects as several things at
   * once (the window's text and its pictures, a note of another program,
   * several things shared), to be filled in the same change by
   * `layInStack`; gives its id. Named as given, else as a snippet is named
   * by its time, before what is made after it in the change, which is
   * numbered after it. In the box given, the first where none is, not
   * placed.
   */
  addStack(options: { name?: string; made?: string; box?: string; prefix?: string } = {}): string {
    const id = newId();
    const made = options.made ?? new Date().toISOString();
    const name = options.name?.trim() || this.newName(made, options.prefix ?? this.prefix);
    if (name) this.#naming.add(name);
    this.transact(() => {
      const stack = new Y.Map<unknown>();
      stack.set('made', made);
      if (name) stack.set('name', name);
      if (options.box && options.box !== FIRST_BOX && this.yBoxes.has(options.box))
        stack.set('box', options.box);
      this.yStacks.set(id, stack);
    });
    return id;
  }

  /**
   * Lays snippets and stacks made in the same change as a stack made by
   * `addStack` into it, in the order given: they have no place on the ground
   * and the stack's box. Not for a stack that holds anything already: what
   * is laid in is ordered from the start.
   */
  layInStack(stack: string, ids: readonly string[]) {
    const into = this.yStacks.get(stack);
    if (!into || !ids.length) return;
    const box = str(into.get('box'));
    const orders = generateNKeysBetween(null, null, ids.length);
    this.transact(() =>
      ids.forEach((id, i) => {
        const part = this.ySnippets.get(id) ?? this.yStacks.get(id);
        if (!part || id === stack) return;
        part.set('in', stack);
        part.set('order', orders[i]);
        part.delete('at');
        if (box) part.set('box', box);
        else part.delete('box');
      }),
    );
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

  /** Deletes snippets, and their links with them. (Stacks are deleted by `deleteStacks`.) */
  deleteSnippets(ids: string[]) {
    this.transact(() => {
      for (const link of linksTouching(this.yLinks, new Set(ids))) this.yLinks.delete(link);
      for (const id of ids) this.ySnippets.delete(id);
    });
  }

  /**
   * Adds to what is known of snippets what was learnt of them after they
   * were made (on a phone, the app a thing was shared from, which comes
   * beside what the inbox holds). Kept, and not undone.
   */
  addKnown(ids: readonly string[], more: Omit<About, 'way'>) {
    this.doc.transact(() => {
      for (const id of ids) {
        const n = this.ySnippets.get(id);
        if (n instanceof Y.Map) n.set('about', aboutOf({ ...aboutOf(n.get('about')), ...more }));
      }
    }, RECORD);
  }

  /**
   * Takes away a text snippet that was made to be written in and was left
   * with nothing written (*Catching on the phone*: one left empty is not
   * kept): no words in its text, no tag, no source, no link, nothing in
   * Snippets that went from it, and its name the one it was made with. Kept,
   * and not undone: nothing was done to undo. Gives whether it was taken away.
   */
  dropUnwritten(id: string, madeAs: string): boolean {
    const n = this.ySnippets.get(id);
    const read = this.snippets.get(id);
    if (!(n instanceof Y.Map) || !read || n.get('kind') !== 'text') return false;
    const body = n.get('body');
    if (!(body instanceof Y.XmlFragment) || !holdsNothing(body)) return false;
    if (read.name !== madeAs || read.tags.length || read.sources.length || read.went.length)
      return false;
    if (linksTouching(this.yLinks, new Set([id])).length) return false;
    this.doc.transact(() => this.ySnippets.delete(id), RECORD);
    return true;
  }

  /**
   * Makes the text of a snippet that is still empty what a document of the
   * editor of the texts holds, as a snippet divided from another is filled.
   * Gives whether it was filled: not where the snippet is not there, or holds
   * something already.
   */
  fillFrom(id: string, doc: PMNode): boolean {
    const fragment = this.fragment(id);
    if (!fragment || !holdsNothing(fragment)) return false;
    this.transact(() => prosemirrorToYXmlFragment(doc, fragment));
    return true;
  }

  /** Names a snippet; with nothing, it has no name, and is shown by how it begins. */
  setName(id: string, name: string) {
    const n = this.ySnippets.get(id);
    if (!n) return;
    const given = name.trim();
    if (given === str(n.get('name'))) return;
    this.transact(() => {
      if (given) n.set('name', given);
      else n.delete('name');
    });
  }

  /** The text of a snippet to put something into: one that holds nothing but empty paragraphs is emptied first. */
  #into(snippet: string): Y.XmlFragment | null {
    const fragment = this.fragment(snippet);
    if (fragment && fragment.length && holdsNothing(fragment)) fragment.delete(0, fragment.length);
    return fragment;
  }

  /** Puts words at the end of a snippet: each line a paragraph of text, taken in a passage where one is given. */
  addText(snippet: string, text: string, passage: string | null = null) {
    this.transact(() => {
      const fragment = this.#into(snippet);
      if (!fragment) return;
      for (const line of text.split(/\r?\n/).filter((l) => l.trim()))
        paragraphWith(fragment, line, passage);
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
    const n = this.ySnippets.get(id);
    if (n?.get('seen') !== false) return;
    this.doc.transact(() => n.delete('seen'), RECORD);
  }

  /** Records what became of a snippet or a stack: kept, and not undone. */
  went(id: string, went: Omit<Went, 'when'>) {
    this.wentAll([[id, went]]);
  }

  /** Records what became of each of several snippets and stacks, in one change: kept, and not undone. */
  wentAll(list: readonly (readonly [string, Omit<Went, 'when'>])[]) {
    const when = nowIso();
    const told = list.flatMap(([id, went]) => {
      const n = this.ySnippets.get(id) ?? this.yStacks.get(id);
      return n ? [[n, went] as const] : [];
    });
    if (!told.length) return;
    this.doc.transact(() => {
      for (const [n, went] of told) {
        let list = n.get('went');
        if (!(list instanceof Y.Array)) {
          list = new Y.Array<unknown>();
          n.set('went', list);
        }
        (list as Y.Array<unknown>).push([plain({ ...went, when })]);
      }
    }, RECORD);
  }

  // =====================================================================
  // Sources
  // =====================================================================

  /** Makes a source and gives its id; the same source again is the one that is there. */
  addSource(source: NewSource): string {
    for (const s of this.sources.values()) if (sameSource(s, source)) return s.id;
    const id = newId();
    this.transact(() => this.ySources.set(id, plain({ ...source, id })));
    return id;
  }

  /** Changes a source: what is given is set, what is given as undefined goes. Its sort stays. */
  changeSource(id: string, change: SourceChange) {
    const before = this.ySources.get(id);
    if (!before || typeof before !== 'object') return;
    const next: Record<string, unknown> = { ...(before as object) };
    for (const [key, value] of Object.entries(change)) {
      if (key === 'id' || key === 'sort') continue;
      if (value === undefined || value === null || value === '') delete next[key];
      else next[key] = value;
    }
    this.transact(() => this.ySources.set(id, next));
  }

  /** The source has been made a reference of the library. */
  madeReference(id: string, reference: string) {
    this.changeSource(id, { reference });
  }

  /** Removes a source that nothing uses; gives whether it was removed. */
  removeSource(id: string): boolean {
    const uses = this.usesOf(id);
    if (uses.passages.length || uses.files.length || uses.snippets.length) return false;
    if (!this.ySources.has(id)) return false;
    this.transact(() => this.ySources.delete(id));
    return true;
  }

  /** What has a source: the passages and the files that came from it, and the snippets of the new shape that keep it. */
  usesOf(source: string): { passages: string[]; files: string[]; snippets: string[] } {
    return {
      passages: [...this.passages.values()].filter((p) => p.source === source).map((p) => p.id),
      files: [...this.files.values()].filter((f) => f.source === source).map((f) => f.hash),
      snippets: [...this.ySnippets]
        .filter(([, n]) => n instanceof Y.Map && sourcesIn(n.get('sources')).includes(source))
        .map(([id]) => id),
    };
  }

  /** The snippets that hold something from a source, the newest first. */
  snippetsOf(source: string): string[] {
    return this.list.filter((n) => n.sources.includes(source)).map((n) => n.id);
  }

  /** The snippets that hold something whose source is, or has been made, a reference of the library, the newest first. */
  snippetsFrom(reference: string): string[] {
    const sources = new Set(
      [...this.sources.values()].filter((s) => s.reference === reference).map((s) => s.id),
    );
    if (!sources.size) return [];
    return this.list
      .filter((n) => n.sources.some((s) => s !== null && sources.has(s)))
      .map((n) => n.id);
  }

  // =====================================================================
  // Passages and files
  // =====================================================================

  /** Keeps words taken in, as they read now, with their source; gives the id of the passage. */
  addPassage(source: string | null, text: string): string {
    const id = newId();
    this.transact(() => this.yPassages.set(id, { source, text, taken: nowIso() }));
    return id;
  }

  setPassageSource(passage: string, source: string | null) {
    const p = this.yPassages.get(passage);
    if (!p || p.source === source) return;
    this.transact(() => this.yPassages.set(passage, { ...p, source }));
  }

  /**
   * Holds a file in the notebook, with its source. A file held already
   * keeps when it was taken, and its source where none is given.
   */
  holdFile(
    file: {
      hash: string;
      name: string;
      extension: string;
      madeFrom?: string | null;
      /** The words read in the image, where they are known as it is held. */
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
   * it shows (as a copy without what it says of itself is), which the
   * notebook then holds with the source and the words read of the one it
   * was made from: one step of undo. What it shows in words stays. Nothing
   * for a snippet that is no image.
   *
   * Where the other image is the one edited (`words: false`), what was read
   * in the first is not carried to it: the words belonged to the image as it
   * was, and are read again where they are wanted. The first image stays in
   * the store, as the file the new one was made from.
   */
  setImage(id: string, image: SnippetImage, { words = true }: { words?: boolean } = {}) {
    const snippet = this.ySnippets.get(id);
    const was = imageOf(snippet?.get('image'));
    const kept = imageOf(image);
    if (!snippet || snippet.get('kind') !== 'image' || !was || !kept || was.hash === kept.hash)
      return;
    const from = this.yFiles.get(was.hash);
    this.transact(() => {
      this.holdFile({ ...kept, madeFrom: was.hash }, from?.source ?? null);
      const held = this.yFiles.get(kept.hash);
      if (words && held && held.text === undefined && from?.text !== undefined)
        this.yFiles.set(kept.hash, plain({ ...held, text: from.text }));
      snippet.set('image', { ...kept, ...(was.alt ? { alt: was.alt } : {}) });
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

  /** The words of a passage stay, and their mark goes: the passage was no taking. One step of undo. */
  ownWords(snippet: string, passage: string) {
    const fragment = this.fragment(snippet);
    if (fragment) this.transact(() => unmark(fragment, passage));
  }

  /** How the words of a passage read now in a snippet: runs joined as the text has them, paragraphs by a line break. */
  readsNow(snippet: string, passage: string): string {
    const fragment = this.fragment(snippet);
    return fragment ? readsNow(fragment, passage) : '';
  }

  /** Whether the words of a passage in a snippet read otherwise than when they were taken, whitespace at the ends apart. */
  changedSince(snippet: string, passage: string): boolean {
    const p = this.passages.get(passage);
    if (!p) return false;
    return this.readsNow(snippet, passage).trim() !== p.text.trim();
  }

  /** The words of a passage in a snippet read again as when they were taken. One step of undo; gives whether there were any. */
  bringBack(snippet: string, passage: string): boolean {
    const fragment = this.fragment(snippet);
    const p = this.passages.get(passage);
    if (!fragment || !p) return false;
    return this.transact(() => bringBack(fragment, passage, p.text));
  }

  /**
   * How the text of a snippet reads now, as a first reading is kept: its
   * words plain, paragraphs by a line break, empty ones left out.
   */
  readsNowPlain(id: string): string {
    const snippet = this.snippets.get(id);
    if (!snippet) return '';
    return snippet.pieces
      .flatMap((p) => (p.kind === 'file' ? [] : p.blocks.map((b) => blocksText([b]))))
      .filter((line) => line.trim())
      .join('\n');
  }

  /**
   * Whether a text snippet of the new shape reads otherwise now than when it
   * was collected (`first`), whitespace at the ends apart. Not where it has
   * no first reading.
   */
  changedFromFirst(id: string): boolean {
    const first = this.snippets.get(id)?.first;
    if (first === null || first === undefined || !this.isShaped(id)) return false;
    return this.readsNowPlain(id).trim() !== first.trim();
  }

  /**
   * Bring back: the text of a snippet made the paragraphs of its first
   * reading again. One step of undo; gives whether it had one.
   */
  bringBackFirst(id: string): boolean {
    const first = this.snippets.get(id)?.first;
    const fragment = this.fragment(id);
    if (first === null || first === undefined || !fragment || !this.isShaped(id)) return false;
    this.checkpoint();
    this.transact(() => {
      fragment.delete(0, fragment.length);
      const lines = first.split(/\r?\n/).filter((line) => line.trim());
      for (const line of lines.length ? lines : ['']) paragraphWith(fragment, line, null);
    });
    this.checkpoint();
    return true;
  }

  // =====================================================================
  // Changing and undoing
  // =====================================================================

  transact<T>(change: () => T): T {
    return this.doc.transact(change, LOCAL);
  }

  /** What is changed after this is a step of undo of its own, apart from what was changed before. */
  checkpoint() {
    this.undoManager.stopCapturing();
  }

  undo() {
    this.undoManager.undo();
  }

  redo() {
    this.undoManager.redo();
  }
}

Object.assign(
  Notebook.prototype,
  boxChanges,
  placeChanges,
  tagChanges,
  snippetLinkChanges,
  joinChanges,
  startChanges,
  stackChanges,
);
