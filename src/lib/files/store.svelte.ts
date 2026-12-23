/**
 * The files of the library as the interface holds them: the folders, and
 * what is known of each file, with the references it belongs to. What is
 * done to them is in `tools/doing.svelte.ts`.
 */

import FileIcon from '@lucide/svelte/icons/file';
import FileText from '@lucide/svelte/icons/file-text';
import FileType from '@lucide/svelte/icons/file-type';
import Type from '@lucide/svelte/icons/type';
import ImageIcon from '@lucide/svelte/icons/image';
import {
  filesList,
  type FileFolder,
  type FileKind,
  type FileView,
  type Proposal,
} from '$lib/api/files';
import type { StoredFile, Summary } from '$lib/api/library';
import { descendants } from '$lib/ui/folders';
import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { forgetChanged, forgetStale } from './kept';

/** What files dragged from the list are, for what takes them. Not 'files': that is what comes from the desktop. */
export const FILES_DRAGGED = 'library-files';

class FilesState {
  loaded = $state(false);
  folders = $state.raw<FileFolder[]>([]);
  files = $state.raw<FileView[]>([]);

  #byHash = $derived(new Map(this.files.map((f) => [f.hash, f])));
  #folderIds = $derived(new Set(this.folders.map((f) => f.id)));
  #loading: Promise<void> | null = null;

  load(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    return this.reload();
  }

  reload(): Promise<void> {
    if (!this.#loading) {
      this.#loading = filesList()
        .then((listing) => {
          // What was found out and decided is kept for the session; only what no longer holds goes.
          forgetStale(this.files, listing.files, proposals, decisions);
          this.folders = listing.folders;
          this.files = listing.files;
          this.loaded = true;
        })
        .catch((error) => {
          notifyError(t('files-unread'), error);
        })
        .finally(() => {
          this.#loading = null;
        });
    }
    return this.#loading;
  }

  get(hash: string | null | undefined): FileView | undefined {
    return hash ? this.#byHash.get(hash) : undefined;
  }

  folder(id: string | null | undefined): FileFolder | undefined {
    return id ? this.folders.find((f) => f.id === id) : undefined;
  }

  /** The folder a file stands in, where that is a folder that exists; else the top. */
  folderOf(file: FileView): string | null {
    return file.folder && this.#folderIds.has(file.folder) ? file.folder : null;
  }

  /** The folder and every folder under it, by id. */
  descendants(id: string): Set<string> {
    return descendants(this.folders, id);
  }

  /**
   * The files of a folder, or of the top where it is null; with `below`,
   * those of the folders under it too, which for the top is all of them.
   */
  inFolder(id: string | null, below = true): FileView[] {
    if (id === null) return below ? this.files : this.files.filter((f) => !this.folderOf(f));
    const ids = below ? this.descendants(id) : new Set([id]);
    return this.files.filter((f) => {
      const at = this.folderOf(f);
      return at !== null && ids.has(at);
    });
  }

  /** After a file was changed, or taken in. */
  put(view: FileView) {
    // A file given to a reference, or taken from one, has its going-through to come anew.
    forgetChanged(this.get(view.hash), view, decisions);
    const i = this.files.findIndex((f) => f.hash === view.hash);
    if (i >= 0) {
      const next = this.files.slice();
      next[i] = view;
      this.files = next;
    } else {
      this.files = [...this.files, view];
    }
  }

  forget(hash: string) {
    proposals.delete(hash);
    decisions.delete(hash);
    this.files = this.files.filter((f) => f.hash !== hash);
  }

  setFolders(folders: FileFolder[]) {
    this.folders = folders;
  }
}

export const files = new FilesState();

/** What a file of the going-through is to become: the proposal, another reference, a new one, or nothing yet. */
export interface Decision {
  choice: 'this' | 'other' | 'new' | 'later';
  /** Which of the proposal's matches, where it has several. */
  match: number;
  /** The reference chosen by hand, or made, for 'other' and 'new'. */
  chosen: Summary | null;
}

/** What was found out of each file in this session, by hash: not found out again. */
export const proposals = new Map<string, Proposal>();
/** What was decided of each, by hash, so that a going-through closed and opened again shows it. */
export const decisions = new Map<string, Decision>();

/** The icon of each kind of file. */
export const KIND_ICONS: Record<FileKind, typeof FileIcon> = {
  pdf: FileText,
  picture: ImageIcon,
  document: FileType,
  font: Type,
  other: FileIcon,
};

export function kindWords(kind: FileKind): string {
  return t(`files-kind-${kind}`);
}

/** A file of the library as the dialogs of a reference's files take it. */
export function storedOf(file: FileView): StoredFile {
  return {
    path: file.path,
    name: file.name,
    size: file.size,
    exists: file.exists,
    hash: file.hash,
    kind: file.kind,
  };
}
