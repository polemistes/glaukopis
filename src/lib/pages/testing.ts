/** What the e2e scripts ask of the pages in view: where words stand, which a picture of a page does not tell. */

import type { LookAsked, LookTold, PageMap, PageOf, TextPlace } from '$lib/api/pages';
import type { Block, Inline, Says } from '$lib/api/text';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, shared, sharedAt } from '$lib/project/model/spots';

/** The letters of a text of the writer's, with a sign for each thing that is no letter; none where there is no such text. */
export function lettersAt(project: Project, { element, steps }: TextPlace): string {
  if (!element) return '';
  const parts = {
    title: project.fragment(element, 'title'),
    body: project.fragment(element, 'body'),
  };
  const text = sharedAt(parts, { steps });
  if (!text) return '';
  return shared
    .within(text.node)
    .map((n) => (shared.name(n) === 'text' ? n.toString().replace(/<[^>]*>/g, '') : '￼'))
    .join('');
}

/** Words as an element for a box has them, with fields among them: `{page}`, `{name:chapter}`. */
export function written(words: string): Block[] {
  const content = words.split(/(\{[^{}]+\})/).flatMap((part): Inline[] => {
    const field = /^\{([^:{}]+)(?::([^{}]+))?\}$/.exec(part);
    if (field)
      return [{ kind: 'field', says: field[1] as Says, ...(field[2] ? { of: field[2] } : {}) }];
    return part ? [{ kind: 'text', text: part, marks: {} }] : [];
  });
  return [{ kind: 'paragraph', name: 'text', indent: 0, content }];
}

/**
 * The middle of every word of a page whose letters begin so, in points, with the size of the page.
 * What the program made is in no text of the writer's: the core is asked what it says.
 */
export async function wordsOn(
  project: Project,
  page: PageOf,
  map: PageMap,
  start: string,
  told: (asked: LookAsked) => Promise<LookTold | null>,
) {
  const found: { x: number; y: number; page: { width: number; height: number } }[] = [];
  for (const { place, kind, style, lines } of map.boxes.flatMap((box) => box.things)) {
    if (!lines) continue;
    const letters = isMade(place.steps) ? null : lettersAt(project, place);
    const says = async (at: number, to: number) =>
      letters?.slice(at, to) ?? (await told({ ...place, kind, style, at, to }))?.words ?? '';
    for (const line of lines)
      for (const [x, width, from, to] of line.words)
        if ((await says(from, to)).startsWith(start))
          found.push({
            x: x + width / 2,
            y: line.y + line.height / 2,
            page: { width: page.width, height: page.height },
          });
  }
  return found;
}
