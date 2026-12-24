/**
 * All that lies on a page, in the one pile that it lies in, from front to back: each box of its map,
 * with what it is called by what it contains, and the first words of that, so that several of one
 * kind are told apart. Plain functions over the map of a page, tested on their own.
 */

import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { lettersAt, shortened } from '../told/said';
import { boxName, elementName, type About } from '../told';
import { isNumberBox, thereOn, type PageSize, type Way } from '../ways';

export interface Layer {
  /** The way to it, by which it is taken. */
  way: Way;
  name: string;
  /** Its first words; nothing where it has none. */
  words: string | null;
}

/** What a thing that lies on a page is called: an image and a table that have a box by themselves are what they are. */
function layerName(box: MapBox): string {
  if (box.carries === 'image') return t('pages-thing-picture');
  if (box.carries === 'notes') return t('pages-carries-notes');
  if (isNumberBox(box)) return t('pages-carries-number');
  if (box.carries !== 'figure') return boxName(box);
  const kind = box.things[0]?.kind;
  if (kind === 'table') return t('pages-thing-table');
  return t(kind === 'formula' ? 'pages-thing-formula' : 'pages-thing-picture');
}

/** The first words of a text as they stand on the page: of the line that it begins with there. */
function wordsOfThing(project: Project, { place, lines }: MapThing): string {
  const from = lines?.[0]?.words[0]?.[2];
  if (!place.element || from === undefined || isMade(place.steps)) return '';
  // As many letters as are shown and some, and not all of a long paragraph.
  const to = { steps: place.steps, at: from + 80 };
  return lettersAt(project, place.element, { steps: place.steps, at: from }, to)?.trim() ?? '';
}

function wordsOf(box: MapBox, about: Pick<About, 'project' | 'called'>): string | null {
  if (box.carries === 'element' && box.said) return elementName(about, box.said);
  if (box.carries === 'words') return isNumberBox(box) ? null : (box.said ?? null);
  for (const thing of box.things) {
    const words = wordsOfThing(about.project, thing);
    if (words) return words;
  }
  return null;
}

/** All that lies on a page, what is in front first. Of boxes that each line has one of, the first of a name is there for all. */
export function layersOf(map: PageMap, about: Pick<About, 'project' | 'called'>): Layer[] {
  const seen = new Map<string, number>();
  const all = map.boxes.flatMap((box): Layer[] => {
    const nth = seen.get(box.name) ?? 0;
    seen.set(box.name, nth + 1);
    if (box.byLine && nth) return [];
    const words = wordsOf(box, about);
    return [
      {
        way: { page: map.number, box: { name: box.name, nth } },
        name: layerName(box),
        words: words && shortened(words),
      },
    ];
  });
  // A map has what is in front last.
  return all.reverse();
}

/** Whether a point of a page is on what a way leads to; of what is turned, as it stands turned. */
export function isOn(way: Way, map: PageMap, page: PageSize, x: number, y: number): boolean {
  return thereOn(way, map, page).some(({ area }) => {
    let at = { x, y };
    for (const turn of area.turns ?? []) {
      const a = (-turn.by * Math.PI) / 180;
      const [dx, dy] = [at.x - turn.x, at.y - turn.y];
      at = {
        x: turn.x + dx * Math.cos(a) - dy * Math.sin(a),
        y: turn.y + dx * Math.sin(a) + dy * Math.cos(a),
      };
    }
    return (
      at.x >= area.x &&
      at.x <= area.x + area.width &&
      at.y >= area.y &&
      at.y <= area.y + area.height
    );
  });
}

/** Of all that lies on a page, what lies at a point of it. */
export const layersAt = (
  layers: readonly Layer[],
  map: PageMap,
  page: PageSize,
  x: number,
  y: number,
): Layer[] => layers.filter(({ way }) => isOn(way, map, page, x, y));
