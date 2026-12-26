/**
 * All that lies on a page, in the one pile that it lies in, from front to back: each box of its map,
 * with what it is called, as when it is taken, and the first words of what it contains, so that several of one
 * kind are told apart. *Layers* has all of the page, and the menu of a right click what of it lies at
 * a point, as a click finds it there (`waysAt` in `ways.ts`). Plain functions over the map of a page,
 * tested on their own.
 */

import type { MapBox, MapThing, PageMap } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade } from '$lib/project/model/spots';
import { lettersAt, shortened } from '../told/said';
import { boxName, elementName, nameOf, type About } from '../told';
import type { TakenOut } from '../boxes/on-pages';
import { isOpen } from '../shapes/runs';
import { isOnLine } from '../under';
import { stepOf, thereOn, wayOf, type PageSize, type Way } from '../ways';

export interface Layer {
  /** The way to it, by which it is taken. */
  way: Way;
  name: string;
  /** Its first words; nothing where it has none. */
  words: string | null;
  /** The box itself, of a line that is of one. */
  box?: MapBox;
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

/** What a box is called and its first words, once where both are the same. */
function listed(
  box: MapBox,
  about: Pick<About, 'project' | 'called'>,
): Pick<Layer, 'name' | 'words'> {
  const name = boxName(box);
  const words = wordsOf(box, about);
  return { name, words: words && words !== name ? shortened(words) : null };
}

/** A box as it is listed. */
function layerOf(map: PageMap, box: MapBox, about: Pick<About, 'project' | 'called'>): Layer {
  return { way: wayOf(map, box), box, ...listed(box, about) };
}

/** All that lies on a page, what is in front first. Of boxes that each line has one of, the first of a name is there for all. */
export function layersOf(map: PageMap, about: Pick<About, 'project' | 'called'>): Layer[] {
  const all = map.boxes.map((box) => ({ box, layer: layerOf(map, box, about) }));
  const each = all.filter(({ box, layer }) => !box.byLine || !layer.way.box!.nth);
  // A map has what is in front last.
  return each.map(({ layer }) => layer).reverse();
}

/** A box that was taken out of a page, as it is listed there. */
export interface OutLayer extends Omit<Layer, 'way'> {
  of: TakenOut;
}
export const outOf = (
  out: readonly TakenOut[],
  about: Pick<About, 'project' | 'called'>,
): OutLayer[] => out.map((of) => ({ of, ...listed(of.box, about) }));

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

/** Whether a point of a page is on what a way leads to, or so near it where that is a line; of what is turned, as it stands turned. */
export function isOn(
  way: Way,
  map: PageMap,
  page: PageSize,
  x: number,
  y: number,
  near = 0,
): boolean {
  return thereOn(way, map, page).some(({ area, box }) => {
    let at = { x, y };
    for (const turn of area.turns ?? []) {
      const a = (-turn.by * Math.PI) / 180;
      const [dx, dy] = [at.x - turn.x, at.y - turn.y];
      at = {
        x: turn.x + dx * Math.cos(a) - dy * Math.sin(a),
        y: turn.y + dx * Math.sin(a) + dy * Math.cos(a),
      };
    }
    // A line is no more than where it is seen.
    if (box && stepOf(way) === 'box' && isOpen(box.shape)) return isOnLine(box, [at.x, at.y], near);
    return (
      at.x >= area.x &&
      at.x <= area.x + area.width &&
      at.y >= area.y &&
      at.y <= area.y + area.height
    );
  });
}
