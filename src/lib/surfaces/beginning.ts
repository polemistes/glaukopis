/**
 * How a text begins, for a collapsed card (`CardText.svelte`): its first
 * few parts, which are all that a collapsed card has room for. The rest is
 * not drawn until the card is expanded.
 */

import type { Piece } from '$lib/notebook/model/types';

/** How many parts of a text a collapsed card draws at most: paragraphs, pictures, files. */
export const PARTS = 6;

/** The pieces of a text cut after its first parts. */
export function beginningOf(pieces: readonly Piece[], parts = PARTS): Piece[] {
  const out: Piece[] = [];
  let left = parts;
  for (const piece of pieces) {
    if (left <= 0) break;
    if (piece.kind === 'file' || piece.kind === 'figure') {
      out.push(piece);
      left--;
      continue;
    }
    const blocks = piece.blocks.slice(0, left);
    out.push({ ...piece, blocks });
    left -= blocks.length;
  }
  return out;
}
