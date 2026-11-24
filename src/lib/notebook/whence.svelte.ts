/**
 * What is known of a snippet where it is made: the way it came, with what
 * else the caller knows of it (`docs/plans/snippets-and-stacks.md`, *What is
 * known of a snippet*).
 *
 * A stand-in, so that the page can be built beside the ways in: the agent
 * that builds the ways in writes this module whole (the device's name and
 * the writer's), and its version replaces this one at the merge.
 */

import type { About, Way } from './model/types';

/** What is known of a snippet made now in the way given, with what more the caller knows. */
export function aboutOf(way: Way, more: Omit<About, 'way'> = {}): About {
  return { way, ...more };
}
