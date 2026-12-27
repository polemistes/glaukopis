/**
 * What lies in the inbox made documents, a thing at a time: each is made as
 * `inbox.ts` reads it (`documentsOf`), and only then is the core told that
 * it may go (`notebookInboxMade`). So whatever ends the making midway, a
 * window that is closed or a disk that is full, loses nothing: what no
 * document was made of lies where it lay, the others go on, and it is given
 * again the next time. The first window of a computer
 * (`arriving.svelte.ts`) and the page of the phone (`phone/making.ts`) both
 * make what they are given here.
 */

import { notebookInboxMade, type InboxItem } from '$lib/api/notebook';
import type { ForFiles } from './collecting';
import { snippetsOfInbox } from './inbox';
import { documentsOf } from './into-documents';

/** What came of making documents of things of the inbox. */
export interface OfInbox {
  /** The documents, by their ids, in the order of the things. */
  made: string[];
  /** The things they were made of. */
  items: InboxItem[];
  /** What kept a thing from being made one, for each that lies in the inbox still, where it was not said already. */
  failed: unknown[];
}

/**
 * The things that are made together, in their order: each by itself, but
 * the cuts of one marked area, which are one document (`series.ts`).
 */
function together(items: readonly InboxItem[]): InboxItem[][] {
  const out: InboxItem[][] = [];
  const cuts = new Map<string, InboxItem[]>();
  for (const item of items) {
    const series =
      item.kind === 'region' || item.kind === 'screen' ? (item.series ?? '').trim() : '';
    const those = series ? cuts.get(series) : undefined;
    if (those) {
      those.push(item);
      continue;
    }
    const one = [item];
    if (series) cuts.set(series, one);
    out.push(one);
  }
  return out;
}

/**
 * Makes documents of things of the inbox. `put` puts files that are neither
 * text nor image in Files, says what could not be put, and gives how many
 * were; `stop` is asked before each thing whether to leave the rest.
 */
export async function documentsOfInbox(
  items: readonly InboxItem[],
  put: (files: ForFiles[]) => Promise<number>,
  stop: () => boolean = () => false,
): Promise<OfInbox> {
  const out: OfInbox = { made: [], items: [], failed: [] };
  for (const things of together(items)) {
    if (stop()) break;
    // A file of it could not be kept, which is said where the files are put: it stays.
    let stays = false;
    try {
      const made = await documentsOf(
        async (tree) => {
          const others: ForFiles[] = [];
          const ids = snippetsOfInbox(tree, things, (files) => others.push(...files));
          stays = others.length > 0 && (await put(others)) < others.length;
          return stays ? [] : ids;
        },
        undefined,
        () => (stays = true),
      );
      if (stays) continue;
      if (made.length) {
        out.made.push(...made);
        out.items.push(...things);
      }
      // Where nothing could be made of it, there was nothing in it, and it goes as well.
      await notebookInboxMade(things.map((item) => item.id));
    } catch (error) {
      out.failed.push(error);
    }
  }
  return out;
}
