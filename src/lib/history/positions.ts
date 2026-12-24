/**
 * Positions in a passage, as the contract has them (`Accepted`, `versions`,
 * `restore`): relative positions of Yjs, made of the items of its pieces.
 *
 * An offset counts the signs of the text of the passage as its pieces give
 * it, one after another, those removed among them: each sign of text one,
 * each object one.
 */

import * as Y from 'yjs';
import type { Passage } from './types';

/** The item of the sign at an offset: the copy that made it, and its clock. */
function itemAt(passage: Passage, offset: number): { client: number; clock: number } | null {
  let at = 0;
  for (const piece of passage.pieces) {
    for (const [client, clock, length] of piece.runs) {
      if (offset < at + length) return { client, clock: clock + (offset - at) };
      at += length;
    }
  }
  return null;
}

function encode(item: { client: number; clock: number }, assoc: number): Uint8Array {
  return Y.encodeRelativePosition(
    Y.createRelativePositionFromJSON({ type: null, tname: null, item, assoc }),
  );
}

/** How many signs the passage has, those removed among them. */
export function lengthOf(passage: Passage): number {
  return passage.pieces.reduce((n, p) => n + p.runs.reduce((m, r) => m + r[2], 0), 0);
}

/**
 * The stretch of a passage from one offset to another (the end not in it),
 * as relative positions: before its first sign, and after its last.
 */
export function stretch(
  passage: Passage,
  start: number,
  end: number,
): { from: Uint8Array; to: Uint8Array } | null {
  if (end <= start) return null;
  const first = itemAt(passage, start);
  const last = itemAt(passage, end - 1);
  if (!first || !last) return null;
  return { from: encode(first, 0), to: encode(last, -1) };
}

/** The whole of a passage, as a stretch. */
export function whole(passage: Passage): { from: Uint8Array; to: Uint8Array } | null {
  return stretch(passage, 0, lengthOf(passage));
}
