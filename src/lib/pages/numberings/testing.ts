/**
 * The numbers along a text put into the maps of a page engine for tests (`writing/testing.ts`), as the real one is to tell them: those
 * that the window counts as it counts them, each at the line where it begins, and the lines of the page counted here. A number
 * stands in the left margin, or, of one that stands among the words, small and before them.
 */

import type { MapNumber, MapThing, PageMap } from '$lib/api/pages';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import { numbersOfTexts } from '$lib/numberings/counted.svelte';
import { placesIn } from '$lib/project/model/in-lines';
import { everyOf, holdsAt, numberAfter, positionOf } from '$lib/project/model/numberings';
import { keyOf } from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import { kindsAt } from '$lib/project/model/document-kinds';

/** So far from its line, in points, a number in the margin ends, and so wide is a figure of it. */
const [AWAY, FIGURE] = [10, 4];

const linesOf = (thing: MapThing) =>
  (thing.lines ?? []).map((line, n) => ({
    ...{ line, n },
    from: line.words[0]?.[2] ?? 0,
    to: line.words.at(-1)?.[3] ?? 0,
  }));

function put(
  thing: MapThing,
  n: number,
  one: Omit<MapNumber, 'line' | 'x' | 'y' | 'width' | 'height'>,
) {
  const line = thing.lines![n];
  const width = Math.max(1, (one.printed ?? one.label ?? '').length) * FIGURE;
  const among = line.words.find(([, , , to]) => to > one.at) ?? line.words[0];
  const x =
    one.position === 'text' && one.printed !== null ? among[0] - width : line.x - AWAY - width;
  (thing.numbers ??= []).push({ ...one, line: n, x, y: line.y + 2, width, height: 8 });
}

/** What of a text stands on some pages. */
const things = (maps: readonly PageMap[], element: string) =>
  maps.flatMap((map) =>
    map.boxes.flatMap((box) => box.things.filter(({ place }) => place.element === element)),
  );

export function numbered(maps: readonly PageMap[], project: Project, at: string) {
  const { numberings, texts } = numbersOfTexts(project, at);
  for (const [element, { numbers }] of texts) {
    const here = things(maps, element);
    for (const { n, spot, label, printed, position, set, joined } of numbers) {
      const reached = numberings[n];
      const own = here.filter(({ place }) => sameWay(place.steps, spot.steps));
      const lines = own.flatMap((thing) => linesOf(thing).map((line) => ({ thing, ...line })));
      const on = lines.find(({ to }) => to >= spot.at) ?? lines.at(-1);
      if (!on) continue;
      put(on.thing, on.n, {
        ...{ numbering: reached.of.id, key: keyOf(reached), at: spot.at, label, printed, position },
        ...(set ? { set } : {}),
        ...(joined ? { joined } : {}),
      });
    }
  }
  for (const reached of numberings)
    if (reached.of.numbers === 'page-lines')
      pageLines(maps, project, reached.of, keyOf(reached), [...texts.keys()]);
}

/** Counts the lines of the pages, as far as the tests need it: what is typed, and which are counted. */
function pageLines(
  maps: readonly PageMap[],
  project: Project,
  of: Numbering,
  key: string,
  elements: readonly string[],
) {
  let next = '1';
  for (const element of elements)
    for (const thing of things(maps, element)) {
      const { steps } = thing.place;
      const blocks = project.blocksOf(element);
      // A test has its numberings on from the top, or started where it says so in the text of the element itself.
      if (!holdsAt(of, blocks, { steps, at: 0 }, kindsAt(project, element), !of.chosen)) continue;
      for (const { n, from, to } of linesOf(thing)) {
        const place = placesIn(blocks).findLast(
          (one) =>
            one.place.numbering === of.id &&
            sameWay(one.steps, steps) &&
            one.at >= from - 1 &&
            one.at <= to,
        );
        const said: NumberSaid = place?.place.said ?? {};
        const isCounted = said.counted ?? true;
        const label = isCounted ? (said.number ?? next) : null;
        const isShown = (one: string) => Number(one) % everyOf(of) === 0;
        const shown = !!label && (said.number !== undefined || isShown(label));
        put(thing, n, {
          ...{ numbering: of.id, key, at: place?.at ?? from, label },
          printed: label !== null && (said.shown ?? shown) ? label : null,
          position: said.position ?? positionOf(of),
          ...(place ? { set: true as const } : {}),
          usually: { counted: true, shown, begins: false },
        });
        if (label !== null) next = numberAfter(label, of) ?? next;
      }
    }
}
