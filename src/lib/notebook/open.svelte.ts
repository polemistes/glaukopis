/**
 * The one notebook of the window (record 0101): read from disk once, when
 * it is first asked for, and kept open while the window is. What another
 * window writes into it comes to it, and what a round of the
 * synchronization writes, also while it is being read; what is written
 * here is appended to its log, and before the window closes what is not
 * yet written is. A moment after its whole state is saved, its readable
 * copy is written into its folder as Org (`org.ts`). Which files its snippets
 * hold is said to the core as that changes (`sayHeld`).
 *
 * Before notes of the old shape are first brought to the shape of snippets
 * (`model/reshape.ts`), the core keeps the notebook's folder as it is on
 * disk (`notebookKeepBefore`), and the notebook is given to whoever asked for
 * it once they are. Where the folder cannot be kept, nothing is reshaped:
 * the notebook is opened as it is, the notes of the old shape read as they
 * were, and it is tried again when it is next opened, or when a note of the
 * old shape next arrives. Reshaping without it would change what the writer
 * has collected with nothing kept to go back to; not opening the notebook
 * would keep the writer from all of it for a fault of the disk.
 *
 * Where the device is in a home of synchronization, the notes of the old
 * shape it read are brought to the new only once a round since the
 * application started has reached the server (`sync.roundReached`): what
 * another device reshaped and wrote in since comes first, and a copy that is
 * behind is never reshaped apart from it. Until then the notebook is open
 * with those notes read as they were. A phone is always in a home.
 *
 * The files of old notes that are neither text nor image, which the rule of
 * reading lists as waiting for Files, are put there by the first window of a
 * computer once the notebook is open and the sweep has answered
 * (`to-files.ts`).
 */

import {
  notebookAppend,
  notebookHold,
  notebookKeepBefore,
  notebookLoad,
  notebookReadableWrite,
  notebookSaveState,
  notebookSayHeld,
  notebookSweep,
  onNotebookUpdate,
} from '$lib/api/notebook';
import { FORM, formOfStored, LaterForm } from '$lib/editor/form';
import type { TextHolder } from '$lib/editor/holder';
import { t } from '$lib/i18n';
import { beforeClose } from '$lib/state/closing';
import { sync } from '$lib/sync/sync.svelte';
import { holderOfNotebook } from './holder';
import { Notebook } from './model/notebook.svelte';
import { orgOfNotebook } from './org';
import { keepToFiles } from './to-files';
import { loadWhence } from './whence.svelte';

/** How long after a change to the notebook it is looked at which files its snippets hold. */
const SAY_HELD_AFTER = 1000;

/**
 * The files the snippets held when that was last said to the core, or saved
 * with the whole notebook, by this window; none before it has done either.
 */
interface Said {
  files: string[] | null;
}

/**
 * Says to the core which files the snippets hold: once when the notebook has
 * been read, and from then on as that changes, and not only when the whole
 * notebook is saved. The synchronization judges by it what is not to be
 * taken from this device, and the sweep of the next run what is to stay in
 * the store. A second after any change to the document, whoever made it,
 * the list is worked out, and said where it is another than was last said
 * or saved.
 *
 * Nothing is said before `ready`, which is when the sweep of this run has
 * answered: the sweep judges by what was said before as well, so that a
 * page that read less than there is takes nothing a saved snippet holds. Once
 * it has answered, what the snippets hold as they were read (`atRead`, and
 * what came since) is said at once: what was said before has done what it
 * was kept for, and it may be long out of date, since snippets that came from
 * the writer's other devices while no page had the notebook open, and
 * snippets deleted there, are in no list that was said. Where the sweep
 * failed (`ready` gives false) it may be asked for again in this run, and
 * what was said before is left for it: only another list than was read is
 * said then.
 */
