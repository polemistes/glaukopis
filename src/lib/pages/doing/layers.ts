/**
 * All that lies on a page, in the one pile that it lies in, from front to back: each box of its map,
 * with what it is called by what it contains, and the first words of that, so that several of one
 * kind are told apart. *Layers* has all of the page, and the menu of a right click what of it lies at
 * a point, as a click finds it there (`waysAt` in `ways.ts`). Plain functions over the map of a page,
 * tested on their own.
 */

import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { lettersAt, shortened } from '../told/said';
import { boxName, elementName, nameOf, type About } from '../told';
import { isNumberBox } from '../boxes/contained';
import type { TakenOut } from '../boxes/on-pages';
import { thereOn, wayOf, type PageSize, type Way } from '../ways';

export interface Layer {
  /** The way to it, by which it is taken. */
  way: Way;
  name: string;
  /** Its first words; nothing where it has none. */
  words: string | null;
}

/** What a box is called where all are listed: notes and the number of the page are told from the others. */
function layerName(box: MapBox, project: Project): string {
  if (box.carries === 'notes') return t('pages-carries-notes');
  return isNumberBox(project, box) ? t('pages-carries-number') : boxName(box);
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
  for (const thing of box.things) {
    const words = wordsOfThing(about.project, thing);
    if (words) return words;
  }
  return null;
}

/** A box as it is listed. */
function layerOf(map: PageMap, box: MapBox, about: Pick<About, 'project' | 'called'>): Layer {
  const words = wordsOf(box, about);
  return {
    way: wayOf(map, box),
    name: layerName(box, about.project),
    words: words && shortened(words),
  };
}

/** All that lies on a page, what is in front first. Of boxes that each line has one of, the first of a name is there for all. */
export function layersOf(map: PageMap, about: Pick<About, 'project' | 'called'>): Layer[] {
  const all = map.boxes.map((box) => ({ box, layer: layerOf(map, box, about) }));
  const listed = all.filter(({ box, layer }) => !box.byLine || !layer.way.box!.nth);
  // A map has what is in front last.
  return listed.map(({ layer }) => layer).reverse();
}

/** A box that was taken out of a page, as it is listed there. */
export interface OutLayer extends Omit<Layer, 'way'> {
  of: TakenOut;
}
export const outOf = (
  out: readonly TakenOut[],
  about: Pick<About, 'project' | 'called'>,
): OutLayer[] =>
  out.map((of) => {
    const words = wordsOf(of.box, about);
    return { of, name: layerName(of.box, about.project), words: words && shortened(words) };
  });

/**
 * What lies at a point of a page, by the ways to it: in the box in front the cell, the table or the
 * image there, by which that is taken; then each box, from front to back; and last the page.
 */
export function layersAt(
  ways: readonly Way[],
  map: PageMap,
  size: PageSize,
  about: About,
): Layer[] {
  const inner = (way: Way): Layer[] => {
    const there = thereOn(way, map, size)[0];
    return [{ way, name: nameOf(way, about, there), words: null }];
  };
  const out: Layer[] = [];
  const { page, box, table, cell, thing } = ways[0] ?? {};
  // What a box holds by itself is what that is.
  const itself = !!box && map.boxes.find((one) => one.name === box.name)?.carries === 'figure';
  if (page && table && cell) out.push(...inner({ page, box, table, cell }));
  if (page && table && !itself) out.push(...inner({ page, box, table }));
  if (page && !itself && (thing?.kind === 'picture' || thing?.kind === 'formula'))
    out.push(...inner({ page, box, thing }));
  for (const { page, box } of ways) {
    const there = box ? thereOn({ page, box }, map, size)[0]?.box : undefined;
    if (there) out.push(layerOf(map, there, about));
    else if (!box) out.push(...inner({ page }));
  }
  return out;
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
