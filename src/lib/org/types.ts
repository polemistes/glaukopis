/**
 * The Org form of a project, as the writer and the reader of it have it
 * (ADR 0041, section 6): everything that is text or meaning, and nothing
 * that is only for the program's own displays. The module is pure: it
 * reads no words of the interface and no state of the program, so that the
 * thread of the search can read an Org file too.
 */

import type { Block, Inline } from '$lib/project/model/text';
import type {
  DocumentSettings,
  KindRecord,
  LinkArrow,
  PassageKindRecord,
  Position,
  RefRecord,
  Status,
  TimelineSettings,
} from '$lib/project/model/types';
import type { When } from '$lib/timeline/solve';
import type { About, Source } from '$lib/project/model/sources';
import type { PagesSaid } from '$lib/project/model/changing/designs';
import type { HeldType } from '$lib/project/model/changing/held-types';
import type { HeldStyle } from '$lib/project/model/changing/styles';

/** One element of the project: a headline at the depth it has in the tree. */
export interface OrgElement {
  id: string;
  /** The project itself is at depth 0, what stands under it at 1, and so on. */
  depth: number;
  name: Inline[];
  blocks: Block[];
  /** The id of its kind of element (`OrgProject.elementKinds`); written by the kind's name. */
  kind: string | null;
  status: Status | null;
  when: When | null;
  /** Whether its name is printed as a heading; null as the document says (ADR 0153). */
  printed: boolean | null;
  /** What it is set as in its document, a level or an other part, by its id; null as it stands. */
  as: string | null;
  excluded: boolean;
  include: string | null;
  origin: string | null;
  pos: Position | null;
  collapsed: boolean;
  document: DocumentSettings;
  timeline: TimelineSettings | null;
  /** Where it came from, its sources in order, with their ids (record 0142). */
  sources?: Source[];
  /** What is known of how it came. */
  about?: About;
  /** The document type it holds, as it was when chosen (record 0184); none where it holds none. */
  heldType?: HeldType;
  /** What it says of its pages otherwise than its design, and what was adjusted in it. */
  pages?: PagesSaid;
}

/** An association between two elements, written on the element it goes from. */
export interface OrgLink {
  from: string;
  to: string;
  /** Its words, in lines. */
  label: string;
  arrow?: LinkArrow;
  /** The name of one of the colours of kinds. */
  colour?: string;
}

/** One note of a comment: who wrote it, on which day, and what it says. */
export interface OrgNote {
  /** The name of the one who wrote it. */
  author: string;
  /** The day it was written, as `2026-10-12`; whatever it is, without spaces. */
  date: string;
  text: string;
}

/**
 * A comment on an element, or on words of its text: the first note and the
 * answers to it. Where it stands in the text is not written, only the words
 * it is on; it is found again by those words when a project is made of it.
 */
export interface OrgThread {
  element: string;
  /** The words it is on; nothing for a comment on the element itself. */
  words: string | null;
  resolved: boolean;
  notes: OrgNote[];
}

export interface OrgProject {
  title: string;
  language: string | null;
  /** In tree order, each with its depth; the first is the project itself. */
  elements: OrgElement[];
  /** The labels; one of a file of an earlier version may say what it was in the document (`OrgKind`). */
  elementKinds: (KindRecord & { basedOn?: string })[];
  paragraphKinds: PassageKindRecord[];
  /** The reference styles the project holds, by their ids (record 0183); none where it holds none. */
  styles?: Record<string, HeldStyle>;
  links: OrgLink[];
  comments: OrgThread[];
  /** Written to `references.bib` by the core, not here; used to write citations by their keys. */
  references: RefRecord[];
}

/** What reading and writing a text needs to know of the project it belongs to. */
export interface OrgTextOptions {
  /** The kinds of paragraph and of words of the writer's own: written by their names. */
  paragraphKinds?: PassageKindRecord[];
  /** The references, by whose keys citations are written and read. */
  references?: RefRecord[];
  /**
   * What a cross-reference points to, by its target: a figure, a table, an
   * equation; anything else is taken for an element. Found in the blocks
   * written where not given.
   */
  targets?: Map<string, 'fig' | 'tab' | 'eq'>;
  /**
   * Whether what reads the text trims the ends of its lines, as Org and its
   * editors do: a space at the end or the start of a line is then written
   * with a backslash, and at the end with empty braces after it. True where
   * not given; the clipboard, where nothing trims, writes such a space as it
   * is (ADR 0041, addendum of 2026-11-06).
   */
  trimmedLines?: boolean;
}
