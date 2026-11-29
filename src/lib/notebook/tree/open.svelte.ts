/**
 * The one tree of Snippets of the window (stage 5 of
 * `docs/plans/a-general-writing-program.md`, record 0144): read from disk
 * once, when it is first asked for, and kept open while the window is, as
 * the notebook was (`../open.svelte.ts`, which a phone still opens until the
 * app that collects takes its place). What another window or a round of the
 * synchronization writes into it comes to it; what is written here is
 * appended to its log; a moment after its whole state is saved, its
 * readable copy is written into its folder as Org; which files its snippets
 * hold is said to the core as that changes.
 *
 * Where there is no tree yet, it is made of the notebook (`intoElements`),
 * whose folder is left as it was: the folder from before. Where the computer
 * is in a home of synchronization, a round since the application started is
 * waited for first, so that the notebook it is made of is the latest, and a
 * tree another computer made and sent is taken instead of a second one
 * made here. While it waits, the page says so, and may open without
 * waiting: two computers that made a tree each make the same elements, by
 * the ids of what they were made of.
 */

import {
  notebookLoad,
  notebookSweep,
  onSnippetsUpdate,
  snippetsAppend,
  snippetsLoad,
  snippetsReadableWrite,
  snippetsSaveState,
  snippetsSayHeld,
  notebookHold,
  type LoadedNotebook,
} from '$lib/api/notebook';
import { FORM, formOfStored, LaterForm } from '$lib/editor/form';
import { t } from '$lib/i18n';
import { Copying } from '$lib/org/folder';
import { Project } from '$lib/project/model/project.svelte';
import { beforeClose } from '$lib/state/closing';
import { sync } from '$lib/sync/sync.svelte';
import { Notebook } from '../model/notebook.svelte';
import { intoElements } from '../model/to-elements';
import { orgOfNotebook } from '../org';
import { keepToFiles } from '../to-files';
import { loadWhence } from '../whence.svelte';
import { SnippetTree } from './snippets.svelte';

/** How long after a change it is looked at which files the snippets hold. */
const SAY_HELD_AFTER = 1000;

/** The files the snippets held when that was last said to the core, or saved with the whole, by this window. */
interface Said {
  files: string[] | null;
}

/**
 * Says to the core which files the snippets hold: once the sweep of this
 * run has answered, and from then on a second after any change, where it
 * is another list than was last said or saved (as the notebook said it:
 * see `../open.svelte.ts`).
 */
function sayHeld(tree: SnippetTree, said: Said, atRead: string[], ready: Promise<boolean>) {
  let begun = false;
  let changed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    timer = undefined;
    if (tree.closed) return;
    const files = tree.summary().files;
    const before = said.files;
    if (before && files.length === before.length && files.every((hash, i) => hash === before[i]))
      return;
    said.files = files;
    snippetsSayHeld(files).catch((error) => {
      if (said.files === files) said.files = before;
      console.warn('which files the snippets hold could not be said', error);
    });
  };
  const soon = () => {
    timer ??= setTimeout(look, SAY_HELD_AFTER);
  };
  tree.doc.on('update', () => {
    if (begun) soon();
    else changed = true;
  });
  void ready.then((answered) => {
    begun = true;
    if (answered) return look();
    said.files ??= atRead;
    if (changed) soon();
  });
}

/** Whether nothing was ever written of a document. */
const nothingIn = (loaded: LoadedNotebook) => !loaded.state && !loaded.updates.length;

class TheSnippets {
  /** The tree, once it has been read. */
  current = $state.raw<SnippetTree | null>(null);
  /** Why it could not be read, where it could not. */
  failure = $state<string | null>(null);
  /** Whether it waits for a round of the synchronization before it is made of the notebook. */
  waiting = $state(false);
  #opening: Promise<SnippetTree> | null = null;
  #goOn: (() => void) | null = null;

