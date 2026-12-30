/**
 * Snippets converted into the Inbox, once on each computer, at the start of the
 * first window after the documents of an earlier version were brought into
 * shape (`home/shaping.ts`), and asked first as that is. What comes from
 * outside is a document and nothing else, so what Snippets holds becomes
 * documents in the Inbox:
 *
 * - each **folder** of Snippets is a folder in the Inbox, by its name; the
 *   first, where the writer never named it, is the Inbox itself; the one
 *   that received still receives;
 * - each **snippet** is a document, and each **stack** a document with its
 *   things as elements under its top, in their order;
 * - with each go its name, its text, its pictures and what was read in
 *   them, where it came from and what is known of it, and when it was
 *   collected, which is the document's day;
 * - **the texts go as they stand** in Snippets, part for part, and are not
 *   read and written anew: what an earlier version wrote in them and this
 *   one no longer reads, as a caption within an image, is brought forward in
 *   the document before it is written, as in every document of an earlier
 *   version (`project/model/earlier/`), since the pass over those has been
 *   by then. One that cannot be is made as it stood, and named among those
 *   that failed;
 * - **every document is the document of its element's own id**, its
 *   elements keep theirs, and a folder has the id of the folder it was, so
 *   that two computers make the same documents and folders; a document that
 *   is there already, or in the trash, is not made again. One that was only
 *   begun, and could not be written, is not there yet.
 *
 * **Not carried**: the tags, whether a thing was looked at, the starting
 * texts, the associations between snippets, where things lay on the surface
 * of Snippets, and the history of Snippets. Nothing is written into the
 * tree of Snippets, which stays on the disk as it was.
 *
 * Where the computer has others, a round of the synchronization is waited
 * for first, so that what another computer converted is here and is not
 * made a second time; the writer may go on without it.
 */

import * as Y from 'yjs';
import { notebookLoad, snippetsLoad, type LoadedNotebook } from '$lib/api/notebook';
import { INBOX, projectLoad, projectTrash } from '$lib/api/projects';
import { FORM, formOfStored, LaterForm } from '$lib/project/model/form';
import { t } from '$lib/i18n';
import { LOAD } from '$lib/project/model/origins';
import { Project } from '$lib/project/model/project.svelte';
import { documentOf } from '$lib/projects/changes/document-of';
import { PROJECT } from '$lib/project/model/types';
import { projects } from '$lib/projects/projects.svelte';
import { settings } from '$lib/state/settings.svelte';
import { sync } from '$lib/sync/sync.svelte';
import { filesIntoLibrary } from './to-library';
import { FIRST_BOX } from './model/boxes';
import { Notebook } from './model/notebook.svelte';
import { intoElements } from './model/to-elements';
import { SnippetTree } from './tree/snippets.svelte';

/** The conversion of this version: a later one with a conversion of its own raises it. */
export const CONVERTED = 1;

/** What is said of an element in Snippets that a document has no use for. */
const LEFT = ['tags', 'looked', 'card', 'surface', 'pos', 'collapsed'];

/** What the conversion shows of itself, in the window that has nothing else in it yet. */
export type ConvertingNow =
  /** Snippets is being read. */
  | { kind: 'looking' }
  /** A round of the synchronization is waited for; `goOn` converts without it. */
  | { kind: 'waiting'; goOn: () => void }
  /** So many things are in Snippets: converted where the answer is yes, and the program left where it is no. */
  | { kind: 'asking'; count: number; answer: (convert: boolean) => void }
  /** They are being converted. */
  | { kind: 'converting'; done: number; count: number }
  /** These could not be: tried again where the answer is yes, and left in Snippets where it is no. */
  | { kind: 'failed'; names: string[]; answer: (again: boolean) => void };

/** A folder of Snippets as it is to be in the Inbox. */
export interface FolderToBe {
  id: string;
  name: string;
}

