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
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { writeElsewhere } from '$lib/projects/elsewhere';
import { makePortable, portable } from '$lib/projects/portable';
import { settings, type CutsInto } from '$lib/state/settings.svelte';
import type { ForFiles } from './collecting';
import { documentOfCuts, nameByPage, rememberCuts, seriesOf } from './cuts';
import { snippetsOfInbox } from './inbox';
import { documentsOf } from './into-documents';
import { topIntoPart } from './one-picture';
import { filesIntoLibrary } from './to-library';
import { treeKeptNowhere } from './tree/snippets.svelte';
import { loadWhence } from './whence.svelte';

/** Puts files that are neither text nor image in Files, says what could not be put, and gives how many were. */
export type PutInFiles = (files: ForFiles[]) => Promise<number>;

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
 * the cuts of one marked area, which are one document (`cuts.ts`).
 */
function together(items: readonly InboxItem[]): InboxItem[][] {
  const out: InboxItem[][] = [];
  const cuts = new Map<string, InboxItem[]>();
  for (const item of items) {
    const series = seriesOf(item);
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
 * Adds what is made of things of the inbox to the end of a document, each
 * picture a part of its own: made as a document would be, in a tree kept
 * nowhere, its files put among the library's, and its parts carried over (a
 * thing of several is a stack, whose parts are carried). Where the
 * document's one picture is its top's own, it moves into a part first, and
 * `first` is told so. Whether the things may leave the inbox: not where a
 * file of them could not be kept, which is said where the files are put.
 */
export async function addToDocument(
  document: string,
  items: InboxItem[],
  put: PutInFiles,
  first?: (p: Project) => void,
): Promise<boolean> {
  const tree = treeKeptNowhere();
  tree.setPrefix(settings.value.inboxPrefix);
  try {
    await loadWhence();
    const others: ForFiles[] = [];
    const tops = tree.wholes(snippetsOfInbox(tree, items, (files) => others.push(...files)));
    if (others.length && (await put(others)) < others.length) return false;
    if (!tops.length) return true;
    if (!(await filesIntoLibrary(tree, tops))) return false;
    const all = tree.project.tree();
    const parts = tops.flatMap((id) => {
      const under = all.children.get(id) ?? [];
      return under.length ? under : [id];
    });
    const carried = portable(tree.project, parts, null);
    await writeElsewhere(document, async (p) => {
      if (topIntoPart(p)) first?.(p);
      makePortable(p, carried, { under: PROJECT }, document);
      // One that is open in the view is written a moment later: the things leave the inbox once it is.
      await p.flush();
      if (p.saveError) throw new Error(p.saveError);
    });
    return true;
  } finally {
    await tree.close();
  }
}

/** Adds cuts of an area that was cut before to the end of the document of those; whether they may leave the inbox. */
async function addCuts(known: CutsInto, cuts: InboxItem[], put: PutInFiles): Promise<boolean> {
  try {
    const added = await addToDocument(known.document, cuts, put, (p) =>
      nameByPage(p, known.name, cuts[0]),
    );
    if (added) rememberCuts(known.series, known.document);
    return added;
  } catch (error) {
    // Where the document cannot be written in, they are a document of their own the next time.
    rememberCuts(known.series, null);
    throw error;
  }
}

/**
 * Makes documents of things of the inbox; cuts of an area that was cut
 * before are added to the document of those. `stop` is asked before each
 * thing whether to leave the rest.
 */
export async function documentsOfInbox(
  items: readonly InboxItem[],
  put: PutInFiles,
  stop: () => boolean = () => false,
): Promise<OfInbox> {
  const out: OfInbox = { made: [], items: [], failed: [] };
  for (const things of together(items)) {
    if (stop()) break;
    // A file of it could not be kept, which is said where the files are put: it stays.
    let stays = false;
    const series = seriesOf(things[0]);
    const known = documentOfCuts(series);
    try {
      let made: string[];
      if (known) {
        stays = !(await addCuts(known, things, put));
        made = [known.document];
      } else {
        made = await documentsOf(
          async (tree) => {
            const others: ForFiles[] = [];
            const ids = snippetsOfInbox(tree, things, (files) => others.push(...files));
            stays = others.length > 0 && (await put(others)) < others.length;
            return stays ? [] : ids;
          },
          undefined,
          () => (stays = true),
        );
        if (made.length) rememberCuts(series, made[0]);
      }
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
