/**
 * A project: the shared document, and its reactive reading.
 *
 * What changes it is in files of their own, whose methods the project takes
 * in (`changing/`): its elements, what it keeps of references, and
 * associations. It is one tree, with the project's own element at the top;
 * `migrate.ts` brings a document written before into that shape. Who else has it open is told by `presence.svelte.ts`; it is
 * written to disk by `saving.svelte.ts`; the people of its full history are
 * kept by `people.ts`.
 *
 * Nothing outside these writes to the document, except the editors, which
 * write the text of elements through y-prosemirror.
 */

import { newTextLanguage, t, term } from '$lib/i18n';
import { EarlierForm, holdsOldShape } from './form';
import type { Bound, When } from './solve';
import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { ThreadMap } from './threads';
import * as Y from 'yjs';
import { ySyncPluginKey } from 'y-prosemirror';
import type { Awareness } from 'y-protocols/awareness';
import { chatChanges, chatMessagesOf, chatReactionOf, chatReaderOf } from './changing/chat';
import { commentChanges } from './changing/comments';
import { kindChanges } from './changing/kinds';
import { elementChanges, elementOf } from './changing/elements';
import { linkChanges, readLink } from './changing/links';
import { family, passageKindChanges } from './changing/passage-kinds';
import { numberingChanges } from './changing/numberings';
import { isOfNumbering, isOrderOfOthers, numberingsKept, turnedOffIn } from './numberings-kept';
import { captionChanges } from './changing/captions';
import { referenceChanges } from './changing/references';
import { sourceChanges } from './changing/sources';
import { fileChanges } from './changing/files';
import { heldFileOf, type HeldFile } from './files';
import { textChanges } from './changing/texts';
import { thingChanges } from './changing/things';
import {
  changedBy,
  stoodAt,
  undoneAt,
  type Changed,
  type Popped,
  type Selected,
  type Undone,
} from './undone';
import { placesOf, surfaceChanges } from './changing/surface';
import { aboutOf, sourceOf, sourcesIn, type Source } from './sources';
import { cleanStyle, styleChanges, type HeldStyle } from './changing/styles';
import { cleanFont, fontChanges } from './changing/fonts';
import type { CarriedFont, CarriedProfile } from '$lib/api/pages';
import { cleanProfile, profileChanges } from './changing/profiles';
import { designChanges, isOfPages } from './changing/designs';
import { groundImagesIn, type GroundImage } from './changing/grounds';
import { inBoxesChanges } from './changing/in-boxes';
import { HELD_TYPE, heldTypeChanges, heldTypeOf, type HeldType } from './changing/held-types';
import {
  FONT_CARRIED,
  PROFILE_CARRIED,
  HISTORY,
  LOAD,
  LOCAL,
  REFERENCE_COPY,
  STYLE_COPY,
  str,
  TIDY,
  TYPE_HELD,
  WHENCE,
  WINDOW,
  type YNode,
} from './origins';
import {
  apart,
  ELEMENT_KEYS,
  emptyKept,
  FILE_KEYS,
  HERE,
  keptIsEmpty,
  readKept,
  type Kept,
  type KeptElement,
  type KeptFile,
} from './whence';
import { beforeClose } from '$lib/ui/closing';
import { People, type Me } from './people';
import { followWords, renewPlaces } from './renewed';
import { Presence, type Other } from './presence.svelte';
import {
  Saving,
  type Follower,
  type Persistence,
  type SaveStatus,
  type Summary,
} from './saving.svelte';
import { Copying } from './copying';
import { REQUIRED, requiredOtherwise, type CompositionChanges, type Required } from './composition';
import { migrate, needsMigration } from './migrate';
import { Naming, ONE_STEP } from './naming';
import { fingerprintOf } from './fingerprint';
import {
  BodyReading,
  inlineText,
  readBody,
  readingBy,
  readTitle,
  titleHtml,
  type BodyFacts,
} from './text';
import type { Block } from '$lib/api/text';
import { kindsAt } from './document-kinds';
import { isOfMarks } from './table-parts';
import { buildTree, pathTo, viewOf, type FlatNode, type Tree } from './tree';
import {
  OWN_SETTINGS,
  PROJECT,
  STATUSES,
  type ChatMessage,
  type ChatReaction,
  type ChatReader,
  type DocumentSettings,
  type KindRecord,
  type Note,
  type TimelineSettings,
  type LinkRecord,
  type NodeRecord,
  type PassageKindRecord,
  type Position,
  type PrintAsked,
  type RefRecord,
  type Thread,
} from './types';
import type { Person } from '$lib/api/people';

export { HISTORY, LOAD, LOCAL, TIDY } from './origins';
export type { Me } from './people';
export type { Other } from './presence.svelte';
export type { Follower, Persistence, SaveStatus, Summary } from './saving.svelte';

/** How the full history of a project is kept: in the document, so that every copy keeps it alike. */
export interface HistorySettings {
  on: boolean;
  /** After how many weeks the changes of each hour are merged into one. */
  hourly: number;
  /** After how many months the changes of each day are merged into one. */
  daily: number;
}

export const HISTORY_GIVEN: HistorySettings = { on: false, hourly: 4, daily: 6 };

/**
 * Whether something in a piece of text, or in an element, was written or set
 * by someone else than `me`, and is still there.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function holdsWorkOfOthers(type: Y.AbstractType<any>, me: number): boolean {
  const holds = (item: Y.Item) =>
    !item.deleted &&
    (item.id.client !== me ||
      (item.content instanceof Y.ContentType && holdsWorkOfOthers(item.content.type, me)));
  for (let item = type._start; item !== null; item = item.right) if (holds(item)) return true;
  // What a map holds by name: the parts of an element, and the attributes of a paragraph.
  for (const item of type._map.values()) if (holds(item)) return true;
  return false;
}

/** The text of an element as it was read, its facts, the stamp it is known by, and what of the kinds it was read by (`readingBy`). */
interface ReadText {
  blocks: Block[];
  facts: BodyFacts;
  stamp: string;
  by: string;
}

/** When an element is, as the document holds it; nothing where it says nothing that can be read. */
/** A record of the document as an object; an empty one where it is none. */
function recordIn(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Collects what was deleted in a document and is no longer kept for undo:
 * its content is gone from it, and from what is sent of it. Yjs collects at
 * the end of each change only what that change deleted.
 */
export function collectDeleted(doc: Y.Doc) {
  Y.tryGc(Y.createDeleteSetFromStructStore(doc.store), doc.store, doc.gcFilter);
}

function readWhen(value: unknown): When | null {
  if (!value || typeof value !== 'object') return null;
  const given = value as { start?: unknown; end?: unknown };
  const bound = (b: unknown): Bound | null => {
    if (!b || typeof b !== 'object') return null;
    const { at, after, before, during, approx, margin } = b as Record<string, unknown>;
    const out: Bound = {};
    if (typeof at === 'string' && at.trim()) {
      out.at = at.trim();
      if (typeof margin === 'string' && margin.trim()) out.margin = margin.trim();
    } else {
      if (typeof after === 'string' && after) out.after = after;
      if (typeof before === 'string' && before) out.before = before;
      if (typeof during === 'string' && during) out.during = during;
    }
    if (approx === true) out.approx = true;
    return out;
  };
  const start = bound(given.start);
  if (!start) return null;
  const end = given.end ? bound(given.end) : null;
  return end ? { start, end } : { start };
}

/** A record of settings as the document holds it: an object, or nothing. */
function readRecord<T extends object>(value: unknown): T {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as T) : ({} as T);
}

/** What is said of an element as a document, with what its files were made for, which stands by itself (`keepPrint`). */
function readDocument(n: YNode): DocumentSettings {
  const document = readRecord<DocumentSettings>(n.get('document'));
  const print = n.get('print') as PrintAsked | undefined;
  return print ? { ...document, print } : document;
}

type ElementChanges = typeof elementChanges;
type CaptionChanges = typeof captionChanges;
type ReferenceChanges = typeof referenceChanges;
type SourceChanges = typeof sourceChanges;
type FileChanges = typeof fileChanges;
type TextChanges = typeof textChanges;
type ThingChanges = typeof thingChanges;
type SurfaceChanges = typeof surfaceChanges;
type LinkChanges = typeof linkChanges;
type CommentChanges = typeof commentChanges;
type ChatChanges = typeof chatChanges;
type KindChanges = typeof kindChanges;
type PassageKindChanges = typeof passageKindChanges;
type NumberingChanges = typeof numberingChanges;
type HeldTypeChanges = typeof heldTypeChanges;
type DesignSaid = typeof designChanges;
type StyleChanges = typeof styleChanges;
type FontChanges = typeof fontChanges;
type ProfileChanges = typeof profileChanges;
type InBoxes = typeof inBoxesChanges;

/** Tags as the document holds them: words, each once, sorted as words are sorted. */
function tagsOf(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out = [...new Set(value.filter((v): v is string => typeof v === 'string' && !!v.trim()))];
  return out.sort((a, b) => a.localeCompare(b));
}

