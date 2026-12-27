/**
 * The notebook that was there before Snippets, one document outside all
 * projects, and its reading. It is read once, to be converted
 * (`converting.ts`), and never written: what makes and changes something
 * here makes the notebooks of the tests, as they lie on the writers' disks.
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
 * What is known of boxes, places, links and stacks stands in modules of its
 * own beside this, whose changes are taken in below.
 */

import { SvelteMap } from 'svelte/reactivity';
import * as Y from 'yjs';
import { widthFor } from '$lib/project/model/picture-width';
import { LOAD, LOCAL, WINDOW, nowIso, str } from '$lib/project/model/origins';
import { aboutOf, PAGE_SAYS, sameSource, sourceOf, sourcesIn } from '$lib/project/model/sources';
import type { LinkRecord } from '$lib/project/model/types';
import { newId } from '$lib/util/id';
import { raiseForm } from '$lib/project/model/form';
import { boxChanges, boxesOf, FIRST_BOX, receivingOf } from './boxes';
import { linksOf, snippetLinkChanges } from './links';
import { nameFor, Names } from '$lib/project/model/names';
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
import { startsOf } from './starts';
import { cleanTag, TagCounts, tagsIn } from './tags';
import type {
  About,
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
  StackRecord,
  StartRecord,
  TagCount,
  ToFile,
  Went,
} from './types';
import { wentsOf } from './went';

/**
 * The form of the texts a document of Snippets is of once a snippet of the
 * new shape is in it (`project/model/form.ts`): what an earlier version must not do
 * is write notes of the old shape into it, or read its snippets as notes.
 */
export const SNIPPETS_FORM = 3;

/** Origin of what the notebook records of itself: what became of a piece, and a file a snippet was found to hold. */
const RECORD = 'record';

export { aboutOf, PAGE_SAYS };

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
        alt: image.alt ?? '',
        width: widthFor(image),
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
  /** Its id, where it is given one made of what it came of; else a new one. Read by the tree of Snippets alone. */
  id?: string;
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
type SnippetLinkChanges = typeof snippetLinkChanges;
type StackChanges = typeof stackChanges;

/** What changes boxes, places, links and stacks, in modules beside this: its methods, which it takes in below. */
export interface Notebook extends BoxChanges, PlaceChanges, SnippetLinkChanges, StackChanges {}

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

  constructor() {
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
      if (arrived.length) this.#reshape(arrived);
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
  }

  // =====================================================================
  // Loading
  // =====================================================================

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
    // Notes of the old shape are brought to the new before the notebook is read.
    this.#reshape(oldNotes(this.ySnippets));
    this.#readAll();
    // A file a snippet holds that the notebook does not know of, as where it
    // was left unwritten, is known from now on.
    this.#enterFiles(new Set(this.ySnippets.keys()));
  }

  // =====================================================================
  // The rule of reading (`reshape.ts`)
  // =====================================================================

  /**
   * Brings notes to the new shape, those that are still of the old: the form
   * of the document raised first, in a change of its own, then all of them
   * in one change.
   */
  #reshape(ids: string[]) {
    const old = ids.filter((id) => isOldShape(this.ySnippets.get(id)));
    if (!old.length) return;
    raiseForm(this.doc, SNIPPETS_FORM);
    this.doc.transact(() => {
      reshapeNotes(old, {
        snippets: this.ySnippets,
        stacks: this.yStacks,
        passages: this.yPassages as Y.Map<unknown>,
        files: this.yFiles as Y.Map<unknown>,
        toFiles: this.yToFiles,
      });
    }, RECORD);
  }

  /** Lets go of the document. */
  close() {
    this.doc.destroy();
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

  // =====================================================================
  // Passages and files
  // =====================================================================

  /** Keeps words taken in, as they read now, with their source; gives the id of the passage. */
  addPassage(source: string | null, text: string): string {
    const id = newId();
    this.transact(() => this.yPassages.set(id, { source, text, taken: nowIso() }));
    return id;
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

  // =====================================================================
  // Changing
  // =====================================================================

  transact<T>(change: () => T): T {
    return this.doc.transact(change, LOCAL);
  }
}

Object.assign(Notebook.prototype, boxChanges, placeChanges, snippetLinkChanges, stackChanges);
