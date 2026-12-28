/**
 * The text that was written before and not sent, as its window is to show
 * it. An earlier version may have kept it, and what that wrote otherwise is
 * brought forward as in what waits in the inbox (`text.ts`). One that cannot
 * stand in the window with all that it holds is sent as it was kept: it is
 * then made a document as any other, or waits there and is told of, and
 * nothing written after it is kept in its place.
 */

import { Node } from 'prosemirror-model';
import { noteWindowSend, type NoteText } from '$lib/api/notewindow';
import { textForward } from '$lib/project/model/earlier/alone';
import { bodySchema } from '$lib/project/model/schema';

/** What the window begins with: the text not sent, if any, and whether one was sent in place of being shown. */
export interface Begun {
  unsent: NoteText | null;
  isSent: boolean;
}

export async function begunWith(unsent: NoteText | null): Promise<Begun> {
  const isText = (unsent?.doc as { type?: unknown } | null | undefined)?.type === 'doc';
  // One without a text has its words, which are shown line by line.
  if (!unsent || !isText) return { unsent, isSent: false };
  try {
    const { text, numberings } = textForward(unsent.doc as Record<string, unknown>);
    Node.fromJSON(bodySchema, text).check();
    // The window has no element that a numbering could stand on.
    if (!numberings.length) return { unsent: { ...unsent, doc: text }, isSent: false };
  } catch (error) {
    console.warn('what was written before cannot be shown, and is sent as it is', error);
  }
  try {
    await noteWindowSend(unsent);
    return { unsent: null, isSent: true };
  } catch (error) {
    console.error('what was written before could not be sent', error);
    return { unsent, isSent: false };
  }
}