/** The size of a card as the document holds it: each a whole number of pixels above nought, or none. */
function cardOf(value: unknown): NodeRecord['card'] {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const size = (n: unknown) =>
    typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  return { width: size(v.width), height: size(v.height) };
}

/** Whether a card is expanded and the size it then has, as the document holds it. */
function expandedOf(value: unknown): NodeRecord['expanded'] {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  return { on: v.on === true, ...cardOf(v) };
}

/** What changes a project, in `changing/`: its methods, which it takes in below. */
export interface Project
  extends
    ElementChanges,
    CaptionChanges,
    ReferenceChanges,
    SourceChanges,
    FileChanges,
    TextChanges,
    ThingChanges,
    SurfaceChanges,
    LinkChanges,
    CommentChanges,
    ChatChanges,
    KindChanges,
    PassageKindChanges,
    NumberingChanges,
    HeldTypeChanges,
    DesignSaid,
    StyleChanges,
    FontChanges,
    ProfileChanges,
    InBoxes {}

export class Project {
  readonly doc: Y.Doc;
  readonly yMeta: Y.Map<unknown>;
  readonly yNodes: Y.Map<YNode>;
  readonly yLinks: Y.Map<YNode>;
  readonly yRefs: Y.Map<RefRecord>;
  /** Where elements came from, each source once, by its id. See `changing/sources.ts`. */
  readonly ySources: Y.Map<unknown>;
  /** What is known of the files the elements hold, each once, by its hash. See `changing/files.ts`. */
  readonly yFiles: Y.Map<unknown>;
  /** What is written about the works cited, for this project: by the id of the reference. */
  readonly yNotes: Y.Map<Y.Text>;
  /**
   * Words whose spelling is not to be checked in this project, as they
   * were written: a set, which is the same for all it is shared with.
   */
  readonly yIgnored: Y.Map<true>;
  /** How the full history is kept: see `HistorySettings`. */
  readonly yHistory: Y.Map<unknown>;
  /** The comments: threads by their id, each on an element. See `changing/comments.ts`. */
  readonly yComments: Y.Map<Y.Map<unknown>>;
  /**
   * The chat: its messages as plain objects, the oldest first.
   * See `changing/chat.ts`. Not in the scope of undo.
   */
  readonly yChat: Y.Array<ChatMessage>;
  /**
   * Who has read the chat, and how far: by the id of the person, their name,
   * the message they read last and when. Not in the scope of undo.
   */
  readonly yChatRead: Y.Map<unknown>;
  /**
   * The reactions to the messages of the chat: one entry for each person's
   * one emoji on one message, by `reactionKey`. Not in the
   * scope of undo.
   */
  readonly yChatReactions: Y.Map<unknown>;
  /** The kinds of elements, by their id. See `changing/kinds.ts`. */
  readonly yKinds: Y.Map<Y.Map<unknown>>;
  /** The kinds of paragraph and of words of the writer's own, by their id. See `changing/passage-kinds.ts`. */
  readonly yPassageKinds: Y.Map<Y.Map<unknown>>;
  /**
   * The reference styles the project holds, as plain records by their id.
   * See `changing/styles.ts`. Not in the scope of undo.
   */
  readonly yStyles: Y.Map<unknown>;
  /** The fonts the project carries, as plain records by the hashes of their files. See `changing/fonts.ts`. Not in the scope of undo. */
  readonly yFonts: Y.Map<unknown>;
  /**
   * What the writer said of carrying a font whose maker does not let it be
   * handed on, or that is large: carried or left out, by the name of the font
   * as two are compared. See `changing/fonts.ts`. Not in the scope of undo.
   */
  readonly yFontsChosen: Y.Map<unknown>;
  readonly yProfiles: Y.Map<unknown>;
  /**
   * The people of a project whose history is on, as Yjs's
   * `PermanentUserData` keeps them: by person, the copies that are theirs
   * (`ids`) and what they deleted (`ds`); and their name.
   */
  readonly yUsers: Y.Map<Y.Map<unknown>>;
  readonly undoManager: Y.UndoManager;
  /** The element that was just made and is given its name: the two are one step of undo. */
  readonly naming: Naming;

  // ---- what the interface reads ----
  /** The name of the project: that of its element (`PROJECT`), as plain text. */
  name = $state('');
  readonly nodes = new SvelteMap<string, NodeRecord>();
  links = $state.raw<LinkRecord[]>([]);
  readonly refs = new SvelteMap<string, RefRecord>();
  /** The sources of the elements, by their id, as this version reads them. */
  readonly sources = new SvelteMap<string, Source>();
  /** What is known of the files the elements hold, by their hash. */
  readonly files = new SvelteMap<string, HeldFile>();
  /** The notes on references that belong to this project. Those without text are not among them. */
  readonly notes = new SvelteMap<string, string>();
  /** The words ignored in this project by spelling. A new set whenever they change. */
  ignored = $state.raw<ReadonlySet<string>>(new Set());
  /** The comments, by the id of the thread. A thread is made anew whenever it changes. */
  readonly comments = new ThreadMap();
  /** The messages of the chat, the oldest first: a new list whenever the chat changes. */
  chat = $state.raw<ChatMessage[]>([]);
  /** Who has read the chat, and how far: a new list whenever that changes. */
  chatReaders = $state.raw<ChatReader[]>([]);
  /** The reactions to the messages of the chat, in the order they were given: a new list whenever they change. */
  chatReactions = $state.raw<ChatReaction[]>([]);
  /** The kinds of elements, in their order. */
  kinds = $state.raw<KindRecord[]>([]);
  /** The kinds of paragraph and of words of the writer's own, in their order. */
  passageKinds = $state.raw<PassageKindRecord[]>([]);
  /** The reference styles the project holds, by their ids. */
  styles = $state.raw<HeldStyle[]>([]);
  /** The files of fonts the project carries, by their hashes. */
  fonts = $state.raw<CarriedFont[]>([]);
  /** What the writer said of carrying fonts, by their names as two are compared: carried, or left out. */
  fontsChosen = $state.raw<ReadonlyMap<string, boolean>>(new Map());
  /** The files of profiles of printing presses the project carries, by their hashes. */
  profiles = $state.raw<CarriedProfile[]>([]);
  /** Rises when the shape of any tree changes. */
  structure = $state(0);
  /**
   * Rises when what an element says of its document (its type, its title
   * and the rest), what it is set as, whether it is printed or the type it holds changes, when elements come or go,
   * and when the shape of the tree changes: and not when a text is written.
   * What watches every element's document follows it, and reads the
   * elements without following them (`documentElements`).
   */
  documentsSaid = $state(0);
  /**
   * Rises when what an element says of its pages or of its numberings changes, whoever changed
   * it, and when something is said by hand of a number, and not when a text is written: what is asked of the pages is seen
   * on them at once.
   */
  pagesChanged = $state(0);
  /**
   * Rises when an element is given another place in the diagram, or is
   * folded or unfolded there, and not when a text is written: what lays the
   * diagram out follows it, with the shape of the tree.
   */
  arranged = $state(0);
  /** Rises with every change to the project, whoever made it. */
  revision = $state(0);
  canUndo = $state(false);
  canRedo = $state(false);
  /** How the full history is kept. */
  history = $state.raw<HistorySettings>(HISTORY_GIVEN);
  /**
   * Whether where things came from stays with each writer, and does not go
   * to the others the project is shared with: then it is kept here, and no
   * change of one's own writes it into the document (`whence.ts`).
   */
  whenceHere = $state(false);

  readonly #presence: Presence;
  readonly #saving: Saving;
  readonly #persistence: Persistence | null;
  /** Where things came from, kept here where it does not follow the project (`whence.ts`). */
  #kept: Kept = emptyKept();
  /** What of it is being written to disk: each save after the one before. */
  #keeping: Promise<void> = Promise.resolve();
  /** How deep in changes of one's own: what they wrote is held back when the outermost ends. */
  #depth = 0;
  /** What a change held back, which the undo is not to keep: see `#holdBack`. */
  #released: Y.Item[] = [];
  readonly #people: People;
  /** The readable copy in the project's folder, where it has one: see `copying.ts`. */
  readonly #copy: Copying | null;
  /** Those who are told that the project has changed: see `onChange`. */
  #listeners = new Set<() => void>();
  /** Those who go where an undo or a redo changed something: see `onUndone`. */
  #goers = new Set<(undone: Undone) => void>();
  /** Whether what was on disk has been read. */
  #loaded = false;
  #trees = new Map<string, { structure: number; tree: Tree }>();
  #closed = false;
  /** Takes back what is done before the window closes: see `#writeBeforeClose`. */
  readonly #releaseClose: (() => void) | null;

