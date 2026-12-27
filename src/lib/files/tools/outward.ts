/**
 * What takes a file of the store out of Glaukopis, from wherever it is seen
 * or reached: opened in another program, copied, shown in the file manager.
 * The menus that have their own items for a file put these among them
 * (`outwardItems`); a picture or a file with no menu of its own gets them on
 * the right button from the window (`storeFileAt`), by what it is marked
 * with: `data-store-file` with its hash, or a picture of a text,
 * `img[data-picture]` with its hash and ending.
 *
 * Copied, a file goes on the clipboard as a file manager copies files, and
 * a picture alone as a picture too (Linux, through GTK); where the system's
 * clipboard is not written so, a picture is copied by the page as PNG, and
 * no other file is offered to be copied.
 */

import Copy from '@lucide/svelte/icons/copy';
import AppWindow from '@lucide/svelte/icons/app-window';
import ExternalLink from '@lucide/svelte/icons/external-link';
import FolderOpen from '@lucide/svelte/icons/folder-open';
import { clipboardFiles } from '$lib/api/clipboard';
import { attachmentReveal } from '$lib/api/library';
import { notebookFile } from '$lib/api/notebook';
import { pictures } from '../pictures.svelte';
import { t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { pastesThroughGtk } from '$lib/shell/paste';
import type { FileView } from '$lib/api/files';
import { openAsking, openLabel, openStored, openWithItems } from './open-with.svelte';

/** A file of the store as the items need it: its hash, and its ending where it is a picture. */
export interface Outward {
  hash: string;
  /** The ending of its name, by which a picture is known; empty where it is not known. */
  extension?: string;
}

/** Files of the library as the items take them: by the ending of where they are, which is their own. */
export function outwardOf(files: readonly FileView[]): Outward[] {
  return files.map((f) => ({ hash: f.hash, extension: fileEnding(f.path) }));
}

const PICTURE_ENDINGS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'tif', 'tiff', 'bmp', 'svg']);

function isPicture(file: Outward): boolean {
  return PICTURE_ENDINGS.has((file.extension ?? '').toLowerCase());
}

/** Whether these can be copied on this system: any files on Linux, one picture elsewhere. */
export function canCopy(files: readonly Outward[]): boolean {
  if (!files.length) return false;
  return pastesThroughGtk || (files.length === 1 && isPicture(files[0]));
}

/** Where a file of the store is, by its hash, for the calls that take its path. */
async function pathOf(hash: string): Promise<string> {
  return (await notebookFile(hash)).path;
}

/** Opens a file of the store in the program chosen for its type, else the system's. */
export async function openElsewhere(hash: string) {
  try {
    await openStored(await pathOf(hash));
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
  }
}

/** Asks which program a file of the store is opened in. */
export async function openWith(hash: string) {
  try {
    const file = await notebookFile(hash);
    await openAsking(file.path, file.name);
  } catch (error) {
    notifyError(t('library-file-open-failed'), error);
  }
}

/**
 * *Open with…* for one file: asked at once, or, where a program is
 * remembered for its type, a menu of another and the system's own.
 */
export function openWithItem(path: string, name: string): MenuItem {
  const choices = openWithItems(path, name);
  return choices
    ? { kind: 'submenu', label: t('files-open-with'), icon: AppWindow, items: choices }
    : {
        label: t('files-open-with'),
        icon: AppWindow,
        action: () => void openAsking(path, name),
      };
}

export async function revealFile(hash: string) {
  try {
    await attachmentReveal(await pathOf(hash));
  } catch (error) {
    notifyError(t('files-reveal-failed'), error);
  }
}

/**
 * Copies these files. Where the core cannot write the clipboard, one picture
 * is written by the page as PNG: asked for at once, while the press that
 * asked for it still counts, with what it holds coming after.
 */
export async function copyFiles(files: readonly Outward[]) {
  if (!files.length) return;
  try {
    if (pastesThroughGtk && (await clipboardFiles(files.map((f) => f.hash)))) {
      notifyOk(t('files-copied', { count: files.length }));
      return;
    }
    if (files.length !== 1 || !isPicture(files[0])) throw new Error('not on this system');
    const { hash, extension = '' } = files[0];
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngOf(hash, extension) })]);
    notifyOk(t('files-copied', { count: 1 }));
  } catch (error) {
    notifyError(t('files-copy-failed'), error);
  }
}

/** A picture of the store as PNG, drawn anew where it is not one. */
async function pngOf(hash: string, extension: string): Promise<Blob> {
  const url = await shownUrl(hash, extension);
  const blob = await (await fetch(url)).blob();
  if (blob.type === 'image/png') return blob;
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  return new Promise((resolve, reject) =>
    canvas.toBlob((png) => (png ? resolve(png) : reject(new Error('no PNG'))), 'image/png'),
  );
}

/** The address a picture is shown by, once it has been read. */
export function shownUrl(hash: string, extension: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const began = Date.now();
    const look = () => {
      const shown = pictures.of(hash, extension);
      if (shown.url) resolve(shown.url);
      else if (shown.state !== 'reading' || Date.now() - began > 10_000)
        reject(new Error(shown.state === 'unread' ? shown.why : 'not here'));
      else setTimeout(look, 50);
    };
    look();
  });
}

/**
 * The items for these files: Open in another program, Open with… and Show
 * in the file manager for one, Copy for as many as can be copied here. `copyLabel`
 * names what is copied where Copy alone would not say it; with null the menu
 * has a Copy of its own. `copyKeys` are the keys that copy where the menu is.
 */
export function outwardItems(
  files: readonly Outward[],
  copyLabel?: string | null,
  copyKeys?: string,
): MenuItem[] {
  const one = files.length === 1 ? files[0] : null;
  return [
    ...(one
      ? [
          {
            label: openLabel(one.extension ?? ''),
            icon: ExternalLink,
            action: () => void openElsewhere(one.hash),
          } as MenuItem,
          {
            label: t('files-open-with'),
            icon: AppWindow,
            action: () => void openWith(one.hash),
          } as MenuItem,
        ]
      : []),
    ...(copyLabel !== null && canCopy(files)
      ? [
          {
            label:
              copyLabel ??
              (one ? t('files-copy') : t('files-copy-chosen', { count: files.length })),
            icon: Copy,
            shortcut: copyKeys,
            action: () => void copyFiles(files),
          } as MenuItem,
        ]
      : []),
    ...(one
      ? [
          {
            label: t('files-reveal'),
            icon: FolderOpen,
            action: () => void revealFile(one.hash),
          } as MenuItem,
        ]
      : []),
  ];
}

/**
 * The file of the store a press of the right button fell on, where it fell
 * on a picture or a file marked as one; none elsewhere.
 */
export function storeFileAt(target: EventTarget | null): Outward | null {
  if (!(target instanceof Element)) return null;
  const marked = target.closest<HTMLElement>('[data-store-file], img[data-picture]');
  if (!marked) return null;
  if (marked.dataset.storeFile) {
    return { hash: marked.dataset.storeFile, extension: marked.dataset.storeEnding ?? '' };
  }
  const [hash, extension] = (marked.dataset.picture ?? '').split('.');
  return hash ? { hash, extension: extension ?? '' } : null;
}
