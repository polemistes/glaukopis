/**
 * Goes to what a tool of pictures made: in Snippets, to it on its page; in a
 * project open in a side, to the element there.
 */

import { isUnlisted } from '$lib/project/elsewhere';
import type { Project } from '$lib/project/model/project.svelte';
import { sideApis } from '$lib/project/side-api.svelte';
import { showStack } from '$lib/notebook/pdf-pages.svelte';
import { theSnippets } from '$lib/notebook/tree/open.svelte';

export function showMade(project: Project, id: string) {
  if (isUnlisted(project)) {
    const tree = theSnippets.current;
    if (tree && tree.project === project) showStack(tree, id);
    return;
  }
  for (const api of sideApis.values())
    if (api.open.project === project) {
      api.goTo(id);
      return;
    }
}
