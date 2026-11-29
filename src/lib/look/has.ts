/**
 * What a document has, for Look to show the parts that set it and not the
 * others (record 0140): line numbers where lines are numbered, notes where
 * there are notes, figures where there are pictures, and so on. Read from
 * what the project already knows of each element (its notes, what it
 * cites, what stands in it by itself, its kind) and, for a numbered
 * stretch of lines, from its paragraphs.
 */

import type { Requirements } from '$lib/api/templates';
import type { Project } from '$lib/project/model/project.svelte';
import { partOf } from '$lib/project/parts';

export interface DocumentHas {
  /** A stretch of numbered lines stands in it. */
  numberedLines: boolean;
  notes: boolean;
  /** A work is cited in it. */
  cites: boolean;
  /** An element of the kind Bibliography stands in it. */
  bibliography: boolean;
  figures: boolean;
  tables: boolean;
  equations: boolean;
  /** An element of the kind Title page stands in it. */
  titlePage: boolean;
}

export const HAS_NOTHING: DocumentHas = {
  numberedLines: false,
  notes: false,
  cites: false,
  bibliography: false,
  figures: false,
  tables: false,
  equations: false,
  titlePage: false,
};

/** What the document of an element has, of what Look has parts for. Elements left out of the document are passed over. */
export function documentHas(project: Project, at: string): DocumentHas {
  const has = { ...HAS_NOTHING };
  const tree = project.tree(at);
  for (const id of tree.sequence) {
    const node = project.node(id);
    if (!node || (id !== at && node.excluded)) continue;
    if (node.notes > 0) has.notes = true;
    if (node.cited.length) has.cites = true;
    for (const s of node.set) {
      if (s.kind === 'figure') has.figures = true;
      else if (s.kind === 'table') has.tables = true;
      else if (s.kind === 'equation') has.equations = true;
    }
    const part = partOf(project, node.kind)?.id;
    if (part === 'bibliography') has.bibliography = true;
    else if (part === 'title-page') has.titlePage = true;
    if (!has.numberedLines)
      has.numberedLines = project
        .blocksOf(id)
        .some((b) => b.kind === 'paragraph' && b.numbering !== undefined);
  }
  return has;
}

/** Whether two answers say the same. */
export function sameHas(a: DocumentHas, b: DocumentHas): boolean {
  return (Object.keys(a) as (keyof DocumentHas)[]).every((k) => a[k] === b[k]);
}

/**
 * The parts of Look and the pieces within them, by name, that a document
 * shows: the four always there (the page, the type, the paragraphs, the
 * headings), the parts of the document and its type; the rest where the
 * document has what they set. A piece within a part is named
 * `part:piece`; a part is shown where any of its pieces is.
 */
export type LookPiece =
  | 'numbers'
  | 'notes:notes'
  | 'notes:citations'
  | 'notes:bibliography'
  | 'figures:figures'
  | 'figures:tables'
  | 'figures:equations'
  | 'front'
  | 'paragraphs:quotations';

export const LOOK_PIECES: readonly LookPiece[] = [
  'numbers',
  'notes:notes',
  'notes:citations',
  'notes:bibliography',
  'figures:figures',
  'figures:tables',
  'figures:equations',
  'front',
  'paragraphs:quotations',
];

/** What else decides a piece, besides what the document holds. */
export interface LookAlso {
  /** The lines of the page are numbered. */
  pageLines: boolean;
  /** A reference style is chosen for the document, or its type brings one: it is there to cite. */
  citing: boolean;
  /** Quotations are warned of from a length. */
  quotations: boolean;
}

/** The pieces of Look a document has, by what it holds and what else decides them. */
export function piecesShown(has: DocumentHas, also: LookAlso): Set<LookPiece> {
  const shown = new Set<LookPiece>();
  const when = (yes: boolean, piece: LookPiece) => yes && shown.add(piece);
  when(has.numberedLines || also.pageLines, 'numbers');
  when(has.notes, 'notes:notes');
  when(has.cites || also.citing, 'notes:citations');
  when(has.bibliography, 'notes:bibliography');
  when(has.figures, 'figures:figures');
  when(has.tables, 'figures:tables');
  when(has.equations, 'figures:equations');
  when(has.titlePage, 'front');
  when(also.quotations, 'paragraphs:quotations');
  return shown;
}

/** Whether anything is required: the requirements are shown in *Parts* where the type or the document says any. */
export function requiresAny(r: Requirements | null | undefined): boolean {
  if (!r) return false;
  return !!(r.words || r.abstractWords || r.keywords || r.anonymous || r.note?.trim());
}

/** The parts of Look every document shows, whatever it holds: *Parts* is how parts are added. */
const ALWAYS = new Set(['page', 'type', 'paragraphs', 'headings', 'contents', 'document-type']);

/** Whether a part of Look is shown, where these pieces are. */
export function partShown(section: string, pieces: ReadonlySet<LookPiece>): boolean {
  if (ALWAYS.has(section)) return true;
  return LOOK_PIECES.some((p) => (p === section || p.startsWith(`${section}:`)) && pieces.has(p));
}
