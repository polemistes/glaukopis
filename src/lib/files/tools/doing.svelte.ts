/**
 * What is done to the files of the library, wherever it is asked for: taken in, exported, moved, named, given
 * to references and taken from them, removed. The files and the references are brought up to
 * date together.
 */

import { SvelteSet } from 'svelte/reactivity';
import {
  fileAssign,
  filesAssign,
  fileRename,
  filesExport,
  filesStop,
  filesTakeIn,
  fileUnassign,
  filesLeftEmpty,
  filesMove,
  filesNameByReference,
  filesRemove,
  filesUnassign,
  onFilesProgress,
  type FileView,
  type ExportSelection,
  type Exported,
  type TakenIn,
} from '$lib/api/files';
import { open } from '@tauri-apps/plugin-dialog';
import type { ProjectInfo } from '$lib/api/projects';
import { revealPath } from '$lib/api/system';
import { isBackendError } from '$lib/api/backend';
import { libraryRemove, type Summary } from '$lib/api/library';
import { listed, t } from '$lib/i18n';
import { shortLabel } from '$lib/references/format';
import { dialogs } from '$lib/references/references.svelte';
import { fold, library } from '$lib/references/library.svelte';
import { projects } from '$lib/projects/projects.svelte';
import { ask } from '$lib/ui/confirm.svelte';
import { describeError, notify, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
import { newId } from '$lib/util/id';
import { decisions, files } from '../store.svelte';

/** What the last going-through did, while the application is open, so that it can be undone at once. */
export interface Done {
  /**
   * The files given to references, each with the reference it went to; an
   * empty `id` where it went to a reference made from the services'
   * description, which `made` takes back.
   */
  assigned: { hash: string; id: string }[];
  /** The references made in the going-through. */
  made: string[];
}

/** Files are to be exported: whether a references.bib goes with them is asked, before the folder is. */
export interface ExportRequest {
  selection: ExportSelection;
  /** How many files are to be written. */
  count: number;
  resolve: (withBib: boolean | null) => void;
}

/** The dialogs of the files, which `view/FilesHost.svelte` shows. */
class FilesUi {
  /** The files being gone through (`view/GoThroughDialog.svelte`). */
  going = $state.raw<string[] | null>(null);
  /** The file whose reference is being found (`view/FindReferenceDialog.svelte`). */
  finding = $state.raw<string | null>(null);
  exporting = $state.raw<ExportRequest | null>(null);
  /** What the last going-through did, to be undone at once; `null` once it is undone. */
  lastDone = $state.raw<Done | null>(null);
  /** The message that offers to undo it, while it stands. */
  lastToast: number | null = null;
  /** The folders whose bar of unassigned files is hidden for the session; `null` is the top. */
  barHidden = new SvelteSet<string | null>();
  /** A new folder that is to be named in the tree of the folders, in the one given or at the top. */
  folderAsked = $state.raw<{ parent: string | null } | null>(null);
  /** The folders folded in the tree. */
  collapsed = new SvelteSet<string>();
}

export const filesUi = new FilesUi();

/** Opens the going-through over these files, where one is. */
export function goThrough(hashes: string[]) {
  if (!hashes.length) return;
  filesUi.going = hashes;
}

/** Opens the finding of one file's reference, where one is. */
export function findReference(hash: string) {
  filesUi.finding = hash;
}

/**
 * Whether a file belongs to no reference and may be given one: a font is of
 * the documents that are set in it, and the profile of a press of those that
 * carry it.
 */
export const isUnassigned = (file: FileView) =>
  !file.references.length && file.kind !== 'font' && !profileIn(file.hash, file.path).length;

/** The files of a folder and those under it, or of all, that belong to no reference. */
export function unassignedIn(folder: string | null): string[] {
  return files
    .inFolder(folder, true)
    .filter(isUnassigned)
    .map((f) => f.hash);
}

/** Whether a references.bib went with the last export, offered again. */
let lastWithBib = true;

/** What came of an export, in words. */
export function exportedWords(out: Exported): string {
  const parts = [t('files-exported', { count: out.files })];
  if (out.folders) parts.push(t('files-exported-folders', { count: out.folders }));
  if (out.bib) parts.push(t('files-exported-bib'));
  if (out.stopped) parts.push(t('files-exported-stopped', { count: out.total - out.files }));
  if (out.problems.length) parts.push(t('files-problems', { count: out.problems.length }));
  return listed(parts);
}

/**
 * Exports files into a folder: what is written, and whether a references.bib
 * goes with it, is said and asked first; then the folder is asked for. The
 * folders of the store become folders on disk, and each file is named by its
 * reference. How far it has come is shown at the foot of the window, where
 * it can be stopped.
 */
export async function exportFiles(selection: ExportSelection, count: number): Promise<void> {
  if (!count) return;
  const withBib = await new Promise<boolean | null>((resolve) => {
    filesUi.exporting?.resolve(null);
    filesUi.exporting = { selection, count, resolve };
  });
  filesUi.exporting = null;
  if (withBib === null) return;
  lastWithBib = withBib;
  const into = await open({ title: t('files-export-folder-title'), directory: true });
  if (!into || Array.isArray(into)) return;
  const ticket = newId();
  dialogs.working = t('files-exporting', { count });
  dialogs.stop = () => void filesStop(ticket).catch(() => {});
  const unlisten = await onFilesProgress(ticket, ({ done, total, name }) => {
    if (name && total > 1)
      dialogs.working = t('files-exporting-progress', { done: done + 1, count: total, name });
  });
  try {
    const out = await filesExport(selection, into, withBib, ticket);
    toasts.show(
      {
        kind: out.problems.length ? 'error' : 'ok',
        message: exportedWords(out),
        detail: out.problems.length ? out.problems.slice(0, 4).join('\n') : undefined,
        action: {
          label: t('files-exported-show'),
          run: () => void revealPath(into).catch((e) => notifyError(t('files-reveal-failed'), e)),
        },
      },
      out.problems.length ? 9000 : 6000,
    );
  } catch (error) {
    notifyError(t('files-export-failed'), error);
  } finally {
    unlisten();
    dialogs.working = null;
    dialogs.stop = null;
  }
}

/** Whether a references.bib is offered as going with the export, as it did last. */
export function withBibAtFirst(): boolean {
  return lastWithBib;
}

/** "Nagy 1979": a reference as a file's line names it. */
export function referenceWords(reference: Summary): string {
  return shortLabel(reference);
}

/**
 * The words a file is named by where it stands in for its reference: in a
 * tab, the file chooser, the tree under a side's chevron. Its
 * reference's short form, the title and the file's name in the tooltip;
 * the file's name where it belongs to no reference.
 */
export function fileLabel(
  file: FileView | undefined,
  fallback = '',
): { name: string; title: string; named: boolean } {
  const reference = file?.references[0];
  if (!file) return { name: fallback, title: fallback, named: false };
  if (!reference) return { name: file.name, title: file.name, named: false };
  const title = [reference.title, file.name].filter(Boolean).join('\n');
  return { name: referenceWords(reference), title, named: true };
}

/**
 * Whether a file answers to what is searched for: every word, as a word or
 * the beginning of one, in its name, where it came from, or the authors
 * and the title of a reference it belongs to.
 */
export function fileMatches(file: FileView, query: string): boolean {
  const words = fold(query).split(' ').filter(Boolean);
  if (!words.length) return true;
  let hay = searched.get(file);
  if (hay === undefined) {
    hay =
      ' ' +
      fold(
        [
          file.name,
          file.origin ?? '',
          ...file.references.flatMap((r) => [r.authors, r.title, r.year]),
        ].join(' '),
      );
    searched.set(file, hay);
  }
  return words.every((w) => hay.includes(' ' + w));
}

/**
 * What is searched in each file, made once: a file is read anew whenever it
 * changes, and folded again for every letter typed in a search over
 * thousands it made the field stutter.
 */
const searched = new WeakMap<FileView, string>();

/** What came of taking files in, in words: the new, those already there, the folders made, the problems. */
export function takenWords(taken: TakenIn): string {
  const parts: string[] = [];
  if (taken.files.length) parts.push(t('files-taken-in', { count: taken.files.length }));
  if (taken.same.length) parts.push(t('files-same', { count: taken.same.length }));
  if (taken.folders) parts.push(t('files-folders-made', { count: taken.folders }));
  if (taken.problems.length) parts.push(t('files-problems', { count: taken.problems.length }));
  return listed(parts) || t('files-taken-none');
}

/**
 * Takes files and folders in, into `folder`, a folder with the folders in
 * it where `structure` is asked for. How far it has come is shown at the
 * foot of the window, where it can be stopped; what came of it is told.
 */
export async function takeIn(
  paths: string[],
  folder: string | null,
  structure: boolean,
): Promise<TakenIn | null> {
  if (!paths.length) return null;
  const ticket = newId();
  dialogs.working = t('files-taking-in', { count: paths.length });
  dialogs.stop = () => void filesStop(ticket).catch(() => {});
  const unlisten = await onFilesProgress(ticket, ({ done, total, name }) => {
    if (name && total > 1)
      dialogs.working = t('files-taking-in-progress', { done: done + 1, count: total, name });
  });
  try {
    const taken = await filesTakeIn(paths, folder, structure, ticket);
    await files.reload();
    const words = takenWords(taken);
    // The bar offers to go through what is new, wherever it was hidden.
    if (taken.files.length) filesUi.barHidden.clear();
    if (taken.problems.length) notifyError(words, taken.problems.slice(0, 4).join('\n'));
    else notifyOk(words);
    return taken;
  } catch (error) {
    if (!(isBackendError(error) && error.kind === 'stopped'))
      notifyError(t('files-take-in-failed'), error);
    await files.reload();
    return null;
  } finally {
    unlisten();
    dialogs.working = null;
    dialogs.stop = null;
  }
}

/**
 * The projects in which a file is a figure, by what each said it used when
 * it was last saved.
 */
export function figuresIn(hash: string): ProjectInfo[] {
  return projects.list.filter((p) => (p.pictures ?? []).includes(hash));
}

/** The projects that carry a file as a font they are set in, by what each said when it was last saved. */
export function fontIn(hash: string): ProjectInfo[] {
  return projects.list.filter((p) => (p.fonts ?? []).includes(hash));
}

/** The endings of the files of profiles of presses, as `document/profiles.ts` takes them in. */
const PROFILE_ENDING = /\.ic[cm]$/i;

/**
 * The projects that carry a file as the profile of a press they are exported
 * for, by what each said when it was last saved. Only a file that ends in the
 * store as a profile does is looked for, where its path is given.
 */
export function profileIn(hash: string, path?: string): ProjectInfo[] {
  if (path !== undefined && !PROFILE_ENDING.test(path)) return [];
  return projects.list.filter((p) => (p.profiles ?? []).includes(hash));
}

/** Whether the tabs beside a project's text, as they were kept, hold the file. */
function inTabs(sources: unknown, hash: string): boolean {
  const tabs = (sources as { tabs?: unknown } | null | undefined)?.tabs;
  return Array.isArray(tabs) && tabs.some((tab) => (tab as { file?: unknown })?.file === hash);
}

/**
 * The projects that use a file: those in which it is a
 * figure, a font they are set in or the profile of a press they carry, and those that have it in the tabs beside their text, by what
 * each said when it was last saved, without opening any.
 */
export function usedIn(hash: string): ProjectInfo[] {
  return projects.list.filter(
    (p) =>
      (p.pictures ?? []).includes(hash) ||
      (p.fonts ?? []).includes(hash) ||
      (p.profiles ?? []).includes(hash) ||
      inTabs(p.sources, hash),
  );
}

/**
 * What is said of files that are to be removed, wherever it is asked for: in
 * how many projects any of them is a figure, which will show nothing in its
 * place, how many are set in a font among them, and how many are exported
 * for a press whose profile is. A sentence each, and none where no project
 * uses them.
 */
export function useSaid(chosen: readonly FileView[]): string[] {
  const hashes = new Set(chosen.map((f) => f.hash));
  const using = (of: (p: ProjectInfo) => string[] | undefined) =>
    projects.list.filter((p) => of(p)?.some((hash) => hashes.has(hash))).length;
  const many = hashes.size > 1;
  const said = (count: number, one: string, several: string) =>
    count ? [t(many ? several : one, { count })] : [];
  return [
    ...said(
      using((p) => p.pictures),
      'files-remove-used',
      'files-remove-many-used',
    ),
    ...said(
      using((p) => p.fonts),
      'files-remove-used-font',
      'files-remove-many-used-font',
    ),
    ...said(
      using((p) => p.profiles),
      'files-remove-used-profile',
      'files-remove-many-used-profile',
    ),
  ];
}

/**
 * Removes a file from the library, after asking, and saying which
 * references it belongs to and what uses it (`useSaid`). Removal is never
 * refused.
 */
export function removeFile(file: FileView): Promise<boolean> {
  const names = listed(file.references.map(referenceWords));
  const said = file.references.length
    ? t('files-remove-message-assigned', { count: file.references.length, names })
    : t('files-remove-message');
  return removeAsked(
    [file],
    t('files-remove-title', { name: file.name }),
    [said, ...useSaid([file])].join(' '),
  );
}

/** Removes several files at once, after asking once, with what is said of one. */
export function removeFiles(chosen: FileView[]): Promise<boolean> {
  if (chosen.length === 1) return removeFile(chosen[0]);
  if (!chosen.length) return Promise.resolve(false);
  const assigned = chosen.filter((f) => f.references.length).length;
  const said = assigned
    ? t('files-remove-many-assigned', { count: assigned })
    : t('files-remove-many-message');
  return removeAsked(
    chosen,
    t('files-remove-many-title', { count: chosen.length }),
    [said, ...useSaid(chosen)].join(' '),
  );
}

/**
 * Asks, and removes the files in one step. Where the removal leaves
 * folders empty, the question says how many, and the folders go with the
 * files or stay, as answered; folders that were empty before are not
 * asked about, and stay.
 */
async function removeAsked(chosen: FileView[], title: string, message: string): Promise<boolean> {
  const hashes = chosen.map((f) => f.hash);
  const emptied = await filesLeftEmpty(hashes).catch(() => [] as string[]);
  const answer = await ask({
    title,
    message: emptied.length
      ? `${message} ${t('files-remove-folders-left', { count: emptied.length })}`
      : message,
    confirm: emptied.length ? t('files-remove-with-folders') : t('files-remove'),
    alternative: emptied.length ? t('files-remove-keep-folders') : undefined,
    danger: true,
  });
  if (answer === 'cancel') return false;
  if (chosen.length > 1) dialogs.working = t('files-removing', { count: chosen.length });
  try {
    const removed = await filesRemove(hashes, answer === 'confirm' && emptied.length > 0);
    if (chosen.length > 1 || removed.folders) {
      const parts = [t('files-removed', { count: removed.files })];
      if (removed.folders) parts.push(t('files-removed-folders', { count: removed.folders }));
      notifyOk(listed(parts));
    }
    return true;
  } catch (error) {
    notifyError(t('files-remove-failed'), error);
    return false;
  } finally {
    dialogs.working = null;
    await files.reload();
    if (chosen.some((f) => f.references.length)) await library.reload();
  }
}

/** Makes a file one of a reference's. */
export async function assign(file: FileView, id: string): Promise<void> {
  try {
    files.put(await fileAssign(file.hash, id));
    await library.reload();
  } catch (error) {
    notifyError(t('files-assign-failed'), error);
  }
}

/**
 * Files that lie here are given to a reference, which one that belonged to another keeps too. Several
 * that are dragged there are asked about first, with how many: files that are each another work are
 * gone through. Whether they were given.
 */
export async function giveFiles(
  hashes: string[],
  to: { id: string; title: string },
  asked = false,
): Promise<boolean> {
  const count = hashes.length;
  if (!count) return false;
  if (asked && count > 1) {
    const answer = await ask({
      title: t('library-pane-attach-many-title', { count, title: to.title }),
      message: t('library-pane-attach-many-message'),
      confirm: t('library-pane-attach-many', { count }),
    });
    if (answer !== 'confirm') return false;
  }
  let added = 0;
  try {
    const failed = await filesAssign(hashes.map((hash) => ({ hash, id: to.id })));
    added = count - failed.length;
    if (failed.length) notifyError(t('files-assign-failed'), failed.slice(0, 4).join('\n'));
  } catch (error) {
    notifyError(t('files-assign-failed'), error);
  }
  await Promise.all([files.loaded ? files.reload() : null, library.reload()]);
  if (added) notifyOk(t('files-added-to', { count: added, title: to.title }));
  return added > 0;
}

/**
 * Of files that are to be given to references, those that do not belong to
 * theirs already: what a going-through changes, and what its undo takes
 * back. To be asked before they are given.
 */
export function newlyGiven(pairs: Done['assigned']): Done['assigned'] {
  return pairs.filter(({ hash, id }) => !files.get(hash)?.references.some((r) => r.id === id));
}

/** Takes a file from a reference; it stays among the files. */
export async function unassign(file: FileView, id: string): Promise<void> {
  try {
    files.put(await fileUnassign(file.hash, id));
    await library.reload();
  } catch (error) {
    notifyError(t('files-unassign-failed'), error);
  }
}

/**
 * Keeps what a going-through did as the last, to be undone, with the
 * message that tells of it, and of what went wrong in it, and offers to:
 * the message of the one before is taken away, so that no two offers stand
 * together, and each undoes what it tells of, never what came after it.
 */
export function rememberGoing(done: Done, words: string, problems: string[] = []): void {
  if (filesUi.lastToast !== null) toasts.dismiss(filesUi.lastToast);
  filesUi.lastDone = done;
  if (problems.length) console.error(words, problems);
  filesUi.lastToast = toasts.show(
    {
      kind: problems.length ? 'error' : 'ok',
      message: words,
      detail: problems.length ? problems.slice(0, 4).join('\n') : undefined,
      action: { label: t('files-going-undo'), run: () => void undoLast(done) },
    },
    // It stays until it is dismissed: what was done to many is undone at once.
    0,
  );
}

/**
 * Undoes a going-through, the last where none is named, at once: each file
 * taken back from the reference it was given to, and the references made in
 * it removed, their files staying in the library. What was decided of those
 * files is forgotten, so that a going-through opened again starts from the
 * proposals. Only the last can be undone: one that came before it is not,
 * since what came after may have built on it.
 */
export async function undoLast(done?: Done): Promise<void> {
  const last = filesUi.lastDone;
  if (!last || (done && done !== last)) return;
  filesUi.lastDone = null;
  if (filesUi.lastToast !== null) toasts.dismiss(filesUi.lastToast);
  filesUi.lastToast = null;
  const problems: string[] = [];
  let back = 0;
  for (const { hash } of last.assigned) decisions.delete(hash);
  const pairs = last.assigned.filter((p) => p.id);
  try {
    if (pairs.length) await filesUnassign(pairs);
    back = last.assigned.length;
  } catch (error) {
    problems.push(describeError(error) ?? '');
  }
  let removed = 0;
  if (last.made.length) {
    try {
      removed = await libraryRemove(last.made, false);
    } catch (error) {
      problems.push(describeError(error) ?? '');
    }
  }
  await Promise.all([files.reload(), library.reload()]);
  const parts = [t('files-going-undone', { count: back })];
  if (removed) parts.push(t('files-going-undone-made', { count: removed }));
  const words = listed(parts);
  if (problems.length) notifyError(words, problems.slice(0, 4).join('\n'));
  else notifyOk(words);
}

/** Puts files in a folder, or at the top in none. */
export async function moveFiles(hashes: string[], folder: string | null): Promise<void> {
  const moving = hashes.filter((h) => (files.get(h)?.folder ?? null) !== folder);
  if (!moving.length) return;
  try {
    await filesMove(moving, folder);
  } catch (error) {
    notifyError(t('files-move-failed'), error);
  } finally {
    await files.reload();
  }
}

/** What a file is called in the lists. */
export async function renameFile(file: FileView, name: string): Promise<void> {
  const wanted = name.trim();
  if (!wanted || wanted === file.name) return;
  try {
    files.put(await fileRename(file.hash, wanted));
  } catch (error) {
    notifyError(t('files-rename-failed'), error);
  }
}

/**
 * Names the files by their references, as export would name them; those of
 * no reference keep their names, and are told of. The library is read again
 * where a name changed, since a reference's pane lists its files by name.
 */
export async function nameByReference(hashes: string[]): Promise<void> {
  try {
    const named = await filesNameByReference(hashes);
    for (const view of named.files) files.put(view);
    if (named.files.length) await library.reload();
    const count = named.files.length;
    const kept = named.kept ? t('files-named-kept', { count: named.kept }) : undefined;
    if (count) toasts.show({ kind: 'ok', message: t('files-named', { count }), detail: kept });
    else if (kept) notify(kept);
    else notify(t('files-named-none'));
  } catch (error) {
    notifyError(t('files-rename-failed'), error);
  }
}