/** What the conversion makes of a tree of Snippets. */
export interface Conversion {
  /** The folders to be made in the Inbox, in the order they stood. */
  folders: FolderToBe[];
  /** The snippets and stacks, each with the folder its document goes to, in the order they stood. */
  things: { id: string; folder: string }[];
  /** The folder that receives. */
  receives: string;
  /** What the names of things taken in without one begin with. */
  prefix: string;
}

/** What the conversion makes of a tree of Snippets, with nothing made yet. */
export function conversionOf(tree: SnippetTree): Conversion {
  const under = tree.project.tree().children;
  /** The folder of the list a folder of Snippets becomes: the first, where it has no name, the Inbox itself. */
  const folderOf = new Map<string, string>();
  const folders: FolderToBe[] = [];
  for (const box of tree.boxes) {
    if (box.id === FIRST_BOX && !box.name.trim()) folderOf.set(box.id, INBOX);
    else {
      folderOf.set(box.id, box.id);
      folders.push({ id: box.id, name: box.name.trim() });
    }
  }
  const things: Conversion['things'] = [];
  for (const box of tree.boxes)
    for (const id of under.get(box.id) ?? [])
      things.push({ id, folder: folderOf.get(box.id) ?? INBOX });
  // What stands at the top beside the folders, should anything: into the Inbox.
  for (const id of under.get(PROJECT) ?? [])
    if (!folderOf.has(id) && !tree.boxes.some((b) => b.id === id))
      things.push({ id, folder: INBOX });
  return {
    folders,
    things,
    receives: folderOf.get(tree.receiving) ?? INBOX,
    prefix: tree.prefix,
  };
}

/**
 * Puts what the disk has of Snippets into a project. Not by `load`, which
 * refuses a document with captions or numbers as an earlier version wrote
 * them, lest an editor take them out of it: no editor is given this one.
 */
function putInto(project: Project, { state, updates }: LoadedNotebook) {
  project.doc.transact(() => {
    if (state) Y.applyUpdate(project.doc, state, LOAD);
    for (const update of updates) {
      try {
        Y.applyUpdate(project.doc, update, LOAD);
      } catch (error) {
        console.error('a stored change to Snippets could not be applied', error);
      }
    }
  }, LOAD);
}

/**
 * Snippets as the disk has it, read to be converted and kept nowhere:
 * nothing that is done with this tree is written. A computer that still has
 * only the notebook of before has its tree made of that, in memory, as
 * Snippets made it when it was first opened (`model/to-elements.ts`). A
 * computer that never had either gets a tree with nothing in it.
 */
export async function readSnippets(): Promise<SnippetTree> {
  const loaded = await snippetsLoad();
  if (formOfStored(loaded.state, loaded.updates) > FORM) throw new LaterForm(t('notebook-later'));
  const project = new Project(null);
  putInto(project, loaded);
  if (!project.yNodes.size) {
    const old = await notebookLoad();
    if (formOfStored(old.state, old.updates) > FORM) throw new LaterForm(t('notebook-later'));
    const notebook = new Notebook();
    notebook.load(old.state, old.updates);
    intoElements(notebook, project, t('notebook-title'));
    notebook.close();
  }
  return new SnippetTree(project);
}

/** What is said of the top of a document as it begins, before anything is put into it. */
const BEGUN = new Set(['parent', 'order', 'title', 'body', 'document']);

/**
 * Whether a document that is there has anything of what it was to be made of, as the disk has it: not where it was begun, and
 * writing it failed or the program ended before it was done.
 */
async function isMade(id: string): Promise<boolean> {
  const project = new Project(null);
  try {
    putInto(project, await projectLoad(id));
    const top = project.yNodes.get(PROJECT);
    return (
      project.yNodes.size > 1 ||
      !!project.fragment(PROJECT, 'body')?.length ||
      [...(top?.keys() ?? [])].some((key) => !BEGUN.has(key))
    );
  } finally {
    await project.close();
  }
}

/** Lets the window draw and answer between one document and the next. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/** What the conversion made, and what it could not. */
export interface Converted {
  made: number;
  /** Those that were there already, as documents or in the trash. */
  there: number;
  /** The ids of those that could not be. */
  failed: string[];
}