function sayHeld(notebook: Notebook, said: Said, atRead: string[], ready: Promise<boolean>) {
  let begun = false;
  let changed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const look = () => {
    timer = undefined;
    if (notebook.closed) return;
    const files = notebook.summary().files;
    const before = said.files;
    if (before && files.length === before.length && files.every((hash, i) => hash === before[i]))
      return;
    said.files = files;
    notebookSayHeld(files).catch((error) => {
      // Not said: it is said with the next change.
      if (said.files === files) said.files = before;
      console.warn('which files the snippets hold could not be said', error);
    });
  };
  const soon = () => {
    timer ??= setTimeout(look, SAY_HELD_AFTER);
  };
  notebook.doc.on('update', () => {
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

class TheNotebook {
  /** The notebook, once it has been read. */
  current = $state.raw<Notebook | null>(null);
  /** Why it could not be read, where it could not. */
  failure = $state<string | null>(null);
  /**
   * Whether its readable copy is written, and whether the files no snippet
   * holds are swept out of the store: both, but on a phone (stage 2 of
   * `docs/plans/an-app-for-android.md`), whose page sets them before
   * `open()`: nobody reads a copy in the app's own folder, and a phone
   * sweeps no file.
   */
  readable = true;
  sweeps = true;
  #opening: Promise<Notebook> | null = null;

  /** The notebook, read once: the same promise while it is being read and after. */
  open(): Promise<Notebook> {
    this.#opening ??= this.#read().catch((error) => {
      this.failure = error instanceof Error ? error.message : String(error);
      // Asked again, it is read again.
      this.#opening = null;
      throw error;
    });
    return this.#opening;
  }

  async #read(): Promise<Notebook> {
    void loadWhence();
    // It listens before it reads. What a round of the synchronization
    // writes while the notebook is read is in its log, perhaps after what
    // was read of it, and is told once: heard here and kept, it is applied
    // when the notebook has been read.
    const heard: Uint8Array[] = [];
    let read: Notebook | null = null;
    const unlisten = await onNotebookUpdate((update) => {
      if (read) read.applyFromWindow(update);
      else heard.push(update);
    }).catch((error) => {
      console.warn('the changes of other windows to the notebook are not heard', error);
      return () => {};
    });
    const said: Said = { files: null };
    let notebook: Notebook;
    try {
      // Whether a round of the synchronization is to come before notes of the old shape are reshaped.
      await sync
        .follow()
        .catch((error) =>
          console.warn('the status of the synchronization is not known to the notebook', error),
        );
      const loaded = await notebookLoad();
      // A notebook of a later form of the texts is not opened, as a project is not (ADR 0111).
      if (formOfStored(loaded.state, loaded.updates) > FORM)
        throw new LaterForm(t('notebook-later'));
      notebook = this.#made(said);
      notebook.load(loaded.state, loaded.updates);
      // Brought to the shape of snippets once the folder from before is kept, or left as it is.
      await notebook.reshaped;
    } catch (error) {
      // Asked again, it listens again.
      unlisten();
      throw error;
    }
    let swept!: (answered: boolean) => void;
    const ready = new Promise<boolean>((resolve) => (swept = resolve));
    sayHeld(notebook, said, notebook.summary().files, ready);
    // What was heard meanwhile, and from now on every change as it comes.
    read = notebook;
    for (const update of heard) {
      try {
        notebook.applyFromWindow(update);
      } catch (error) {
        console.error('a change heard while the notebook was read could not be applied', error);
      }
    }
    // What is not yet written goes to the log first; then the whole is written.
    beforeClose(async () => {
      await notebook.flush();
      const error = notebook.saveError;
      if (notebook.unwritten && error) throw new Error(error);
    }, 'first');
    // Then its readable copy, where one waits.
    beforeClose(async () => {
      await notebook.snapshot();
      await notebook.finishCopy();
    });
    // The notebook is given to whoever asked for it without waiting for the sweep.
    if (this.sweeps)
      notebookSweep(notebook.summary().files).then(
        () => swept(true),
        (error) => {
          console.warn('the files no snippet holds could not be swept', error);
          swept(false);
        },
      );
    else swept(true);
    this.failure = null;
    this.current = notebook;
    // Once the sweep has answered, which judges the files held alone as they were when the run began.
    void ready.then(() => keepToFiles(notebook));
    return notebook;
  }

  /** A notebook that is written through the shell, with nothing read into it yet. */
  #made(said: Said): Notebook {
    return new Notebook(
      {
        append: (update, _here, time) => notebookAppend(update, time),
        saveState: async (state, summary) => {
          await notebookSaveState(state, summary);
          said.files = summary.files;
        },
        ...(this.readable && {
          readable: (nb: Notebook) => {
            const { org, pictures, files } = orgOfNotebook(nb);
            return notebookReadableWrite(org, pictures, files);
          },
        }),
      },
      {
        hold: (hashes) => {
          notebookHold(hashes).catch((error) =>
            console.warn('the files a snippet holds could not be said to the store', error),
          );
        },
        keepBefore: () => notebookKeepBefore(),
        synchronized: () => (sync.roundReached ? null : sync.untilRoundReached()),
      },
    );
  }

  /** The notebook as the holder of the texts of its snippets, once it is open. */
  holder(): TextHolder | null {
    return this.current ? holderOfNotebook(this.current) : null;
  }
}

export const theNotebook = new TheNotebook();
