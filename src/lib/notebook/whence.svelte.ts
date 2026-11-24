/**
 * What is known of a snippet when it is collected (stage 3 of
 * `docs/plans/snippets-and-stacks.md`, *What is known of a snippet*).
 *
 * This file is a stand-in, put here by the phone's builder so that the
 * phone's page has `aboutOf` to import: the agent that builds the ways in on
 * a computer writes the real one at this same path (it adds the device and
 * the writer's name), and its file replaces this one when the two are merged.
 * What the phone calls is the signature only.
 */

import type { About, Way } from './model/types';

/** What is known of a snippet that came the way given, with what else the caller knows. */
export function aboutOf(way: Way, more: Omit<About, 'way'> = {}): About {
  return { way, ...more };
}
