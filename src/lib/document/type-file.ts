/**
 * A type of one's own given to others as a file, `<its name>.glaukopis-type`,
 * and taken in from one (the plan of the typesetting, step 22). The file is
 * written and read by the core (`templates/file.rs`), with the fonts the type
 * carries, the pictures of its design and its reference style where that is
 * one of the writer's own; here are the dialogs that ask where, what is said
 * of it, and the list of types read again once one is taken in.
 *
 * *Save as a file…* is an entry of the menu of a type of one's own
 * (`typeFileItems`); *Take in a type…* stands where the types are listed in
 * the tab *Type* of Document properties.
 */

import { open as chooseFile, save } from '@tauri-apps/plugin-dialog';
import FileDown from '@lucide/svelte/icons/file-down';
import {
  TYPE_ENDING,
  templatesTakeIn,
  templatesWriteFile,
  type TemplateSummary,
} from '$lib/api/templates';
import { t } from '$lib/i18n';
import { testHook } from '$lib/shell/testing';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { safeFileName } from '$lib/util/file-name';
import { documents } from './documents.svelte';

/** The name of a type's file: its name, as a file may be called on every system. */
export function typeFileName(name: string): string {
  return `${safeFileName(name, 'type')}.${TYPE_ENDING}`;
}

/** A path with the ending of a type's file, which not every system adds to a name written without it. */
export const withEnding = (path: string) =>
  path.toLowerCase().endsWith(`.${TYPE_ENDING}`) ? path : `${path}.${TYPE_ENDING}`;

/** Writes a type of one's own as a file at `path`, and says so. */
export async function saveTypeAt(id: string, name: string, path: string): Promise<boolean> {
  try {
    await templatesWriteFile(id, path);
    notifyOk(t('type-file-saved', { name }));
    return true;
  } catch (error) {
    notifyError(t('type-file-save-failed'), error);
    return false;
  }
}

/** Asks where a type of one's own is to be saved as a file, and saves it there. */
export async function saveTypeAsFile(id: string, name: string): Promise<void> {
  const path = await save({
    title: t('type-file-save-title'),
    defaultPath: typeFileName(name),
    filters: [{ name: t('type-file-filter'), extensions: [TYPE_ENDING] }],
  });
  if (path) await saveTypeAt(id, name, withEnding(path));
}

/**
 * Takes in a type from its file at `path`, among the writer's own, and has
 * the types read again so that it is listed at once. Gives it as the list
 * has it; nothing where it could not be taken in, which is said.
 */
export async function takeInTypeAt(path: string): Promise<TemplateSummary | null> {
  try {
    const taken = await templatesTakeIn(path);
    await documents.reload();
    notifyOk(t('type-file-taken-in', { name: taken.name }));
    return taken;
  } catch (error) {
    notifyError(t('type-file-take-in-failed'), error);
    return null;
  }
}

/** Asks for the file of a type, and takes it in. */
export async function takeInType(): Promise<TemplateSummary | null> {
  const path = await chooseFile({
    title: t('type-file-take-in-title'),
    multiple: false,
    filters: [{ name: t('type-file-filter'), extensions: [TYPE_ENDING] }],
  });
  return typeof path === 'string' ? takeInTypeAt(path) : null;
}

/** The entries of the menu of a type of one's own that give it to others: *Save as a file…*. */
export function typeFileItems(type: { id: string; name: string }): MenuItem[] {
  return [
    {
      label: t('type-file-save'),
      icon: FileDown,
      action: () => void saveTypeAsFile(type.id, type.name),
    },
  ];
}

// The e2e scripts save and take in where the dialogs that ask for a file cannot be answered.
testHook('__glaukopisTypeFile', {
  save: (id: string, path: string) =>
    saveTypeAt(id, documents.templateSummary(id)?.name ?? id, path),
  takeIn: (path: string) => takeInTypeAt(path),
});
