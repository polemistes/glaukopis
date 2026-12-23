/**
 * A surface of cards as its document holds it (`cards.ts`, `inside.ts`):
 * the tree under the top, the top's map of places (`surface`), the size of
 * each card collapsed (`card`) and expanded, with whether it is expanded
 * (`expanded`), all kept with the elements; and what each element has to
 * show on its card.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { OwnSize } from './layout';
import { pictureFileOf, shapeOf } from './shapes.svelte';
import { sizedCard, type CardsSource } from './cards';
import type { Says } from './inside';

/** What an element of a document has to show on its card. */
export function saysOf(project: Project, id: string): Says {
  const node = project.node(id);
  if (!node) return { named: false, words: 0, picture: null };
  const picture = pictureFileOf(project, id);
  return {
    named: !!node.title,
    // A text without words is a text still: a table, a formula, a picture among other things.
    words: node.empty ? 0 : Math.max(1, node.words),
    picture: picture ? { ratio: shapeOf(project, id)?.ratio ?? null } : null,
  };
}

/** A size being given to a card by its edges, which the layout reads before it is kept. */
export interface Sizing extends OwnSize {
  id: string;
  /** Whether it is the size of the card expanded. */
  expanded: boolean;
}

/**
 * The size of the card of an element as it lies on the ground of a surface,
 * collapsed or expanded as is kept with it, as a document holds it and with
 * nothing measured: for what lays things out where no surface is shown.
 */
export function sizeIn(project: Project, id: string): { width: number; height: number } {
  const { width, height } = sizedCard(
    cardsSource(project, () => undefined),
    id,
  );
  return { width, height };
}

/**
 * What the layout reads of the document of a surface; `measured` gives the
 * heights of what was drawn, `sizing` the size a card is being given now.
 */
export function cardsSource(
  project: Project,
  measured: (key: string) => number | undefined,
  sizing: Sizing | null = null,
): CardsSource {
  const tree = project.tree();
  return {
    top: PROJECT,
    under: (id) => tree.children.get(id) ?? [],
    places: project.node(PROJECT)?.surface ?? {},
    sizeOf: (id) =>
      sizing && sizing.id === id && !sizing.expanded ? sizing : project.node(id)?.card,
    expandedSizeOf: (id) =>
      sizing && sizing.id === id && sizing.expanded ? sizing : project.node(id)?.expanded,
    expanded: (id) => !!project.node(id)?.expanded.on,
    says: (id) => saysOf(project, id),
    measured,
    pictureWide: (id) => shapeOf(project, id)?.wide,
  };
}
