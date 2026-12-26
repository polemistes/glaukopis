/**
 * The type that a document made of a file is to have: the plain document until
 * another is chosen, whatever type new documents have. It is chosen as it is
 * on the pages of a document, each type seen as a page (`pages/choosing/`), of
 * the beginning of what was read, in a document that is made for that and kept
 * nowhere. That document has the type chosen from then on, and so tells which
 * levels and other parts there are to be.
 */

import { SvelteMap } from 'svelte/reactivity';
import type { Imported } from '$lib/api/imported';
import { chooseType } from '$lib/document/held-types.svelte';
import { PLAIN_TEMPLATE, templateName } from '$lib/document/documents.svelte';
import { levelsAt, type Levels } from '$lib/document/levels';
import { Choosing } from '$lib/pages';
import { makeImported, type DepthMade, type StyleChoice } from '$lib/project/model/import';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { styleChosen } from '$lib/styles/held-styles.svelte';
import { newId } from '$lib/util/id';
import { becomes, madeOf } from './levels';
import { mayBeNamelessAt } from './numbers';

/** So many paragraphs, images and tables of the file are on the pages that the types are seen on. */
const SHOWN = 150;

/** The beginning of what was read. */
export function beginningOf(imported: Imported): Imported {
  let left = SHOWN;
  const sections: Imported['sections'] = [];
  for (const section of imported.sections) {
    if (left <= 0) break;
    sections.push({ ...section, blocks: section.blocks.slice(0, left) });
    left -= Math.max(1, section.blocks.length);
  }
  return { ...imported, sections };
}

export class TypeOfFile {
  /** The type chosen, with the options of its choices and whether what has no caption is to get one. */
  id = $state(PLAIN_TEMPLATE);
  #options: Record<string, string> = {};
  #captions = false;
  /** The document that has the type chosen; nothing while none was. */
  #project = $state.raw<Project | null>(null);
  /** What the types are chosen in, while they are shown. */
  choosing = $state.raw<Choosing | null>(null);
  /** What the writer chose that the headings of a depth become, by the depth (`levels.ts`). */
  readonly said = new SvelteMap<number, string>();

  /** The levels and other parts of the type; nothing of one without levels. */
  readonly levels = $derived.by((): Levels | null => {
    const levels = this.#project && levelsAt(this.#project, PROJECT);
    return levels?.levels.length ? levels : null;
  });

  /** What the type is called. */
  get name(): string {
    return templateName(this.#project, this.id);
  }

  /** Whether an element of a level of the type may be without a name, since its number is shown then. */
  get mayBeNameless(): boolean {
    return !!this.#project && mayBeNamelessAt(this.#project, PROJECT);
  }

  /** What so many depths of headings become, as the elements are made of it. */
  depthsMade(depths: number): DepthMade[] {
    return this.levels ? madeOf(becomes(this.levels, depths, this.said)) : [];
  }

  /** Shows the types, each as a page of the beginning of what was read, with the type chosen taken. */
  async choose(imported: Imported, title: string, styles?: ReadonlyMap<number, StyleChoice>) {
    if (this.choosing) return;
    const project = new Project(null);
    project.begin(title);
    makeImported(project, PROJECT, beginningOf(imported), title, styles, true);
    await chooseType(project, PROJECT, this.id, this.#options);
    if (this.choosing) return void project.close();
    const choosing = new Choosing({
      project,
      at: PROJECT,
      key: `file-${newId()}`,
      onchosen: (id, options, captions) => {
        this.id = id;
        this.#options = options;
        this.#captions = captions;
        const before = this.#project;
        this.#project = project;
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
    if (choosing && choosing.project !== this.#project) void choosing.project.close();
  }

  /** Gives a document that was just made of the file its type, with the reference style that goes with it. */
  async give(project: Project) {
    await chooseType(project, PROJECT, this.id, this.#options, this.#captions);
    await styleChosen(project);
  }

  /** The window is gone. */
  stop() {
    this.chosen();
    void this.#project?.close();
  }
}
