/** An image of this computer that is asked for, to be added to the pages: taken into the library as it is chosen. */

import { open } from '@tauri-apps/plugin-dialog';
import { PICTURE_ENDINGS, pictures } from '$lib/files/pictures.svelte';
import { t } from '$lib/i18n';
import type { PictureOf } from './picture';

/** Asks for the file of an image, and gives its path; nothing where none was chosen. */
export async function pictureFileChosen(): Promise<string | null> {
  const chosen = await open({
    title: t('pages-add-picture-choose'),
    multiple: false,
    filters: [{ name: t('figures-picture-files'), extensions: PICTURE_ENDINGS }],
  });
  return typeof chosen === 'string' ? chosen : null;
}

/** The same, taken into the library. */
export async function pictureChosen(): Promise<PictureOf | null> {
  const path = await pictureFileChosen();
  return path ? pictures.addFile(path) : null;
}
