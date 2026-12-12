/** What the e2e scripts ask of the pages in view: where words stand, which a picture of a page does not tell. */

import type { PageMap, PageOf } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { shared, sharedAt } from '$lib/project/model/spots';

/** The middle of every word of a page whose letters begin so, in points, with the size of the page. */
export function wordsOn(project: Project, page: PageOf, map: PageMap, start: string) {
  const found: { x: number; y: number; page: { width: number; height: number } }[] = [];
  for (const thing of map.boxes.flatMap((box) => box.things)) {
    const { element, steps } = thing.place;
    if (!element || !thing.lines) continue;
    const parts = {
      title: project.fragment(element, 'title'),
      body: project.fragment(element, 'body'),
    };
    const text = sharedAt(parts, { steps });
    if (!text) continue;
    const letters = shared
      .within(text.node)
      .map((n) => (shared.name(n) === 'text' ? n.toString().replace(/<[^>]*>/g, '') : '￼'))
      .join('');
    for (const line of thing.lines)
      for (const [x, width, from, to] of line.words)
        if (letters.slice(from, to).startsWith(start))
          found.push({
            x: x + width / 2,
            y: line.y + line.height / 2,
            page: { width: page.width, height: page.height },
          });
  }
  return found;
}
