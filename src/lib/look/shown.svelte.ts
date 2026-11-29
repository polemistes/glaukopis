/**
 * Which parts of Look are shown for the document it is on (record 0140):
 * those the document has what they set for, with *Show everything* for the
 * rest. A part once shown stays shown while Look is on the same document,
 * so that a row does not go from under the pointer when what it sets is
 * turned off; and a part asked for, by a chip on the pages or from a menu,
 * is shown though the document has nothing of it yet.
 */

import { untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import {
  HAS_NOTHING,
  LOOK_PIECES,
  partShown,
  piecesShown,
  sameHas,
  type DocumentHas,
  type LookAlso,
  type LookPiece,
} from './has';
import type { LookRequest } from './look.svelte';

/** The piece of Look a heading within a part stands for, by the name a request gives it. */
const PIECE_AT: Readonly<Record<string, LookPiece>> = {
  quotations: 'paragraphs:quotations',
  figures: 'figures:figures',
  tables: 'figures:tables',
  citations: 'notes:citations',
  bibliography: 'notes:bibliography',
  equations: 'figures:equations',
  'title-shown': 'front',
  'title-how': 'front',
};

export class LookShown {
  /** What the document has, read a moment after its texts change. */
  has = $state.raw<DocumentHas>(HAS_NOTHING);
  /** Whether every part is shown, as the writer asked at the foot of Look. */
  everything = $state(false);
  /** The pieces shown before, or asked for, while Look is on this document. */
  readonly #kept = new SvelteSet<LookPiece>();
  readonly #also: () => LookAlso;
  /** Whether a document type is being edited, which shows everything. */
  readonly #editing: () => boolean;

  constructor(also: () => LookAlso, editing: () => boolean) {
    this.#also = also;
    this.#editing = editing;
  }

  /** The pieces the document has now: a few comparisons, worked out where asked. */
  get #now(): Set<LookPiece> {
    return piecesShown(this.has, this.#also());
  }

  /** Whether every part is shown: asked for, or while a type is edited. */
  get all(): boolean {
    return this.everything || this.#editing();
  }

  /** Takes what the document has, where it differs from what was known. */
  read(has: DocumentHas) {
    if (!sameHas(has, this.has)) this.has = has;
  }

  /** Keeps what is shown now, so that it stays while Look is on this document. */
  keep() {
    const now = this.#now;
    untrack(() => {
      for (const piece of now) if (!this.#kept.has(piece)) this.#kept.add(piece);
    });
  }

  /** Forgets what was kept: Look is on another document. */
  forget() {
    untrack(() => this.#kept.clear());
    this.has = HAS_NOTHING;
  }

  /** Shows what a request asks for: a part with all its pieces, or a heading within one. */
  bring(request: LookRequest) {
    const wanted: LookPiece[] = [];
    if (request.section)
      wanted.push(
        ...LOOK_PIECES.filter((p) => p === request.section || p.startsWith(`${request.section}:`)),
      );
    const at = request.at ? PIECE_AT[request.at] : undefined;
    if (at) wanted.push(at);
    for (const piece of wanted) if (!this.#kept.has(piece)) this.#kept.add(piece);
  }

  /** Whether a piece within a part is shown. */
  piece(piece: LookPiece): boolean {
    return this.all || this.#now.has(piece) || this.#kept.has(piece);
  }

  /** Whether a part is shown. */
  part(section: string): boolean {
    if (this.all) return true;
    return partShown(section, new Set([...this.#now, ...this.#kept]));
  }
}
