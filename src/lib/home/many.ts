/**
 * Many small documents made at once, as collected things are: a name, a
 * paragraph or two, a few with elements under them or with a picture. It is
 * what the script that measures a writer's thousands of documents makes its
 * material with (`e2e/many-documents-make.mjs`): each is made
 * as the application makes a document of one read from a file (`make` of
 * `project-file.ts`), so that what lies on the disk afterwards is what the
 * application writes, with its readable copy and what the list shows of it.
 *
 * A hook of the scripts and nothing else: no window someone works in has it
 * (`shell/testing.ts`).
 */

import { Project } from '$lib/project/model/project.svelte';
import { paragraphWith } from '$lib/project/model/changing/things';
import { PROJECT } from '$lib/project/model/types';
import { elementsOfFiles } from '$lib/notebook/taking';
import { testHook } from '$lib/shell/testing';
import { projects } from '$lib/projects/projects.svelte';
import { authorOf, settings } from '$lib/state/settings.svelte';
import { make } from './project-file';

/** A small document to be made. */
export interface SmallDocument {
  name: string;
  /** The paragraphs of its own text. */
  paragraphs: string[];
  /** The elements under it, each a name and its words, a line to a paragraph. */
  parts?: { name: string; words: string }[];
  /** Files of this computer, each an element under it: a picture of an image, words of a text file. */
  files?: string[];
}

/** Makes one document in a folder, or in none, and gives its id. */
export async function makeSmall(document: SmallDocument, folder: string | null): Promise<string> {
  const project = new Project(null);
  try {
    project.load(null, []);
    project.begin(document.name, authorOf(settings.value));
    project.transact(() => {
      const body = project.fragment(PROJECT, 'body');
      if (body && document.paragraphs.length) {
        body.delete(0, body.length);
        for (const words of document.paragraphs) paragraphWith(body, words);
      }
      for (const part of document.parts ?? [])
        project.addWords(part.words, { under: PROJECT }, { name: part.name });
    });
    if (document.files?.length) await elementsOfFiles(project, document.files, PROJECT);
    const files = document.files?.length ?? 0;
    const none = () => Promise.resolve(null);
    const made = await make(project, document.name, '', async () => files, none);
    if (!made) throw new Error(`${document.name} was not made`);
    if (folder) await projects.moveToFolder(made.info.id, folder);
    return made.info.id;
  } finally {
    await project.close();
  }
}

/** Makes the documents, one after another, and gives their ids in that order. */
export async function makeMany(documents: SmallDocument[], folder: string | null) {
  const ids: string[] = [];
  for (const document of documents) ids.push(await makeSmall(document, folder));
  return ids;
}

testHook('__glaukopisMany', {
  make: makeMany,
  /** Makes a folder at the top of the list, and gives its id. */
  folder: (name: string) => projects.createFolder(name, null).then((folder) => folder.id),
});
