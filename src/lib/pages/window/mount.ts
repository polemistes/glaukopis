/**
 * The page of the window of the pages, mounted by `main.ts` where this
 * window was made so (`madeWith`): the settings read, the language and the
 * look of them, the window put where it was last; then the pages.
 */

import { mount } from 'svelte';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { inTauri } from '$lib/api/backend';
import { look, speak } from '$lib/fonts/page-start';
import { settings } from '$lib/state/settings.svelte';
import { placeWindow } from '$lib/state/window-place';
import { madeWith } from '$lib/shell/windows/pages';
import PagesWindow from './PagesWindow.svelte';

/** Mounts the window of the pages in `target`, once its settings are read and its words loaded. */
export async function mountPagesWindow(target: HTMLElement) {
  await settings.load();
  await speak(settings.value);
  look(settings.value);
  if (inTauri) await placeWindow(getCurrentWindow(), settings.value.pagesWindow);
  return mount(PagesWindow, { target, props: { made: madeWith()! } });
}
