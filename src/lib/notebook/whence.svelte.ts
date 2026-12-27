/**
 * Where a snippet was collected, and by whom, as every way into Snippets
 * says it (`docs/plans/snippets-and-stacks.md`, *What is known of a
 * snippet*): the way it came, the name of this device, and the writer's name
 * as the settings have it. Never the email.
 *
 * The device's name is asked of the core once and kept for the run: its
 * name among the writer's devices where it has joined a home, else what the
 * system calls it. `aboutOf` is asked within a change and does not wait, so
 * the name is asked for as a window opens (`arriving.svelte.ts`), and what
 * makes documents waits for it first (`into-documents.ts`, `of-inbox.ts`).
 */

import { notebookDevice } from '$lib/api/notebook';
import { authorOf, settings } from '$lib/state/settings.svelte';
import type { About, Way } from './model/types';

/** The name of this device, once the core has said it; none before, or where it says none. */
let device: string | null = null;
/** The asking of it, while it is under way and after it has answered. */
let asking: Promise<void> | null = null;

/**
 * Asks the core for the name of this device, once in a run: asked again,
 * the same asking. Where it fails it is said in the log, and asked again
 * the next time.
 */
export function loadWhence(): Promise<void> {
  asking ??= (async () => {
    try {
      device = (await notebookDevice()).trim() || null;
    } catch (error) {
      console.warn('the name of this device could not be read', error);
      asking = null;
    }
  })();
  return asking;
}

/** The writer's name as the settings have it, first and last; none where neither is given. */
function writer(): string | null {
  return authorOf(settings.value)?.name ?? null;
}

/**
 * What is known of a snippet collected now, the way it came given: the
 * device it was collected on, where its name is known, and the writer's
 * name, where the settings have one; then what else the way knows of it.
 */
export function aboutOf(way: Way, more: Omit<About, 'way'> = {}): About {
  const about: About = { way };
  if (device) about.device = device;
  const name = writer();
  if (name) about.writer = name;
  return { ...about, ...more };
}

/** For the tests: forgets the name of the device, so that it is asked again. */
export function forgetWhence() {
  device = null;
  asking = null;
}
