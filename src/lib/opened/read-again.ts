/**
 * What every window holds of an area, read again where another window wrote it, or the synchronization did
 * (`state/changes.svelte.ts`): the projects, the surfaces, the library, the files, the settings, the own words of
 * the interface, the types of one's own (with the reference styles), what is known of the spelling of words.
 */

import type { Area } from '$lib/api/changes';
import { library } from '$lib/references/library.svelte';
import { files } from '$lib/files/store.svelte';
import { readOwnWords } from '$lib/words/own';
import { projects } from '$lib/projects/projects.svelte';
import { surfaces } from '$lib/projects/surfaces.svelte';
import { settings } from '$lib/state/settings.svelte';
import { documents } from '$lib/document/documents.svelte';
import { viewing } from '$lib/sides/viewing.svelte';
import { spelling } from '$lib/spelling/spelling.svelte';

/** Reads again what every window holds of an area. */
export async function readAgain(area: Area) {
  switch (area) {
    case 'projects':
      // The list, its folders and favourites; and the trash, which is read where it is shown.
      projects.trashed++;
      return projects.load();
    case 'surfaces':
      // Which there are and what they are called; and those deleted, which are read where they are shown.
      return surfaces.loaded ? surfaces.reload() : undefined;
    case 'library':
      // Which reference a file belongs to is written with the references: the files say it while they
      // are in view, and are read again anyway as they come into view.
      return Promise.all([
        library.loaded ? library.reload() : undefined,
        viewing.folders.length ? files.reload() : undefined,
      ]);
    case 'files':
      return files.loaded ? files.reload() : undefined;
    case 'settings':
      return settings.reload();
    case 'words':
      // The own words of the interface, and those of spelling, which are told of alike.
      return Promise.all([readOwnWords(), spelling.readAgain()]);
    case 'types':
      // The types of the writer's own, saved, renamed or deleted in another window or on another computer.
      return documents.loaded ? documents.reload() : undefined;
    case 'languages':
      // A dictionary was imported or taken away, here or in another window.
      return spelling.readAgain();
  }
}
