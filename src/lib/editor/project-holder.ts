/**
 * A project as the holder of the texts of its elements: what an editor
 * asks of whatever holds its text (`editor/holder.ts`), answered by the
 * project, its documents and their layouts. One holder for each project,
 * the same whenever it is asked for, so that an editor is not made anew.
 */

import type { TextHolder } from './holder';
import { captionBegins } from '$lib/document/captions';
import { kindBegins, kindKeysAt } from '$lib/document/kinds-said';
import { kindKeysOf } from './base/kinds';
import { showPictures } from '$lib/figures/images.svelte';
import { topOf } from '$lib/figures/numbering.svelte';
import { pictures } from '$lib/files/pictures.svelte';
import { numbersOfTexts } from '$lib/numberings/counted.svelte';
import { numberingItem } from '$lib/numberings/menu';
import { numbersPressed } from '$lib/numberings/pressing';
import { citationWrittenIn } from '$lib/references/copying';
import { documents } from '$lib/document/documents.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { thingsMoved } from './things-moved';

const holders = new WeakMap<Project, TextHolder>();

/** The project as what holds the texts of its elements. */
export function holderOf(project: Project): TextHolder {
  let holder = holders.get(project);
  if (!holder) {
    holder = made(project);
    holders.set(project, holder);
  }
  return holder;
}

function made(project: Project): TextHolder {
  const has = (element: string | null | undefined) => !!element && !!project.node(element);
  return {
    undo: () => project.undo(),
    redo: () => project.redo(),
    get undoManager() {
      return project.undoManager;
    },
    get awareness() {
      return project.awareness;
    },
    get passageKinds() {
      return project.passageKinds;
    },
    get refs() {
      return project.refs;
    },
    get ignored() {
      return project.ignored;
    },
    ignoreWord: (word) => project.ignoreWord(word),
    ownerOf: (fragment) => project.ownerOf(fragment),
    has,
    languageOf: (element) =>
      element && has(element) ? (project.documentOf(element).settings.language ?? null) : null,
    shownOf: (element) => documents.shownAt(project, element),
    captionBegins: (element, of) => captionBegins(project, element, of),
    kindBegins: (element, kind) => kindBegins(project, element, kind),
    kindKeysOf: (element) =>
      kindKeysOf(
        element && has(element) ? kindKeysAt(project, element) : null,
        project.passageKinds,
      ),
    topOf: (element) => topOf(project, element),
    isElsewhere: (element, id) => {
      for (const { id: other, set, targets } of project.nodes.values())
        if (other !== element && [...set, ...targets].some((one) => one.id === id)) return true;
      return false;
    },
    numbersAlong: (element, at) => numbersOfTexts(project, at).texts.get(element),
    numbersPressed: (root, shown) => numbersPressed(root, () => ({ project, ...shown() })),
    numberingItem: (element, at, paragraphs, alone) =>
      numberingItem({
        project,
        at,
        element,
        paragraphs: paragraphs.map(({ steps }) => steps),
        alone,
      }),
    threadsOf: (element) => project.threadsOf(element),
    citationWritten: (element, said) => citationWrittenIn(project, element, said),
    // An image of a text of a project is one of the library's images.
    pictureFromFile: (path) => pictures.addFile(path),
    pictureFromBlob: (blob, name) => pictures.addBlob(blob, name),
    showPictures: () => showPictures('library'),
    // What was said on the pages of a table, an image or a formula goes with it where it is moved.
    plugins: () => [thingsMoved(project)],
  };
}
