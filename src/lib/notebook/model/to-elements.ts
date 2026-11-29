/**
 * Snippets made elements (stage 5 of `docs/plans/a-general-writing-program.md`,
 * record 0144): the notebook, as its rules of reading have it, written as a
 * tree of a project's document. Its top is Snippets; each box an element
 * directly under it, each stack an element with elements under it, each
 * snippet one with none, every one the element of its own id, so that two
 * devices make the same. A text snippet's text is the element's; an image
 * snippet's text is one figure, its picture.
 *
 * What lies in a box is in the order the notebook reads it: what lies on
 * its surface from the top down and from the left, then the strip, the
 * newest first; where each lies is the box's surface (record 0143). What lies
 * in a stack: its snippets, then its stacks. A snippet's name, when it was
 * collected, its sources and what is known of it, its tags, whether it has
 * been looked at, its first reading and the size of its card go with it;
 * the links between snippets and stacks keep their ids; the sources, the
 * files Snippets holds (with what was read in each), the settings of
 * Snippets, its starting texts and the files waiting for Files are carried
 * as they are, and the box that receives is a setting (`receiving`). What became of a snippet (`went`) is left, as
 * the plan says (proposal 9), and so is whether a stack's head was folded.
 *
 * Pure: it reads the notebook and writes the project given, and asks
 * nothing of anything else. The notebook must be of the shape of snippets
 * (`reshape.ts`) before it is made elements.
 */

import { generateNKeysBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { writeBody } from '$lib/project/model/blocks';
import { makeNode } from '$lib/project/model/changing/elements';
import { TIDY } from '$lib/project/model/origins';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { readingOrder } from '../page.svelte';
import { FIRST_BOX } from './boxes';
import type { Notebook } from './notebook.svelte';
import type { SnippetRecord, StackRecord } from './types';

/** The maps of the notebook's document carried into the tree as they are. */
const CARRIED = ['files', 'settings', 'starts', 'toFiles'] as const;

/** What a box holds directly, in the order it is read: the surface, then the strip, the newest first. */
function boxOrder(nb: Notebook, box: string): string[] {
  const loose: { id: string; at: { x: number; y: number } | null; made: string }[] = [];
  for (const s of nb.list) if (s.box === box && s.in === null) loose.push(s);
  for (const s of nb.stacks.values()) if (s.box === box && s.in === null) loose.push(s);
  const placed = readingOrder(loose.filter((l) => l.at));
  const strip = loose
    .filter((l) => !l.at)
    .sort((a, b) => b.made.localeCompare(a.made))
    .map((l) => l.id);
  return [...placed.filter((id) => loose.some((l) => l.id === id && l.at)), ...strip];
}

/** The plain value of what a map holds, as it is written again elsewhere. */
function plainOf(value: unknown): unknown {
  return value instanceof Y.AbstractType ? value.toJSON() : structuredClone(value);
}

/** Writes the notebook as a tree into the project given, whose top is named `name`. */
export function intoElements(nb: Notebook, p: Project, name: string) {
  p.begin(name);
  const snippets = new Map(nb.list.map((s) => [s.id, s]));
  p.doc.transact(() => {
    for (const [id, value] of nb.ySources) p.ySources.set(id, plainOf(value));
    for (const map of CARRIED) {
      const from = nb.doc.getMap(map);
      const to = p.doc.getMap(map);
      for (const [key, value] of from) to.set(key, plainOf(value));
    }
    if (nb.receiving !== FIRST_BOX) p.doc.getMap('settings').set('receiving', nb.receiving);

    const writeSnippet = (s: SnippetRecord, parent: string, order: string) => {
      const n = makeNode(p, s.id, { parent, order, title: s.name });
      if (s.made) n.set('made', s.made);
      if (s.tags.length) n.set('tags', [...s.tags]);
      if (!s.seen) n.set('seen', false);
      if (s.first !== null) n.set('first', s.first);
      if (s.width || s.height)
        n.set('card', {
          ...(s.width ? { width: s.width } : {}),
          ...(s.height ? { height: s.height } : {}),
        });
      const own = s.sources.filter((id): id is string => !!id);
      if (own.length) n.set('sources', [...new Set(own)]);
      if (Object.keys(s.about).length) n.set('about', structuredClone(s.about));
      const body = n.get('body') as Y.XmlFragment;
      if (s.kind === 'image' && s.image) {
        writeBody(body, [
          {
            kind: 'figure',
            id: s.id,
            file: s.image.hash,
            extension: s.image.extension,
            name: s.image.name,
            caption: [],
            alt: s.image.alt ?? '',
            width: 100,
            numbered: null,
          },
        ]);
      } else {
        const from = nb.ySnippets.get(s.id)?.get('body');
        if (from instanceof Y.XmlFragment && from.length)
          body.insert(
            0,
            from.toArray().map((part) => part.clone() as Y.XmlElement | Y.XmlText),
          );
      }
    };

    const writeStack = (stack: StackRecord, parent: string, order: string) => {
      const n = makeNode(p, stack.id, { parent, order, title: stack.name });
      if (stack.made) n.set('made', stack.made);
      if (stack.width) n.set('card', { width: stack.width });
      writeUnder(stack.id, [...stack.snippets, ...stack.stacks]);
    };

    /** Writes what is under an element, in its order. */
    function writeUnder(parent: string, ids: string[]) {
      const present = ids.filter((id) => snippets.has(id) || nb.stacks.has(id));
      const keys = present.length ? generateNKeysBetween(null, null, present.length) : [];
      present.forEach((id, i) => {
        const s = snippets.get(id);
        if (s) writeSnippet(s, parent, keys[i]);
        else writeStack(nb.stacks.get(id)!, parent, keys[i]);
      });
    }

    // The boxes, the first first, the rest by their order.
    const boxes = [...nb.boxes.values()].sort(
      (a, b) =>
        (a.id === FIRST_BOX ? -1 : b.id === FIRST_BOX ? 1 : 0) ||
        a.order.localeCompare(b.order) ||
        a.id.localeCompare(b.id),
    );
    const boxKeys = boxes.length ? generateNKeysBetween(null, null, boxes.length) : [];
    boxes.forEach((box, i) => {
      const n = makeNode(p, box.id, { parent: PROJECT, order: boxKeys[i], title: box.name });
      writeUnder(box.id, boxOrder(nb, box.id));
      // Where what lies loose in the box lies on its surface.
      const surface: Record<string, { x: number; y: number }> = {};
      for (const s of nb.list)
        if (s.box === box.id && s.in === null && s.at) surface[s.id] = { ...s.at };
      for (const s of nb.stacks.values())
        if (s.box === box.id && s.in === null && s.at) surface[s.id] = { ...s.at };
      if (Object.keys(surface).length) n.set('surface', surface);
    });

    // The links between what was made, by their ids.
    for (const [id, link] of nb.yLinks) {
      const from = link.get('from');
      const to = link.get('to');
      if (
        typeof from !== 'string' ||
        typeof to !== 'string' ||
        !p.yNodes.has(from) ||
        !p.yNodes.has(to)
      )
        continue;
      const l = new Y.Map<unknown>();
      for (const [key, value] of link) l.set(key, plainOf(value));
      p.yLinks.set(id, l);
    }
  }, TIDY);
}
