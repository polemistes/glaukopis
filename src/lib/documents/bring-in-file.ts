import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { bringIn } from './bringing.svelte';
import { goThroughWhenOpen } from '$lib/sides/found.svelte';
import { router } from '$lib/state/router.svelte';

/**
 * Brings a document that is a file of the library in as elements: under
 * the element `under` of a project that is open, or as a project of its
 * own, which is then opened.
 */
export async function bringInFile(
  file: { path: string; name: string },
  project: Project | null = null,
  under: string = PROJECT,
): Promise<void> {
  const brought = await bringIn(file.path, project, under, { stored: true, name: file.name });
  if (!brought?.project) return;
  // The citations that were found in it are gone through when the project is open.
  if (brought.goThrough) goThroughWhenOpen(brought.project.id, brought.top);
  router.go({ view: 'project', project: brought.project.id, at: brought.top, mode: 'text' });
}
