/**
 * The page of a window that marks a part of the screen (record 0164),
 * mounted by `main.ts` in a window the shell labels `cut-<n>` instead of the
 * application: nothing of the projects, the library or Snippets is loaded,
 * nor the settings, so that the picture is shown at once and one pixel to
 * one, whatever size the interface is set to.
 */

import { mount } from 'svelte';
import CutPage from './CutPage.svelte';

export function mountCutWindow(target: HTMLElement) {
  return mount(CutPage, { target });
}