  constructor(persistence: Persistence | null = null) {
    this.#persistence = persistence;
    this.doc = new Y.Doc();
    this.yMeta = this.doc.getMap('meta');
    this.yNodes = this.doc.getMap('nodes');
    this.yLinks = this.doc.getMap('links');
    this.yRefs = this.doc.getMap('refs');
    this.ySources = this.doc.getMap('sources');
    this.yFiles = this.doc.getMap('files');
    this.yNotes = this.doc.getMap('notes');
    this.yIgnored = this.doc.getMap('ignored');
    this.yHistory = this.doc.getMap('history');
    this.yComments = this.doc.getMap('comments');
    this.yChat = this.doc.getArray('chat');
    this.yChatRead = this.doc.getMap('chatRead');
    this.yChatReactions = this.doc.getMap('chatReactions');
    this.yKinds = this.doc.getMap('kinds');
    this.yPassageKinds = this.doc.getMap('passageKinds');
    this.yStyles = this.doc.getMap('styles');
    this.yFonts = this.doc.getMap('fonts');
    this.yFontsChosen = this.doc.getMap('fontsChosen');
    this.yProfiles = this.doc.getMap('profiles');
    this.yUsers = this.doc.getMap('users');
    this.#presence = new Presence(this.doc);
    this.#people = new People(this.doc, this.yUsers, () => this.history.on);
    const readable = persistence?.readable?.bind(persistence);
    this.#copy = readable
      ? new Copying(() => readable(this), 'the readable copy of the project')
      : null;
    this.#saving = new Saving(persistence, {
      doc: this.doc,
      summary: () => this.summary(),
      keepsHistory: () => this.history.on,
      beforeBatch: () => this.#people.noteDeleted(),
      beforeState: () => this.#people.tidy(),
      afterState: () => this.#copy?.schedule(),
    });
    this.#releaseClose = persistence ? beforeClose(() => this.#writeBeforeClose(), 'first') : null;

    // Undo follows every part of the project that a change of one's own may
    // touch, so that it takes back the whole of a change: a kind
    // deleted comes back as a kind, not only as a name on its elements, and
    // an element removed comes back with its comments. What is changed there
    // that is not to be undone has an origin of its own (see `origins.ts`).
    // The chat is not among them, nor who has read it, nor the reactions to
    // it: no change of one's own to the work touches them, and nothing in
    // them is undone.
    this.undoManager = new Y.UndoManager(
      [this.yMeta, this.yNodes, this.yLinks, this.yKinds, this.yPassageKinds, this.yComments],
      {
        trackedOrigins: new Set<unknown>([LOCAL, ySyncPluginKey]),
        captureTimeout: ONE_STEP,
        // Taking back a paragraph or an element one began must not take with it
        // what another has written in it since: then only one's own words go.
        // So with a kind, a link, a thread or a numbering another has changed since.
        deleteFilter: (item) => {
          const me = this.doc.clientID;
          const node = elementOf(this, item);
          if (node) return !holdsWorkOfOthers(node, me);
          // Taken away once more by a redo, it goes as it went the first time.
          if (isOrderOfOthers(item, me) && !this.undoManager.redoing) return false;
          return (
            !(item.content instanceof Y.ContentType) || !holdsWorkOfOthers(item.content.type, me)
          );
        },
      },
    );
    const stacks = () => {
      this.canUndo = this.undoManager.undoStack.length > 0;
      this.canRedo = this.undoManager.redoStack.length > 0;
    };
    this.undoManager.on('stack-item-added', stacks);
    let changed: Changed | null = null;
    this.undoManager.on('stack-item-popped', (popped: Popped) => {
      stacks();
      renewPlaces(this);
      const stood = stoodAt(this.undoManager, popped);
      if (changed) this.#undone(stood, changed);
      changed = null;
    });
    this.undoManager.on('stack-cleared', stacks);
    this.naming = new Naming(
      this.undoManager,
      (id) => readTitle(this.fragment(id, 'title') ?? undefined).length > 0,
    );
    this.doc.on('afterTransaction', (change: Y.Transaction) => {
      followWords(this, change);
      if (change.origin !== this.undoManager) return;
      // A step that found nothing to do, since another has changed it, is gone and is told by no `stack-item-popped`.
      stacks();
      if (this.#goers.size) changed = changedBy(this, change);
    });

    this.yMeta.observe(() => this.#readMeta());
    this.yLinks.observeDeep(() => this.#readLinks());
    this.yRefs.observe((event) => {
      for (const key of event.keysChanged) {
        const value = this.yRefs.get(key);
        if (value) this.refs.set(key, value);
        else this.refs.delete(key);
      }
    });
    this.ySources.observe((event) => {
      for (const key of event.keysChanged) this.#readSource(key);
    });
    this.yFiles.observe((event) => {
      for (const key of event.keysChanged) this.#readFile(key);
    });
    this.yNodes.observeDeep((events) => this.#nodesChanged(events));
    this.yNotes.observeDeep(() => this.#readNotes());
    this.yIgnored.observe(() => this.#readIgnored());
    this.yHistory.observe(() => this.#readHistory());
    this.yKinds.observeDeep(() => this.#readKinds());
    this.yPassageKinds.observeDeep(() => this.#readPassageKinds());
    this.yStyles.observe(() => this.#readStyles());
    this.yFonts.observe(() => this.#readFonts());
    this.yFontsChosen.observe(() => this.#readFontsChosen());
    this.yProfiles.observe(() => this.#readProfiles());
    // Read when the chat changes, and only then: never on a keystroke in the text.
    this.yChat.observe(() => this.#readChat());
    this.yChatRead.observe(() => this.#readChatReaders());
    this.yChatReactions.observe(() => this.#readChatReactions());
    this.yComments.observeDeep((events) => {
      const touched = new Set<string>();
      for (const event of events) {
        if (event.target === this.yComments) {
          for (const key of (event as Y.YMapEvent<unknown>).keysChanged) touched.add(key);
        } else if (typeof event.path[0] === 'string') touched.add(event.path[0]);
      }
      for (const id of touched) this.#readThread(id);
    });

    this.doc.on(
      'update',
      (update: Uint8Array, origin: unknown, _doc: Y.Doc, transaction: Y.Transaction) => {
        if (origin === LOAD || this.#closed) return;
        this.revision++;
        for (const heard of this.#listeners) heard();
        // What another window wrote, that window saved.
        if (origin === WINDOW) return;
        // What came from another copy is applied as a change that is not local.
        // What the program writes by itself, who is who in the history and
        // what is put in order when a project is read, is none of the
        // writer's writing: the writer's other computers are told so.
        this.#saving.change(
          update,
          transaction.local,
          origin === HISTORY ||
            origin === TIDY ||
            origin === STYLE_COPY ||
            origin === REFERENCE_COPY ||
            origin === TYPE_HELD ||
            origin === FONT_CARRIED ||
            origin === PROFILE_CARRIED,
        );
      },
    );
    // What a change held back of where things came from is not kept by the
    // undo, which keeps whatever a change of one's own deletes, even what it
    // wrote itself: so it is collected at the end of the change, before what
    // is sent of it is made. Heard after the undo has kept it.
    this.doc.on('afterTransaction', () => {
      if (!this.#released.length) return;
      for (const item of this.#released) item.keep = false;
      this.#released = [];
    });
    // Who deleted what is kept, while the history is on: Yjs does not say it.
    this.doc.on('afterTransaction', (transaction: Y.Transaction) => {
      if (
        this.history.on &&
        transaction.local &&
        transaction.origin !== LOAD &&
        transaction.deleteSet.clients.size
      )
        this.#people.deleted(transaction.deleteSet);
    });
  }

  // ---- who else has the project open: see `Presence` ----

  /**
   * Who is here, and where. It is there for every project, shared or not, so
   * that the editors need not be made anew when a project is shared; it says
   * nothing of this user until `present` has been called.
   */
  get awareness(): Awareness {
    return this.#presence.awareness;
  }

  /** The others who have the project open, while it is shared. */
  get others(): Other[] {
    return this.#presence.others;
  }

  /** Those of the others who are at an element. */
  othersAt(node: string): Other[] {
    return this.#presence.othersAt(node);
  }

  /** Tells the others who this is; or, with nothing, no longer tells them. */
  present(user: { name: string; color: string; member: string | null } | null) {
    this.#presence.present(user);
  }

  /** Tells the others which element this user is at. */
  at(node: string | null) {
    this.#presence.at(node);
  }

  // ---- how the project is written: see `Saving` ----

  get status(): SaveStatus {
    return this.#saving.status;
  }

  get saveError(): string | null {
    return this.#saving.saveError;
  }

  /** Writes the changes not yet written to the log. */
  flush(): Promise<void> {
    return this.#saving.flush();
  }

  /** Whether something written in it is not on disk yet. */
  get unwritten(): boolean {
    return this.#saving.unwritten;
  }

  /**
   * Writes to the log all that is not on disk yet, and fails where it cannot
   * be written: what failed is kept, and is tried again.
   */
  written(): Promise<void> {
    return this.#saving.written();
  }

  /**
   * Before the window closes, first of all: the changes not yet written
   * are appended to the log, which is quick, before the whole state is
   * written by whoever closes the project, which may take long. Fails when
   * they could not be written, so that the window stays open and says so.
   */
  async #writeBeforeClose(): Promise<void> {
    if (!this.#closed) await this.written();
  }

  /** Follows the changes as they are made, until the function returned is called. */
  follow(follower: Follower): () => void {
    return this.#saving.follow(follower);
  }

  /** Writes the whole document as one state, and empties the log; with `always`, even when nothing was written since. */
  snapshot(always = false): Promise<void> {
    return this.#saving.snapshot(always);
  }

  // ---- who works here: see `People` ----

  get me(): Me | null {
    return this.#people.me;
  }

  /**
   * Says who works here. While the history is on, the project keeps them
   * among its people, with their name as it is now.
   */
  setMe(me: Me | null) {
    this.#people.setMe(me);
  }

  // =====================================================================
  // Loading and saving
  // =====================================================================

  /** Applies what was read from disk. A document that this version cannot read is refused, and nothing is written of it. */
  load(state: Uint8Array | null, updates: Uint8Array[]) {
    this.doc.transact(() => {
      if (state) Y.applyUpdate(this.doc, state, LOAD);
      for (const u of updates) {
        try {
          Y.applyUpdate(this.doc, u, LOAD);
        } catch (error) {
          console.error('a stored change could not be applied', error);
        }
      }
    }, LOAD);
    if (holdsOldShape(this.doc)) throw new EarlierForm(t('project-earlier'));
    this.#sweep();
    this.#readAll();
    this.#loaded = true;
    this.undoManager.clear();
    this.#saving.loaded(updates);
  }

  /**
   * A project begins with its own element, named `name`; one written before
   * a project was one tree, as maps with a centre each and loose elements beside, is
   * brought into one tree. Done once, saved but not undone; nothing happens
   * to a project that is in shape. Not for a joined project that has not
   * arrived yet: its element is on its way. A project that begins now, with
   * nothing in it, has `author` for its author, where one is given: the
   * writer, as the settings name them. Returns whether anything was done.
   */
  begin(name: string, author?: Person | null): boolean {
    if (!needsMigration(this.doc)) return false;
    this.doc.transact(() => migrate(this.doc, name, newTextLanguage(), term, author), TIDY);
    return true;
  }

  /**
   * Threads of comments on elements that are gone, by undo or by another,
   * go with them. Only where the element is known to have been deleted, not
   * where it has only not arrived yet.
   */
  #sweep() {
    const stale: string[] = [];
    for (const [id, thread] of this.yComments) {
      const element = str(thread.get('element'));
      if (!this.yNodes.has(element) && this.yNodes._map.get(element)?.deleted) stale.push(id);
    }
    if (stale.length)
      this.doc.transact(() => {
        for (const id of stale) this.yComments.delete(id);
      }, TIDY);
  }

  #readAll() {
    this.#readMeta();
    this.#readLinks();
    // The kinds of the writer's own first: what is read of the texts may need them.
    this.#readPassageKinds();
    this.nodes.clear();
    this.#ofPages.clear();
    this.#typeset.clear();
    // Raised first, as where elements are changed: a text is read by the kinds of its document.
    this.structure++;
    this.documentsSaid++;
    for (const id of this.yNodes.keys()) this.#readNode(id);
    this.#readByKinds(true);
    this.refs.clear();
    for (const [id, value] of this.yRefs) this.refs.set(id, value);
    this.sources.clear();
    for (const id of new Set([...this.ySources.keys(), ...Object.keys(this.#kept.sources)]))
      this.#readSource(id);
    this.files.clear();
    for (const hash of this.yFiles.keys()) this.#readFile(hash);
    this.#readNotes();
    this.#readIgnored();
    this.#readHistory();
    this.comments.clear();
    for (const id of this.yComments.keys()) this.#readThread(id);
    this.#readKinds();
    this.#readStyles();
    this.#readFonts();
    this.#readFontsChosen();
    this.#readProfiles();
    this.#readChat();
    this.#readChatReaders();
    this.#readChatReactions();
  }

  #readChat() {
    this.chat = chatMessagesOf(this.yChat.toArray());
  }

  #readChatReaders() {
    const readers: ChatReader[] = [];
    for (const [id, value] of this.yChatRead) {
      const reader = chatReaderOf(id, value);
      if (reader) readers.push(reader);
    }
    this.chatReaders = readers;
  }

  #readChatReactions() {
    const reactions: ChatReaction[] = [];
    for (const [key, value] of this.yChatReactions) {
      const reaction = chatReactionOf(key, value);
      if (reaction) reactions.push(reaction);
    }
    reactions.sort((a, b) => (a.when < b.when ? -1 : a.when > b.when ? 1 : 0));
    this.chatReactions = reactions;
  }

  #readKinds() {
    const list: KindRecord[] = [];
    for (const [id, k] of this.yKinds) {
      if (!(k instanceof Y.Map)) continue;
      const begins = str(k.get('begins'));
      list.push({
        id,
        name: str(k.get('name'), '?'),
        colour: str(k.get('colour')),
        template: str(k.get('template')),
        ...(begins ? { begins } : {}),
        order: str(k.get('order'), 'a0'),
      });
    }
    list.sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : a.id < b.id ? -1 : 1));
    this.kinds = list;
  }

  /** A kind by its id. */
  kind(id: string | null | undefined): KindRecord | undefined {
    return id ? this.kinds.find((k) => k.id === id) : undefined;
  }

  #readPassageKinds() {
    const list: PassageKindRecord[] = [];
    for (const [id, k] of this.yPassageKinds) {
      if (!(k instanceof Y.Map)) continue;
      list.push({
        id,
        name: str(k.get('name'), '?'),
        family: family(k.get('family')),
        basedOn: str(k.get('basedOn')),
        order: str(k.get('order'), 'a0'),
      });
    }
    list.sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : a.id < b.id ? -1 : 1));
    this.passageKinds = list;
    this.#readByKinds();
  }

  /** What the text of an element is to be read by: what is said now of the kinds of its document. */
  #readingOf(id: string): string {
    return readingBy(untrack(() => kindsAt(this, id)));
  }

  /**
   * Reads again each text that was read by other kinds than its document has now, as far as a text goes by them: they say
   * which of its paragraphs are draft notes, and which are breaks. `moved` where elements may be in other documents than before.
   * The texts are gone through only where that can be of any: not while the documents all have the same for draft notes
   * and breaks, and have what they had.
   */
  #readByKinds(moved = false) {
    const was = this.#readBy;
    const now = new Map([PROJECT, ...this.#typeset].map((at) => [at, this.#readingOf(at)]));
    this.#readBy = now;
    if (new Set([...was.values(), ...now.values()]).size < 2) return;
    const isAsBefore = now.size === was.size && [...now].every(([at, by]) => was.get(at) === by);
    if (isAsBefore && !moved) return;
    for (const [id, { by }] of [...this.#bodies])
      if (by !== this.#readingOf(id)) this.#readNode(id, false);
  }

  /** A kind of paragraph or of words of the writer's own, by its id. */
  passageKind(id: string | null | undefined): PassageKindRecord | undefined {
    return id ? this.passageKinds.find((k) => k.id === id) : undefined;
  }

  #readStyles() {
    const list: HeldStyle[] = [];
    for (const [id, value] of this.yStyles) {
      const style = cleanStyle(value, id);
      if (style) list.push(style);
    }
    list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    this.styles = list;
  }

  #readProfiles() {
    const list: CarriedProfile[] = [];
    for (const [hash, value] of this.yProfiles) {
      const profile = cleanProfile(value, hash);
      if (profile) list.push(profile);
    }
    this.profiles = list.sort((a, b) => (a.hash < b.hash ? -1 : 1));
  }

  #readFontsChosen() {
    const chosen = new Map<string, boolean>();
    for (const [family, carried] of this.yFontsChosen)
      if (typeof carried === 'boolean') chosen.set(family, carried);
    this.fontsChosen = chosen;
  }

  #readFonts() {
    const list: CarriedFont[] = [];
    for (const [hash, value] of this.yFonts) {
      const font = cleanFont(value, hash);
      if (font) list.push(font);
    }
    this.fonts = list.sort((a, b) => (a.hash < b.hash ? -1 : 1));
  }

  /** The project's copy of a reference style, by its id; nothing where it holds none. */
  styleCopy(id: string | null | undefined): HeldStyle | undefined {
    return id ? this.styles.find((s) => s.id === id) : undefined;
  }

  /** The elements that say something of their pages, as they were last read. */
  readonly #ofPages = new Set<string>();
  /** The elements that say a type, and are typeset by themselves, as they were last read. */
  readonly #typeset = new Set<string>();

  /**
   * The elements that say something of their pages, in no order: kept as the
   * elements are read, so that the few there are among many thousands are
   * found at once. Follows what elements say (`documentsSaid`), not their texts.
   */
  elementsOfPages(): string[] {
    void this.documentsSaid;
    return [...this.#ofPages];
  }

  /** What `documentElements` found, and when. */
  #saying: { said: number; ids: string[] } | null = null;

  /**
   * The top, and the elements that say anything of their document or hold
   * a type, in no order: what a watcher of every element's document goes
   * through. Read when what elements say of their documents changes
   * (`documentsSaid`), which the reader follows, and never on a keystroke.
   */
  documentElements(): string[] {
    const said = this.documentsSaid;
    if (this.#saying?.said === said) return this.#saying.ids;
    const ids = untrack(() => {
      const out = [PROJECT];
      for (const [id, node] of this.nodes)
        if (id !== PROJECT && (Object.keys(node.document).length || node.heldType)) out.push(id);
      return out;
    });
    this.#saying = { said, ids };
    return ids;
  }

  /**
   * A document type some element of the project holds, by its id, as the
   * nearest to the top holds it; nothing where none holds it. Follows what
   * elements say of their documents, not their texts.
   */
  heldType(id: string | null | undefined): HeldType | undefined {
    if (!id) return undefined;
    return this.heldTypes().find((held) => held.type.id === id);
  }

  /** What `heldTypes` found, and when. */
  #held: { said: number; types: HeldType[] } | null = null;

  /** The types the elements of the project hold, each once by its id, those nearer the top first. */
  heldTypes(): HeldType[] {
    const ids = this.documentElements();
    const said = untrack(() => this.documentsSaid);
    if (this.#held?.said === said) return this.#held.types;
    const types = untrack(() => {
      const out = new Map<string, HeldType>();
      const held = ids
        .map((id) => ({ id, held: this.nodes.get(id)?.heldType, depth: this.pathTo(id).length }))
        .filter((e): e is { id: string; held: HeldType; depth: number } => !!e.held)
        .sort((a, b) => a.depth - b.depth || (a.id < b.id ? -1 : 1));
      for (const e of held) if (!out.has(e.held.type.id)) out.set(e.held.type.id, e.held);
      return [...out.values()];
    });
    this.#held = { said, types };
    return types;
  }

  #readThread(id: string) {
    const y = this.yComments.get(id);
    const notes = y instanceof Y.Map ? y.get('notes') : null;
    const element = y instanceof Y.Map ? str(y.get('element')) : '';
    if (!y || !(notes instanceof Y.Array) || !element) {
      this.comments.delete(id);
      return;
    }
    const passage = y.get('passage') as Thread['passage'] | undefined;
    const card = y.get('card') as Position | undefined;
    this.comments.set(id, {
      id,
      element,
      passage:
        passage && passage.from instanceof Uint8Array && passage.to instanceof Uint8Array
          ? { from: passage.from, to: passage.to, text: str(passage.text) }
          : null,
      resolved: y.get('resolved') === true,
      card:
        card && Number.isFinite(card.x) && Number.isFinite(card.y)
          ? { x: card.x, y: card.y }
          : null,
      notes: (notes.toArray() as unknown[]).flatMap((n) => {
        const note = noteOf(n);
        return note ? [note] : [];
      }),
    });
  }

  /**
   * The threads on an element, the oldest first: kept by element, so that
   * what reads them depends on that element's threads alone, and the same
   * array until one of them changes.
   */
  threadsOf(element: string): readonly Thread[] {
    return this.comments.on(element);
  }

  #readHistory() {
    const on = this.yHistory.get('on') === true;
    const number = (key: 'hourly' | 'daily') => {
      const value = this.yHistory.get(key);
      return typeof value === 'number' && value > 0 ? value : HISTORY_GIVEN[key];
    };
    const next = { on, hourly: number('hourly'), daily: number('daily') };
    const before = this.history;
    if (before.on === next.on && before.hourly === next.hourly && before.daily === next.daily)
      return;
    this.history = next;
    if (on && !before.on) {
      // Not within the observer that read it: after the change that turned it on.
      queueMicrotask(() => {
        if (this.#closed) return;
        this.#people.introduce();
        // The history begins now, with the whole state, on every copy that learns it is on.
        if (this.#loaded) void this.snapshot(true);
      });
    }
  }

  /**
   * Changes how the full history is kept. Turning it on begins it with the
   * project as it is; turning it off, what was kept is deleted when the
   * project is next saved, on every copy.
   */
  async setHistory(change: Partial<HistorySettings>): Promise<void> {
    const next = { ...this.history, ...change };
    this.doc.transact(() => {
      for (const key of ['on', 'hourly', 'daily'] as const) {
        if (this.yHistory.get(key) !== next[key]) this.yHistory.set(key, next[key]);
      }
    }, HISTORY);
    await this.snapshot(true);
  }

  /**
   * Tells `listener` that the project has changed, by the writer, by
   * another or by undo: once for all that changed at the same moment, or,
   * with `wait`, when nothing has changed for so many milliseconds. The
   * function returned stops it.
   */
  onChange(listener: () => void, wait = 0): () => void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let queued = false;
    const tell = () => {
      if (this.#listeners.has(heard)) listener();
    };
    const heard = () => {
      if (wait) {
        clearTimeout(timer);
        timer = setTimeout(tell, wait);
      } else if (!queued) {
        queued = true;
        queueMicrotask(() => {
          queued = false;
          tell();
        });
      }
    };
    this.#listeners.add(heard);
    return () => {
      this.#listeners.delete(heard);
      clearTimeout(timer);
    };
  }

  /**
   * Tells `listener` where an undo or a redo changed something, when all has
   * been told of the change itself, so that it can go there. The function
   * returned stops it.
   */
  onUndone(listener: (undone: Undone) => void): () => void {
    const goer = (undone: Undone) => listener(undone);
    this.#goers.add(goer);
    return () => void this.#goers.delete(goer);
  }

  /** Tells them, once the editors have shown what was undone; not where something is written already since. */
  #undone(stood: Selected | null, changed: Changed) {
    const { revision } = this;
    queueMicrotask(() => {
      if (this.#closed || this.revision !== revision) return;
      const undone = undoneAt(this, stood, changed);
      if (undone) for (const goer of this.#goers) goer(undone);
    });
  }

  /** Whether the project is closed, and its document let go. */
  get closed(): boolean {
    return this.#closed;
  }

  /**
   * Applies what another window of this program wrote into the project, open
   * in both: drawn here, not saved again, not undone here.
   */
  applyFromWindow(update: Uint8Array) {
    if (this.#closed) return;
    Y.applyUpdate(this.doc, update, WINDOW);
  }

  /**
   * Saves the project and lets its document go. Where something written in
   * it cannot be put on disk this fails, and the project stays open with
   * all it holds, to be closed later; with `anyway`, for one that may go
   * whatever becomes of it, it is closed all the same.
   */
  async close(anyway = false): Promise<void> {
    if (this.#closed) return;
    await this.snapshot();
    // What the readable copy waits to write is written while the document is there.
    await this.#copy?.finish();
    // And what was written in the project meanwhile.
    if (!anyway) await this.written();
    if (this.#closed) return;
    this.#closed = true;
    this.#releaseClose?.();
    this.#listeners.clear();
    this.#goers.clear();
    this.#saving.stop();
    this.undoManager.destroy();
    this.#presence.destroy();
    this.doc.destroy();
  }

  summary(): Summary {
    let words = 0;
    const references = new Set<string>();
    for (const n of this.nodes.values()) {
      words += n.words;
      for (const id of n.cited) references.add(id);
    }
    // The trees under the project stand for its maps, with the elements of each counted.
    const tree = this.tree();
    const count = (id: string): number =>
      (tree.children.get(id) ?? []).reduce((n, c) => n + count(c), 1);
    return {
      name: this.name || undefined,
      description: this.#description(),
      maps: (tree.children.get(PROJECT) ?? []).map((id) => ({
        id,
        name: this.nodes.get(id)?.title || t('project-untitled'),
        elements: count(id),
      })),
      words,
      references: references.size,
      pictures: this.usedPictures().map((p) => p.hash),
      ...(this.fonts.length ? { fonts: this.fonts.map((font) => font.hash) } : {}),
      ...(this.profiles.length ? { profiles: this.profiles.map((profile) => profile.hash) } : {}),
      cited: [...references],
    };
  }

  /** The first words of the project's text, for the list of projects, which does not read the documents. */
  #description(): string {
    const out: string[] = [];
    for (const b of this.blocksOf(PROJECT)) {
      if (b.kind === 'paragraph') out.push(inlineText(b.content));
      if (out.join(' ').length > 280) break;
    }
    return out.join(' ').replace(/\s+/g, ' ').trim().slice(0, 300);
  }

  // =====================================================================
  // Reading
  // =====================================================================

  #readMeta() {
    this.whenceHere = this.yMeta.get('whence') === HERE;
    // The name is the project element's; until that has arrived, what was written here.
    if (!this.yNodes.has(PROJECT)) this.name = str(this.yMeta.get('name'));
  }

  #readLinks() {
    const list: LinkRecord[] = [];
    for (const [id, l] of this.yLinks) {
      if (!(l instanceof Y.Map)) continue;
      const link = readLink(id, l);
      if (link) list.push(link);
    }
    list.sort((a, b) => (a.id < b.id ? -1 : 1));
    this.links = list;
  }

  /** The text of each element as it was read, and what it is known by: see `#readNode`. */
  #texts = new WeakMap<NodeRecord, ReadText>();
  /** For each element, its text as it was last read. */
  #bodies = new Map<string, ReadText>();
  /** The parts of the texts as they were last read: see `BodyReading`. */
  #reading = new BodyReading();
  /** What the texts of each document were read by, of the kinds that it has: see `#readByKinds`. */
  #readBy: ReadonlyMap<string, string> = new Map();
  #stamped = 0;

  /** Reads a source anew: gone, or not of a sort this version knows, it is not among them. */
  #readSource(id: string) {
    const source = sourceOf(id, this.ySources.get(id) ?? this.#kept.sources[id]);
    if (source) this.sources.set(id, source);
    else this.sources.delete(id);
  }

  /**
   * A file held as it is now, in the middle of a change too, with what is
   * kept here of where it came from; none where it is not held.
   */
  fileNow(hash: string): HeldFile | null {
    const stored = this.yFiles.get(hash);
    const here = this.#kept.files[hash];
    return heldFileOf(
      hash,
      here && stored && typeof stored === 'object' ? { ...stored, ...here } : stored,
    );
  }

  #readFile(hash: string) {
    const file = this.fileNow(hash);
    if (file) this.files.set(hash, file);
    else this.files.delete(hash);
  }

  /**
   * Reads an element anew. Its text is read again only where `written`
   * says it was changed, and then only the parts of it that were changed
   * (`#nodesChanged` tells which), and where its document has other kinds for draft notes or breaks
   * than it was read by; else it is what it was.
   */
  #readNode(id: string, written = true) {
    const n = this.yNodes.get(id);
    if (!(n instanceof Y.Map)) {
      this.nodes.delete(id);
      this.#bodies.delete(id);
      this.#ofPages.delete(id);
      this.#typeset.delete(id);
      return;
    }
    if ([...n.keys()].some(isOfPages)) this.#ofPages.add(id);
    else this.#ofPages.delete(id);
    const title = readTitle(n.get('title') as Y.XmlFragment | undefined);
    // The stamp of a text stays the same while the text does, whatever else
    // of the element is changed: where it stands in the diagram, whether it
    // is folded. It is new when anything within the text was changed, as
    // the changes say, and not by comparing the text with what it was, which
    // took writing the whole text out on every keystroke.
    let text = written ? undefined : this.#bodies.get(id);
    const kinds = untrack(() => kindsAt(this, id));
    const by = readingBy(kinds);
    if (text?.by !== by) {
      const body = n.get('body') as Y.XmlFragment | undefined;
      text = { ...this.#reading.read(body, kinds), stamp: `${id}.${++this.#stamped}`, by };
      this.#bodies.set(id, text);
    }
    const facts = text.facts;
    const pos = n.get('pos') as Position | null | undefined;
    const origin = n.get('origin') as NodeRecord['origin'] | undefined;
    // Where it came from, where that stays here and not in the document.
    const here: KeptElement | undefined = this.#kept.elements[id];
    const record: NodeRecord = {
      id,
      parent: id === PROJECT ? null : ((n.get('parent') as string | null | undefined) ?? null),
      order: str(n.get('order'), 'a0'),
      pos: pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) ? { x: pos.x, y: pos.y } : null,
      collapsed: n.get('collapsed') === true,
      printed: typeof n.get('printed') === 'boolean' ? (n.get('printed') as boolean) : null,
      as: str(n.get('as')) || null,
      excluded: n.get('excluded') === true,
      onlyInBoxes: n.get('onlyInBoxes') === true,
      boxes: n.get('boxes') === true,
      ofType: n.get('ofType') === true,
      given: str(n.get('given')) || null,
      newTextsIn: str(n.get('newTextsIn')) || null,
      origin:
        origin && origin.node
          ? { node: origin.node, ...(origin.print ? { print: origin.print } : {}) }
          : null,
      status: STATUSES.find((s) => s === n.get('status')) ?? null,
      kind: str(n.get('kind')) || null,
      when: readWhen(n.get('when')),
      document: readDocument(n),
      heldType: heldTypeOf(n.get(HELD_TYPE)),
      timeline: readRecord<TimelineSettings>(n.get('timeline')),
      numberings: numberingsKept(n),
      numberingsOff: turnedOffIn(n),
      title: inlineText(title).trim(),
      titleHtml: titleHtml(title),
      empty: facts.empty,
      words: facts.words,
      cited: facts.cited,
      citedInDrafts: facts.citedInDrafts,
      notes: facts.notes,
      placedNotes: facts.placedNotes,
      citations: facts.citations,
      noteWords: facts.noteWords,
      set: facts.set,
      outline: facts.outline,
      asks: facts.asks,
      targets: facts.targets,
      uses: facts.uses,
      sources: here?.sources
        ? sourcesIn([...sourcesIn(n.get('sources')), ...here.sources])
        : sourcesIn(n.get('sources')),
      surface: placesOf(n.get('surface')),
      made: str(n.get('made')) || here?.made || null,
      tags: tagsOf(n.get('tags')),
      seen: n.get('seen') !== false,
      first: typeof n.get('first') === 'string' ? (n.get('first') as string) : null,
      card: cardOf(n.get('card')),
      expanded: expandedOf(n.get('expanded')),
      about: aboutOf(here?.about ? { ...here.about, ...recordIn(n.get('about')) } : n.get('about')),
    };
    // The text as it was read is kept with the record, which is made anew
    // whenever the element is changed: a document is then made of what was
    // read already, and only what was changed is read again.
    this.#texts.set(record, text);
    this.nodes.set(id, record);
    if (record.document.template) this.#typeset.add(id);
    else this.#typeset.delete(id);
    if (id === PROJECT) this.name = record.title;
  }

  /** What each element was, in few signs, as it was last read: see `fingerprint`. */
  #prints = new WeakMap<NodeRecord, string>();

  /**
   * An element's name and text in few signs, by which it is told whether
   * they are what they were: a copy keeps its original's, to say whether
   * the original has changed since. Nothing, of an element that is not there.
   */
  fingerprint(id: string): string | null {
    const record = this.nodes.get(id);
    if (!record) return null;
    let print = this.#prints.get(record);
    if (print === undefined) {
      print = fingerprintOf(record.titleHtml, this.blocksOf(id));
      this.#prints.set(record, print);
    }
    return print;
  }

  /**
   * Of a copy, its original, and whether that has changed since the copy
   * was made or its change was last seen: nothing where that is not known,
   * of a copy made before it was kept. Nothing, of what is no copy.
   */
  copyOf(id: string): { original: NodeRecord | null; changed: boolean | null } | null {
    const origin = this.nodes.get(id)?.origin;
    if (!origin) return null;
    const original = this.nodes.get(origin.node) ?? null;
    return {
      original,
      changed: original && origin.print ? this.fingerprint(original.id) !== origin.print : null,
    };
  }

  /** The text of an element, as it was read when the element was last changed. */
  blocksOf(id: string): Block[] {
    const record = this.nodes.get(id);
    const kept = record && this.#texts.get(record);
    return kept ? kept.blocks : readBody(this.fragment(id, 'body') ?? undefined);
  }

  /**
   * What tells the text of an element from every other, and from itself as
   * it was before the element was changed. Nothing, of an element that is
   * not there.
   */
  stampOf(id: string): string | null {
    const record = this.nodes.get(id);
    return (record && this.#texts.get(record)?.stamp) ?? null;
  }

  #nodesChanged(events: Y.YEvent<Y.AbstractType<unknown>>[]) {
    let structural = false;
    /** Whether what an element says of its document or its pages, or the type it holds, was changed. */
    let said = false;
    let ofPages = false;
    let arranged = false;
    const touched = new Set<string>();
    /** The elements whose text was changed. */
    const written = new Set<string>();
    for (const event of events) {
      if (event.target === this.yNodes) {
        structural = true;
        for (const key of (event as Y.YMapEvent<unknown>).keysChanged) {
          touched.add(key);
          written.add(key);
        }
        continue;
      }
      const where = this.#whereIn(event.target);
      if (!where) continue;
      touched.add(where.id);
      if (where.own) {
        for (const key of (event as Y.YMapEvent<unknown>).keysChanged) {
          if (key === 'parent' || key === 'order') structural = true;
          // Whether its name is printed is said in the panel of the pages too.
          if (isOfPages(key) || key === 'printed') ofPages = true;
          if (isOfNumbering(key)) ofPages = true;
          if (key === 'pos' || key === 'collapsed') arranged = true;
          if (key === 'document' || key === HELD_TYPE) said = true;
          if (key === 'as' || key === 'excluded' || key === 'onlyInBoxes') said = true;
          if (key === 'body') written.add(where.id);
        }
      } else if (where.text === 'body' && !isOfMarks(event)) {
        written.add(where.id);
        if (where.part instanceof Y.XmlElement) this.#reading.changed(where.part);
      }
    }
    // Raised first: a text is read by the kinds of its document, and these are looked for anew when documents say something.
    if (structural) this.structure++;
    if (structural || said || ofPages) this.documentsSaid++;
    for (const id of touched) this.#readNode(id, written.has(id));
    if (structural || said || ofPages) this.#readByKinds(structural);
    if (ofPages) this.pagesChanged++;
    if (arranged) this.arranged++;
  }

  /**
   * Where something that was changed among the elements stands: in which
   * element, whether it is the element's own map, in which of its texts
   * (`body`, `title`), and, in a text, the part at the top of it that holds
   * it. Found by going up from what was changed, and not by the path of the
   * change, which counts the place of each part among all beside it.
   */
  #whereIn(target: Y.AbstractType<unknown>): {
    id: string;
    own: boolean;
    text: string | null;
    part: Y.AbstractType<unknown> | null;
  } | null {
    let part: Y.AbstractType<unknown> | null = null;
    let below: Y.AbstractType<unknown> | null = null;
    let at = target;
    while (at.parent !== this.yNodes) {
      if (!at.parent) return null;
      part = below;
      below = at;
      at = at.parent;
    }
    const id = at._item?.parentSub;
    if (typeof id !== 'string') return null;
    return { id, own: !below, text: below?._item?.parentSub ?? null, part };
  }

  node(id: string | null | undefined): NodeRecord | undefined {
    return id ? this.nodes.get(id) : undefined;
  }

  /**
   * The tree of the project, or of it seen from an element: that element at
   * the top, and all under it. Reading it makes the reader depend on the
   * shape of the project.
   */
  tree(root: string = PROJECT): Tree {
    const structure = this.structure;
    const cached = this.#trees.get(root);
    if (cached && cached.structure === structure) return cached.tree;
    let whole = root === PROJECT ? null : this.#trees.get(PROJECT);
    if (!whole || whole.structure !== structure) {
      const flat: FlatNode[] = [];
      for (const [id, n] of this.yNodes) {
        if (!(n instanceof Y.Map)) continue;
        flat.push({
          id,
          parent: (n.get('parent') as string | null | undefined) ?? null,
          order: str(n.get('order'), 'a0'),
        });
      }
      whole = { structure, tree: buildTree(flat) };
      this.#trees.set(PROJECT, whole);
    }
    const tree = root === PROJECT ? whole.tree : viewOf(whole.tree, root);
    this.#trees.set(root, { structure, tree });
    return tree;
  }

  /** From the project down to the element: the path by which it is reached. */
  pathTo(id: string): string[] {
    return pathTo(this.tree(), id);
  }

  /**
   * What is said of an element as a document, with what it inherits: a
   * setting it does not make is the nearest element's over it that makes
   * it, then nothing; its title and subtitle are its own (`OWN_SETTINGS`). `from` says, for each setting that is set, which
   * element sets it.
   */
  documentOf(id: string): {
    settings: DocumentSettings;
    from: Map<keyof DocumentSettings, string>;
  } {
    const settings: Record<string, unknown> = {};
    const from = new Map<keyof DocumentSettings, string>();
    for (const at of this.pathTo(id)) {
      const own = this.nodes.get(at)?.document ?? {};
      for (const key of Object.keys(own) as (keyof DocumentSettings)[]) {
        if (at !== id && OWN_SETTINGS.includes(key)) continue;
        const value = own[key];
        if (value === undefined || value === '' || (Array.isArray(value) && !value.length))
          continue;
        settings[key] = value;
        from.set(key, at);
      }
    }
    return { settings: settings as DocumentSettings, from };
  }

  /**
   * What an element's document requires otherwise than its template: what
   * the elements over it say, laid over by its own, one requirement at a
   * time; and which element says each.
   */
  compositionOf(id: string): { changes: CompositionChanges; from: Map<Required, string> } {
    const requirements: Record<string, unknown> = {};
    const from = new Map<Required, string>();
    for (const at of this.pathTo(id)) {
      const own = requiredOtherwise(this.nodes.get(at)?.document?.composition);
      for (const which of REQUIRED) {
        if (own[which] === undefined) continue;
        requirements[which] = own[which];
        from.set(which, at);
      }
    }
    return { changes: from.size ? { requirements } : {}, from };
  }

  /** The content of an element's name or text, for an editor to bind to. */
  fragment(id: string, which: 'title' | 'body'): Y.XmlFragment | null {
    const n = this.yNodes.get(id);
    if (!(n instanceof Y.Map)) return null;
    const f = n.get(which);
    return f instanceof Y.XmlFragment ? f : null;
  }

  /** Links of which both ends are within an element: under it, or it. */
  linksOf(within: string): LinkRecord[] {
    const inside = new Set(this.tree(within).sequence);
    return this.links.filter((l) => inside.has(l.from) && inside.has(l.to));
  }

  /** Ids of the references that are cited in the project, or within one of its elements. */
  usedReferences(within: string = PROJECT): string[] {
    const out = new Set<string>();
    for (const id of this.tree(within).sequence) {
      for (const ref of this.nodes.get(id)?.cited ?? []) out.add(ref);
    }
    return [...out];
  }

  /** Where a reference is cited: the elements that cite it, in the order of the text. */
  citing(reference: string): NodeRecord[] {
    const out: NodeRecord[] = [];
    for (const id of this.tree().sequence) {
      const n = this.nodes.get(id);
      if (n?.cited.includes(reference)) out.push(n);
    }
    return out;
  }

  /**
   * The pictures of the figures of the project, or within one of its
   * elements, and those behind its pages and their boxes, each once, as the project names them.
   */
  usedPictures(within: string = PROJECT): { hash: string; extension: string; name: string }[] {
    const out = new Map<string, { hash: string; extension: string; name: string }>();
    for (const id of this.tree(within).sequence) {
      const n = this.nodes.get(id);
      if (!n) continue;
      // The cover of an e-book is a figure among them, in an element of the kind `cover`.
      for (const s of n.set) {
        if (s.kind !== 'figure' || !s.file || out.has(s.file)) continue;
        out.set(s.file, { hash: s.file, extension: s.extension ?? '', name: s.name ?? '' });
      }
    }
    for (const { file: hash, extension, name } of this.groundImages(within))
      if (!out.has(hash)) out.set(hash, { hash, extension, name });
    return [...out.values()];
  }

  /**
   * The images behind the pages of the project, or of one of its elements, and behind the boxes on them, as they are
   * said there and in the types that are held. Follows what is said of pages, and not the texts.
   */
  groundImages(within: string = PROJECT): GroundImage[] {
    void this.pagesChanged;
    const { depth } = this.tree(within);
    const out: GroundImage[] = [];
    for (const id of new Set([...this.documentElements(), ...this.elementsOfPages()])) {
      if (!depth.has(id)) continue;
      for (const [key, value] of this.yNodes.get(id) ?? [])
        if (key === HELD_TYPE || isOfPages(key)) out.push(...groundImagesIn(value));
    }
    return out;
  }

  /**
   * The files of the library that go with the project to those it is shared with: the pictures it shows, the fonts
   * it carries, and the profiles of presses.
   */
  usedFiles(): { hash: string; extension: string; name: string }[] {
    const carried = [...this.fonts, ...this.profiles].map(({ hash, extension, name }) => ({
      hash,
      extension,
      name,
    }));
    return [...this.usedPictures(), ...carried];
  }

  #readNotes() {
    const seen = new Set<string>();
    for (const [id, text] of this.yNotes) {
      const value = text instanceof Y.Text ? text.toString() : '';
      if (!value.trim()) continue;
      seen.add(id);
      if (this.notes.get(id) !== value) this.notes.set(id, value);
    }
    for (const id of [...this.notes.keys()]) if (!seen.has(id)) this.notes.delete(id);
  }

  #readIgnored() {
    this.ignored = new Set(this.yIgnored.keys());
  }

  // =====================================================================
  // Changing: here what is the project's as a whole; the rest in `changing/`
  // =====================================================================

  /**
   * A change of one's own, by `origin`. Where where things came from stays
   * with each writer, what the change wrote of it is moved here before the
   * change ends, so that what is sent of it holds none: see `#holdBack`.
   * Where it changed what boxes show, what comes of that for the elements is
   * done right after it, in the same step of undo: see `boxesChanged`.
   */
  transact<T>(change: () => T, origin: unknown = LOCAL): T {
    const done = this.doc.transact((transaction) => {
      this.#depth++;
      try {
        return change();
      } finally {
        this.#depth--;
        if (this.#depth === 0 && this.whenceHere) this.#holdBack(transaction);
      }
    }, origin);
    if (this.#depth === 0) this.boxesChanged(origin);
    return done;
  }

  // ---- where things came from, where it stays here: see `whence.ts` ----

  /** What is kept here of where things came from, to be saved; nothing where nothing is. */
  get kept(): Kept | null {
    return keptIsEmpty(this.#kept) ? null : structuredClone(this.#kept);
  }

  /** What is kept here of an element: what is known of it and when it was collected, for what carries it. */
  keptOf(id: string): KeptElement | undefined {
    return this.#kept.elements[id];
  }

  /** Takes what was kept here, read from disk: before the project is loaded, or read again after. */
  loadKept(value: unknown) {
    this.#kept = readKept(value);
    if (this.#loaded) this.#readAll();
  }

  /** Forgets what is kept here of an element under a key: for a change that takes it away. */
  dropKept(id: string, key: (typeof ELEMENT_KEYS)[number]) {
    const e = this.#kept.elements[id];
    if (!e || !(key in e)) return;
    delete e[key];
    if (!Object.keys(e).length) delete this.#kept.elements[id];
    this.#readNode(id, false);
    this.#keptChanged();
  }

  /**
   * Where things came from is taken out of the document and kept here: the
   * project says so (unless `mark` is false, for a copy that goes to others
   * as a file, which then says nothing of it), by a change that is not undone. The undo is cleared and what
   * was deleted is collected, so that nothing of it is in the document, nor
   * in what is sent of it, any more.
   */
  takeOut({ mark = true }: { mark?: boolean } = {}) {
    this.undoManager.clear();
    this.doc.transact(() => {
      if (mark) this.yMeta.set('whence', HERE);
      else this.yMeta.delete('whence');
      for (const id of [...this.ySources.keys()]) this.#holdSource(id);
      for (const id of [...this.yNodes.keys()]) this.#holdElement(id);
      for (const hash of [...this.yFiles.keys()]) this.#holdFile(hash);
    }, WHENCE);
    collectDeleted(this.doc);
    this.#keptChanged();
  }

  /** What is kept here goes back into the document, which says no more that it stays here. */
  putBack() {
    const kept = this.#kept;
    this.doc.transact(() => {
      this.yMeta.delete('whence');
      for (const [id, source] of Object.entries(kept.sources))
        if (!this.ySources.has(id)) this.ySources.set(id, structuredClone(source));
      for (const [id, e] of Object.entries(kept.elements)) {
        const n = this.yNodes.get(id);
        if (!(n instanceof Y.Map)) continue;
        if (e.sources?.length)
          n.set('sources', sourcesIn([...sourcesIn(n.get('sources')), ...e.sources]));
        if (e.about) n.set('about', { ...structuredClone(e.about), ...recordIn(n.get('about')) });
        if (e.made && !str(n.get('made'))) n.set('made', e.made);
      }
      for (const [hash, f] of Object.entries(kept.files)) {
        const stored = this.yFiles.get(hash);
        if (stored && typeof stored === 'object') this.yFiles.set(hash, { ...stored, ...f });
      }
    }, WHENCE);
    this.#kept = emptyKept();
    this.#readAll();
    this.#keptChanged();
  }

  /**
   * What a change of one's own wrote of where things came from is moved
   * here, in the same change: what Yjs sends of a change is what it left,
   * and what was written and taken out again in it goes as nothing.
   */
  #holdBack(transaction: Y.Transaction) {
    const changed = [...transaction.changed].map(
      ([type, keys]) => [type as Y.AbstractType<unknown>, [...keys]] as const,
    );
    let moved = false;
    for (const [type, keys] of changed) {
      if (type === this.ySources) {
        for (const key of keys) if (key) moved = this.#holdSource(key) || moved;
      } else if (type === this.yFiles) {
        for (const key of keys) if (key) moved = this.#holdFile(key) || moved;
      } else if (type === this.yNodes) {
        for (const key of keys) if (key) moved = this.#holdElement(key) || moved;
      } else if (type instanceof Y.Map && type.parent === this.yNodes) {
        const id = type._item?.parentSub;
        if (id) moved = this.#holdElement(id) || moved;
      }
    }
    if (moved) this.#keptChanged();
  }

  #holdSource(id: string): boolean {
    const value = this.ySources.get(id);
    if (!value || typeof value !== 'object') return false;
    this.#kept.sources[id] = structuredClone(value) as Record<string, unknown>;
    this.#release(this.ySources, id);
    this.ySources.delete(id);
    return true;
  }

  /** What of an element is where it came from is moved here, in the place of what was kept of it under those keys. */
  #holdElement(id: string): boolean {
    const n = this.yNodes.get(id);
    if (!(n instanceof Y.Map)) return false;
    const kept: KeptElement = { ...this.#kept.elements[id] };
    let moved = false;
    for (const key of ELEMENT_KEYS) {
      if (!n.has(key)) continue;
      const value = n.get(key);
      this.#release(n, key);
      n.delete(key);
      if (value === undefined || value === null || value === '') continue;
      (kept as Record<string, unknown>)[key] = structuredClone(value);
      moved = true;
    }
    if (moved) this.#kept.elements[id] = kept;
    return moved;
  }

  #holdFile(hash: string): boolean {
    const value = this.yFiles.get(hash);
    if (!value || typeof value !== 'object') return false;
    const parts = apart(value as Record<string, unknown>, FILE_KEYS);
    if (!parts) return false;
    this.#kept.files[hash] = { ...this.#kept.files[hash], ...(parts.taken as KeptFile) };
    this.#release(this.yFiles, hash);
    this.yFiles.set(hash, parts.left);
    return true;
  }

  /** The value of a key, about to be taken out: it is not to be kept by the undo. */
  #release(map: Y.Map<unknown>, key: string) {
    const item = map._map.get(key);
    if (item) this.#released.push(item);
  }

  /** What is kept here has changed: it is written to disk, each time after the time before. */
  #keptChanged() {
    const persistence = this.#persistence;
    if (!persistence?.saveKept || this.#closed) return;
    const kept = this.kept;
    this.#keeping = this.#keeping
      .then(() => persistence.saveKept!(kept))
      .catch((error) => console.error('where things came from could not be kept', error));
  }

  /** When what is kept here has been written to disk. */
  keptSaved(): Promise<void> {
    return this.#keeping;
  }

  /** Ends the current step of undo, so that what follows is undone separately. */
  checkpoint() {
    this.naming.end();
    this.undoManager.stopCapturing();
  }

  undo() {
    this.undoManager.undo();
  }

  redo() {
    this.undoManager.redo();
  }

  /**
   * Names the project: its element is named so, and the name is written
   * beside, for what reads the document without its elements.
   */
  setName(name: string) {
    const clean = name.replace(/\s+/g, ' ').trim();
    if (!clean || clean === this.name) return;
    this.transact(() => {
      this.yMeta.set('name', clean);
      if (this.yNodes.has(PROJECT)) this.setTitle(PROJECT, clean);
    });
  }

  /**
   * The language of the project's text, as its element says it:
   * what every element inherits that says nothing itself. Null where none
   * is said, and the settings of each writer decide.
   */
  get language(): string | null {
    return this.nodes.get(PROJECT)?.document.language?.trim() || null;
  }

  /** Changes the language of the project's text; null leaves it to the settings of each writer. */
  setLanguage(language: string | null) {
    const clean = language?.trim() || null;
    if (clean === this.language) return;
    this.setDocument(PROJECT, { language: clean ?? undefined });
  }
}

Object.assign(
  Project.prototype,
  elementChanges,
  captionChanges,
  referenceChanges,
  sourceChanges,
  fileChanges,
  textChanges,
  thingChanges,
  surfaceChanges,
  linkChanges,
  commentChanges,
  chatChanges,
  kindChanges,
  passageKindChanges,
  numberingChanges,
  heldTypeChanges,
  designChanges,
  styleChanges,
  fontChanges,
  profileChanges,
  inBoxesChanges,
);

/**
 * A note of a thread, from what may be one. What another copy of the
 * program wrote, an older one or one gone wrong, may lack what a note has:
 * a note is its text, and of the rest each part is taken where it is of its
 * type and is else empty, so that what shows a note never meets a part that
 * is not there.
 */
export function noteOf(value: unknown): Note | null {
  if (!value || typeof value !== 'object') return null;
  const held = value as Record<string, unknown>;
  if (typeof held.text !== 'string') return null;
  const author =
    held.author && typeof held.author === 'object' ? (held.author as Record<string, unknown>) : {};
  const edited = str(held.edited);
  return {
    id: str(held.id),
    author: { id: str(author.id), name: str(author.name) },
    created: str(held.created),
    ...(edited ? { edited } : {}),
    text: held.text,
  };
}
