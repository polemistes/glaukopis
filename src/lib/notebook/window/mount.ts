/**
 * The page of the window of a snippet, mounted by `main.ts` in
 * the window the shell labels `note` instead of the application: nothing
 * of the projects, the library or the notebook is loaded. The settings are
 * read, never written, for the window's language and its look (the theme,
 * the colours of one's own, the size of the interface and of the text);
 * then the snippet not sent before is shown in the field.
 */

import { mount } from 'svelte';
import { fileRead } from '$lib/api/system';
import { noteWindowFilePath, noteWindowStart, type NoteWindowStart } from '$lib/api/notewindow';
import { pictures } from '$lib/files/pictures.svelte';
import { files } from '$lib/files/store.svelte';
import { look, speak } from '$lib/fonts/page-start';
import { settings } from '$lib/state/settings.svelte';
import SnippetWindow from './SnippetWindow.svelte';
import { begunWith } from './unsent';

/** Mounts the window of a snippet in `target`, once its settings are read and its words loaded. */
export async function mountSnippetWindow(target: HTMLElement) {
  let start: NoteWindowStart = { settings: {}, unsent: null };
  try {
    start = await noteWindowStart();
  } catch (error) {
    console.warn('The window of a snippet could not be begun', error);
  }
  // The settings as the window reads them, in this page alone and never
  // written: spelling, which this window has no part in, is off.
  settings.value = {
    ...settings.value,
    ...(start.settings as Partial<typeof settings.value>),
    spelling: false,
  };
  const chosen = settings.value;
  await speak(chosen);
  look(chosen);
  // The window has no library: its figures show the files of the snippet, and
  // what would list the library's files has nothing to list.
  pictures.readFrom = async (hash) => fileRead(await noteWindowFilePath(hash));
  files.loaded = true;
  return mount(SnippetWindow, { target, props: await begunWith(start.unsent) });
}
