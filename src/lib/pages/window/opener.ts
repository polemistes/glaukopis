/**
 * How the window of the pages opens a project: as every window does, so that
 * what another window writes into it comes to its pages, and what is adjusted
 * on them goes to the others; but not as something the writer opened. It is
 * not counted among the projects last opened, and what is kept of how it is
 * looked at is not written: that is the window's the pages belong to.
 */

import { opener, type Opener } from '$lib/opened/open-projects.svelte';
import { openProject } from '$lib/projects/projects.svelte';

export const pagesOpener: Opener = {
  ...opener,
  open: (id) => openProject(id),
  saveView: async () => {},
};
