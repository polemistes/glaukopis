/**
 * The type that a document is to have which is not made yet: one made of a file (`type-of-file.svelte.ts`). It is
 * chosen as it is on the pages of a document, each type seen as a page (`pages/choosing/`), of a document that is made
 * for that and kept nowhere. That document has the type chosen from then on, and so tells what there is to know of it.
 */

import { chooseType } from '$lib/document/held-types.svelte';
import { PLAIN_TEMPLATE, templateName } from '$lib/document/documents.svelte';
import { Choosing } from '$lib/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { styleChosen } from '$lib/styles/held-styles.svelte';
import { newId } from '$lib/util/id';

export class TypeToBe {
  /** The type chosen, with the options of its choices and whether what has no caption is to get one. */
  id = $state(PLAIN_TEMPLATE);
  #options: Record<string, string> = {};
  #captions = false;
  /** The document that has the type chosen; nothing while none was. */
  protected project = $state.raw<Project | null>(null);
  /** What the types are chosen in, while they are shown. */
  choosing = $state.raw<Choosing | null>(null);

  /** What the type is called. */
  get name(): string {
    return templateName(this.project, this.id);
  }

  /** Shows the types, each as a page of the document that `begin` writes, with the type chosen taken. */
  async choose(begin: (project: Project) => void) {
    if (this.choosing) return;
    const project = new Project(null);
    begin(project);
    await chooseType(project, PROJECT, this.id, this.#options);
    if (this.choosing) return void project.close();
    const choosing = new Choosing({
      project,
      at: PROJECT,
      key: `to-be-${newId()}`,
      onchosen: (id, options, captions) => {
        this.id = id;
        this.#options = options;
        this.#captions = captions;
        const before = this.project;
        this.project = project;
        void before?.close();
      },
    });
    const opened = choosing.open();
    this.choosing = choosing;
    await opened;
  }

  /** The types are no longer shown, whether or not one was chosen. */
  chosen() {
    const choosing = this.choosing;
    this.choosing = null;
    choosing?.stop();
    if (choosing && choosing.project !== this.project) void choosing.project.close();
  }

  /** Gives a document that was just made its type, with the reference style that goes with it. */
  async give(project: Project) {
    await chooseType(project, PROJECT, this.id, this.#options, this.#captions);
    await styleChosen(project);
  }

  /** The window is gone. */
  stop() {
    this.chosen();
    void this.project?.close();
  }
}
