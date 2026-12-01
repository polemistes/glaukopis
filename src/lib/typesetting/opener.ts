/**
 * How the window of the typesetting pane opens a project (record 0172): as
 * every window does, so that what another window writes into it comes to it
 * and what Look changes goes to them, but without what is the window's it
 * was taken out of. It is not counted among the projects last opened, and
 * what is kept of how the project is looked at (where it was left, what
 * stood beside it, the cameras) is not written: that is the other window's.
 */

import { opener, type Opener } from '$lib/project/open-projects.svelte';
import { openProject } from '$lib/state/projects.svelte';

export const typesettingOpener: Opener = {
  ...opener,
  open: (id) => openProject(id),
  saveView: async () => {},
};
