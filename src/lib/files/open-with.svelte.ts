/**
 * A file of the store opened in another program (record 0161): the one the
 * system has for it, unless a program was chosen for files of its type on
 * this computer, which *Open in another program* then names (*Open in
 * GIMP*). *Open with…* asks by the system's own window where it has one
 * (Linux: the portal's chooser; Windows: *Open with*), which opens the file
 * itself and does not say what was chosen; elsewhere (macOS) the program is
 * chosen as a file, an application, and remembered.
 *
 * The type of a file is the ending of where it is kept, which is its own
 * whatever it is called in the lists.
 */

import { open } from '@tauri-apps/plugin-dialog';
import { attachmentOpen, attachmentOpenAsking, attachmentOpenWith } from '$lib/api/library';
import { t } from '$lib/i18n';
import { onMac } from '$lib/shell/platform.svelte';
import { settings } from '$lib/state/settings.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';

/** A program chosen for a type of file: where it is, and what it is called. */
export interface ChosenProgram {
  program: string;
  name: string;
}

/** The type of the file kept at this path, as a program is remembered for it. */
export function typeOf(path: string): string {
  return fileEnding(path);
}

/** The program chosen for files of this type, where one was. */
export function programFor(type: string): ChosenProgram | null {
  return (type && settings.value.openWith[type.toLowerCase()]) || null;
}

/** What a program is called, from where it is: its file's name without the ending. */
export function programName(path: string): string {
  const file =
    path
      .replace(/[\\/]+$/, '')
      .split(/[\\/]/)
      .pop() ?? path;
  const dot = file.lastIndexOf('.');
  return dot > 0 ? file.slice(0, dot) : file;
}

/** *Open in another program*, or *Open in GIMP* where GIMP was chosen for the type. */
export function openLabel(type: string): string {
  const chosen = programFor(type);
  return chosen ? t('files-open-in', { program: chosen.name }) : t('files-open-elsewhere');
}

function remember(type: string, chosen: ChosenProgram | null) {
  if (!type) return;
  const all = { ...settings.value.openWith };
  if (chosen) all[type.toLowerCase()] = chosen;
  else delete all[type.toLowerCase()];
  settings.set('openWith', all);
}

/** Opens a file of the store in the program chosen for its type, else the system's. */
export async function openStored(path: string) {
  const chosen = programFor(typeOf(path));
  try {
    if (chosen) await attachmentOpenWith(path, chosen.program);
    else await attachmentOpen(path);
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
  }
}

/**
 * Asks which program to open the file in: the system's own window where it
 * has one, which opens it and keeps the choice as the system keeps it, so
 * that what Glaukopis remembered for the type goes; else a program chosen as
 * a file, which is remembered for the type.
 */
export async function openAsking(path: string, name: string) {
  try {
    if (await attachmentOpenAsking(path)) {
      remember(typeOf(path), null);
      return;
    }
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
    return;
  }
  await chooseProgram(path, name);
}

/** A program chosen as a file, remembered for the type, and the file opened in it. */
export async function chooseProgram(path: string, name: string) {
  const mac = onMac();
  const chosen = await open({
    title: t('files-open-with-title', { name }),
    multiple: false,
    directory: false,
    defaultPath: mac ? '/Applications' : undefined,
    filters: mac ? [{ name: t('files-open-with-programs'), extensions: ['app'] }] : undefined,
  });
  const program = Array.isArray(chosen) ? chosen[0] : chosen;
  if (!program) return;
  const picked = { program, name: programName(program) };
  try {
    await attachmentOpenWith(path, picked.program);
    remember(typeOf(path), picked);
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
  }
}

/**
 * What *Open with…* offers where a program is remembered for the type:
 * another, or the system's own again. Nothing where none is: it asks at once.
 */
export function openWithItems(path: string, name: string): MenuItem[] | null {
  if (!programFor(typeOf(path))) return null;
  return [
    { label: t('files-open-with-other'), action: () => void openAsking(path, name) },
    {
      label: t('files-open-with-system'),
      action: () => {
        remember(typeOf(path), null);
        void openStored(path);
      },
    },
  ];
}
