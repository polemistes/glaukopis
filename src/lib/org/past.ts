/**
 * An element's text as Org, then and now, for the history and the review
 * to show as a difference of two Org texts.
 */

import { inShape } from '$lib/project/model/earlier/shaping';
import { Project } from '$lib/project/model/project.svelte';
import { branchText } from './of-project';

/**
 * The Org form of an element's text as a state of the project holds it;
 * with `under`, and of every element under it. Nothing, of an element
 * that was not there then. A state that an earlier version wrote is read in the
 * shape of this one, so that nothing differs but what the writer changed.
 */
export async function branchTextOf(state: Uint8Array, at: string, under = true): Promise<string> {
  const project = new Project(null);
  try {
    const then = inShape('', state);
    project.load(then.state, then.updates);
    return branchText(project, at, under);
  } finally {
    await project.close();
  }
}
