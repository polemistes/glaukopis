/**
 * The links between the cards of a surface, drawn as the associations of a
 * map are (`project/diagram/lines.ts`), and the notebook as what holds them
 * for the menu of an association (`project/associations.ts`).
 */

import { t } from '$lib/i18n';
import type { LinkHolder } from '$lib/project/associations';
import { associationDrawn, type DrawnAssociation } from '$lib/project/diagram/lines';
import { associationCurve, edgePoint } from '$lib/project/diagram/layout';
import type { LinkRecord } from '$lib/project/model/types';
import type { SnippetTree } from '../tree/snippets.svelte';
import type { Point } from '../model/types';
import type { CardBox } from './geometry';

/**
 * The links of which both ends are on the surface, drawn between their
 * boxes: a card's, or a stack's column. An end that is not drawn itself, as
 * what lies in a folded stack, is drawn at what it lies in that is
 * (`drawnAs`); a link of which both ends are drawn as one is not drawn.
 */
export function linksDrawn(
  links: LinkRecord[],
  boxes: Map<string, CardBox>,
  drawnAs: (id: string) => string | null = () => null,
): DrawnAssociation[] {
  const out: DrawnAssociation[] = [];
  const boxOf = (id: string) => boxes.get(id) ?? boxes.get(drawnAs(id) ?? '');
  for (const link of links) {
    const a = boxOf(link.from);
    const b = boxOf(link.to);
    if (a && b && a !== b) out.push(associationDrawn(link, a, b));
  }
  return out;
}

/** A link being drawn from a card: to the card the pointer is over, or to the pointer. */
export function linkBeingDrawn(from: CardBox, pointer: Point, over: CardBox | null): string {
  if (over) return associationCurve(from, over).path;
  const start = edgePoint(from, pointer);
  return `M ${start.x} ${start.y} L ${pointer.x} ${pointer.y}`;
}

/** What a snippet or a stack is called where a link names its ends: its name, or how it begins. */
export function snippetCalled(notebook: SnippetTree, id: string): string {
  const snippet = notebook.snippets.get(id);
  if (snippet) return snippet.name || snippet.begins;
  const stack = notebook.stacks.get(id);
  return stack ? stack.name || t('notebook-stack') : '';
}

const holders = new WeakMap<SnippetTree, LinkHolder>();

/** The notebook as what holds the links between its snippets: one for each notebook. */
export function notebookLinkHolder(notebook: SnippetTree): LinkHolder {
  let holder = holders.get(notebook);
  if (!holder) {
    holder = {
      nameOf: (id) => snippetCalled(notebook, id),
      setArrow: (link, arrow) => notebook.setLinkArrow(link, arrow),
      setColour: (link, colour) => notebook.setLinkColour(link, colour),
      remove: (link) => notebook.removeLink(link),
      change(act) {
        notebook.checkpoint();
        act();
        notebook.checkpoint();
      },
    };
    holders.set(notebook, holder);
  }
  return holder;
}