  /** The tree, read once: the same promise while it is being read and after. */
  open(): Promise<SnippetTree> {
    this.#opening ??= this.#read().catch((error) => {
      this.failure = error instanceof Error ? error.message : String(error);
      this.#opening = null;
      throw error;
    });
    return this.#opening;
  }

  /** Makes the tree of the notebook without waiting longer for the synchronization. */
  openWithoutWaiting() {
    this.#goOn?.();
  }

  async #read(): Promise<SnippetTree> {
    void loadWhence();
    // It listens before it reads: what comes meanwhile is kept, and applied once it is read.
    const heard: Uint8Array[] = [];
    let read: SnippetTree | null = null;
    const unlisten = await onSnippetsUpdate((update) => {
      if (read) read.applyFromWindow(update);
      else heard.push(update);
    }).catch((error) => {
      console.warn('the changes of other windows to Snippets are not heard', error);
      return () => {};
    });
    const said: Said = { files: null };
    let tree!: SnippetTree;
    try {
      let loaded = await snippetsLoad();
      if (nothingIn(loaded) && !heard.length) {
        await this.#roundFirst();
        loaded = await snippetsLoad();
      }
      if (formOfStored(loaded.state, loaded.updates) > FORM)
        throw new LaterForm(t('notebook-later'));
      const copy = new Copying(() => {
        const { org, pictures, files } = orgOfNotebook(tree);
        return snippetsReadableWrite(org, pictures, files);
      }, 'the readable copy of Snippets');
      const project = new Project({
        append: (update, _here, time) => snippetsAppend(update, time),
        saveState: async (state) => {
          const summary = tree?.summary() ?? { notes: 0, files: [] };
          await snippetsSaveState(state, summary);
          said.files = summary.files;
          copy.schedule();
        },
      });
      project.load(loaded.state, loaded.updates);
      for (const update of heard.splice(0)) project.applyFromWindow(update);
      const made = !project.yNodes.size && (await this.#madeOfNotebook(project));
      tree = new SnippetTree(project, {
        hold: (hashes) => {
          notebookHold(hashes).catch((error) =>
            console.warn('the files a snippet holds could not be said to the store', error),
          );
        },
      });
      if (made) await project.snapshot(true);
      beforeClose(async () => {
        await project.snapshot();
        await copy.finish();
      });
    } catch (error) {
      unlisten();
      throw error;
    }
    let swept!: (answered: boolean) => void;
    const ready = new Promise<boolean>((resolve) => (swept = resolve));
    sayHeld(tree, said, tree.summary().files, ready);
    read = tree;
    for (const update of heard) {
      try {
        tree.applyFromWindow(update);
      } catch (error) {
        console.error('a change heard while Snippets was read could not be applied', error);
      }
    }
    notebookSweep(tree.summary().files).then(
      () => swept(true),
      (error) => {
        console.warn('the files no snippet holds could not be swept', error);
        swept(false);
      },
    );
    this.failure = null;
    this.current = tree;
    void ready.then(() => keepToFiles(tree));
    return tree;
  }

  /** Waits, where the computer is in a home, for a round of this run to have reached the server, or for the page to go on without. */
  async #roundFirst() {
    await sync
      .follow()
      .catch((error) => console.warn('the status of the synchronization is not known', error));
    if (sync.roundReached) return;
    this.waiting = true;
    try {
      await Promise.race([
        sync.untilRoundReached(),
        new Promise<void>((resolve) => (this.#goOn = resolve)),
      ]);
    } finally {
      this.waiting = false;
      this.#goOn = null;
    }
  }

  /**
   * Writes the tree of the notebook into the project, which holds nothing:
   * the notebook read as it is on disk, its notes of the old shape brought
   * to the shape of snippets as it is read, and nothing written to it.
   * Gives whether anything was made.
   */
  async #madeOfNotebook(project: Project): Promise<boolean> {
    const old = await notebookLoad();
    if (formOfStored(old.state, old.updates) > FORM) throw new LaterForm(t('notebook-later'));
    const notebook = new Notebook(null);
    notebook.load(old.state, old.updates);
    intoElements(notebook, project, t('notebook-title'));
    await notebook.close();
    return true;
  }
}

export const theSnippets = new TheSnippets();
