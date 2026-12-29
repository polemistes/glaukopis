/**
 * The type that a document made of a file is to have (`type-to-be.svelte.ts`): the plain document until another is
 * chosen, whatever type new documents have. The types are seen on pages of the beginning of what was read, and the
 * document that shows them tells which levels and other parts there are to be.
 */

import { SvelteMap } from 'svelte/reactivity';
import type { Imported } from '$lib/api/imported';
import { takeImported } from '$lib/document/imported';
import { levelsAt, type Levels } from '$lib/document/levels';
import type { DepthMade, StyleChoice } from '$lib/project/model/import';
import { PROJECT } from '$lib/project/model/types';
import { becomes, madeOf } from './levels';
import { mayBeNamelessAt } from './numbers';
import { TypeToBe } from './type-to-be.svelte';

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

export class TypeOfFile extends TypeToBe {
  /** What the writer chose that the headings of a depth become, by the depth (`levels.ts`). */
  readonly said = new SvelteMap<number, string>();

  /** The levels and other parts of the type; nothing of one without levels. */
  readonly levels = $derived.by((): Levels | null => {
    const levels = this.project && levelsAt(this.project, PROJECT);
    return levels?.levels.length ? levels : null;
  });

  /** Whether an element of a level of the type may be without a name, since its number is shown then. */
  get mayBeNameless(): boolean {
    return !!this.project && mayBeNamelessAt(this.project, PROJECT);
  }

  /** What so many depths of headings become, as the elements are made of it. */
  depthsMade(depths: number): DepthMade[] {
    return this.levels ? madeOf(becomes(this.levels, depths, this.said)) : [];
  }

  /** Shows the types, each as a page of the beginning of what was read. */
  chooseFor(imported: Imported, title: string, styles?: ReadonlyMap<number, StyleChoice>) {
    return this.choose((project) => {
      project.begin(title);
      takeImported(project, PROJECT, beginningOf(imported), title, styles, true);
    });
  }
}
