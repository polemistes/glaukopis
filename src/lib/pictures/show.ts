/**
 * Goes to what a tool of pictures made: in a project open in a side, to the
 * element there.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { sideApis } from '$lib/project/side-api.svelte';

export function showMade(project: Project, id: string) {
  for (const api of sideApis.values())
    if (api.open.project === project) {
      api.goTo(id);
      return;
    }
}
