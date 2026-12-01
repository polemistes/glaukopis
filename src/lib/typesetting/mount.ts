/**
 * The page of the window of the typesetting pane (record 0172), mounted by
 * `main.ts` where this window was made so (`madeWith`): the settings read,
 * the language and the look of them, the window put where it was last; then
 * the pane, with what it is to show.
 */

import { mount } from 'svelte';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { inTauri } from '$lib/api/backend';
import { look, speak } from '$lib/shell/page-start';
import { panes } from '$lib/project/panes.svelte';
import { settings } from '$lib/state/settings.svelte';
import { placeWindow } from '$lib/state/window-place';
import { madeWith } from './between';
import TypesettingWindow from './TypesettingWindow.svelte';

export async function mountTypesettingWindow(target: HTMLElement) {
  const made = madeWith()!;
  try {
    await settings.load();
  } catch (error) {
    console.warn('The settings could not be read', error);
  }
  const chosen = settings.value;
  await speak(chosen);
  look(chosen);
  // The pages as large as the window it came from shows them.
  const zoom = chosen.arrangement?.zoom;
  panes.zoom = typeof zoom === 'number' && zoom > 0 ? zoom : null;
  if (inTauri) await placeWindow(getCurrentWindow(), chosen.typesettingWindow);
  return mount(TypesettingWindow, { target, props: { made } });
}