/**
 * Makes the folders and the documents of a conversion, telling how far it
 * has come. A thing that cannot be made a document is named and left:
 * the tree of Snippets still holds it. So is one whose document could not be
 * brought into the shape of this version, and is there as it stood.
 */
export async function convert(
  tree: SnippetTree,
  conversion: Conversion,
  told: (done: number) => void = () => {},
): Promise<Converted> {
  for (const folder of conversion.folders) {
    if (projects.folder(folder.id)) continue;
    await projects.createFolder(folder.name, INBOX, folder.id);
  }
  // A document that is there, or was deleted, is not made again.
  const listed = new Map(projects.list.map((p) => [p.id, p]));
  const deleted = new Set((await projectTrash().catch(() => [])).map(({ info }) => info.id));
  const out: Converted = { made: 0, there: 0, failed: [] };
  let done = 0;
  for (const thing of conversion.things) {
    const begun = listed.get(thing.id);
    try {
      if (deleted.has(thing.id) || (begun && (await isMade(thing.id)))) out.there++;
      else {
        if (!(await filesIntoLibrary(tree, [thing.id]))) throw new Error('its files');
        await documentOf(tree.project, thing.id, {
          folder: thing.folder,
          quiet: true,
          came: null,
          id: thing.id,
          begun,
          keepIds: true,
          leave: LEFT,
          noLinks: true,
          asWritten: true,
        });
        out.made++;
      }
    } catch (error) {
      out.failed.push(thing.id);
      console.error(`the snippet ${thing.id} could not be made a document`, error);
    }
    told(++done);
    if (done % 10 === 0) await pause();
  }
  if (conversion.receives !== INBOX && projects.folder(conversion.receives))
    settings.set('inboxReceives', conversion.receives);
  if (conversion.prefix && !settings.value.inboxPrefix)
    settings.set('inboxPrefix', conversion.prefix);
  return out;
}

/**
 * Converts Snippets into the Inbox, unless this computer has done so: reads
 * Snippets (`open`: as the disk has it, where nothing else is said), asks
 * where it holds anything, and converts where the
 * answer is yes. `show` is told what to show of it, and nothing once it is
 * over. Gives whether the window goes on: not where the writer chose to
 * leave the program.
 */
export async function convertSnippets(
  show: (now: ConvertingNow | null) => void,
  open: () => Promise<SnippetTree> = readSnippets,
): Promise<boolean> {
  if (settings.value.snippetsConverted >= CONVERTED) return true;
  let leaving = false;
  try {
    show({ kind: 'looking' });
    // What another computer converted is to be here first.
    await sync.follow().catch(() => {});
    if (!sync.roundReached) {
      await Promise.race([
        sync.untilRoundReached(),
        new Promise<void>((goOn) => show({ kind: 'waiting', goOn })),
      ]);
      show({ kind: 'looking' });
    }
    let tree: SnippetTree;
    try {
      tree = await open();
    } catch (error) {
      // Not read: nothing is converted, and it is tried again at the next start.
      console.error('Snippets could not be read to be converted', error);
      return true;
    }
    if (!projects.loaded) await projects.load();
    const conversion = conversionOf(tree);
    const count = conversion.things.length;
    if (count) {
      const yes = await new Promise<boolean>((answer) => show({ kind: 'asking', count, answer }));
      if (!yes) {
        leaving = true;
        return false;
      }
      show({ kind: 'converting', done: 0, count });
    }
    for (;;) {
      const { failed } = await convert(tree, conversion, (done) =>
        show({ kind: 'converting', done, count }),
      );
      if (!failed.length) break;
      // What was made is there, and is skipped where they are tried again. Where the writer goes on, it is not asked at the
      // next start: a document that was deleted since would be made once more.
      const names = failed.map(
        (id) => tree.project.node(id)?.title.trim() || t('project-untitled'),
      );
      if (!(await new Promise<boolean>((answer) => show({ kind: 'failed', names, answer })))) break;
    }
    settings.set('snippetsConverted', CONVERTED);
    return true;
  } finally {
    if (!leaving) show(null);
  }
}
