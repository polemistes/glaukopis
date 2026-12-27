/**
 * A picture that is added on a page: it is put into the document's text where
 * it was drawn, and then placed. It becomes a figure of the element whose text
 * stands nearest to where it was drawn, after the paragraph there, and a box
 * is drawn that names that figure, kept with it (`drawBox` with `home`): so it
 * goes with its text, and where the box is taken away the picture stands in
 * the text.
 *
 * After the paragraph, so that the picture is where the text comes to it on
 * the page where it was drawn: where that paragraph goes on to the next
 * page, the picture is put before it instead, since after it would be on
 * the next. A caption stays with what it is of: near one, or near what has
 * one, the picture is beside all that belongs together.
 */

import * as Y from 'yjs';
import type { MapThing, PageMap, Step, TextPlace } from '$lib/api/pages';
import { widthFor } from '$lib/project/model/picture-width';
import { captionFor } from '$lib/document/captions';
import { blockElements, sayFormOf } from '$lib/project/model/blocks';
import { captioned } from '$lib/project/model/captions';
import type { Project } from '$lib/project/model/project.svelte';
import { isMade, sameWay, shared, texts } from '$lib/project/model/spots';
import type { Block, FigureBlock } from '$lib/api/text';
import { newId } from '$lib/util/id';
import type { Rect } from '../drawn-boxes';

/** A picture of the library, as a figure names it. */
export interface PictureOf {
  hash: string;
  name: string;
  extension: string;
  width?: number | null;
  height?: number | null;
  alt?: string;
}

/** Where a picture goes into the text: into that of an element, before the block of it that is so many from its start. */
export interface Into {
  element: string;
  index: number;
  /** Where it stands then, as the pages tell a place: the element, and the block. */
  steps: Step[];
}

/** Whether a thing on a page is a text that the writer wrote, which a picture can be put into. */
const isWriters = (thing: MapThing): thing is MapThing & { place: { element: string } } =>
  thing.kind === 'text' &&
  !!thing.place.element &&
  !isMade(thing.place.steps) &&
  !!thing.lines?.some((line) => line.words.length);

/** How far a point is from a part of a page; nought within it. */
const away = (x: number, y: number, at: Rect) =>
  Math.hypot(
    Math.max(0, at.x - x, x - (at.x + at.width)),
    Math.max(0, at.y - y, y - (at.y + at.height)),
  );

/**
 * Of the texts that the writer wrote on a page, the one nearest to the middle of what was drawn; nothing where there is
 * none. Not one that is the same on every page, as its number, which would have the picture on all of them.
 */
export function nearestText(map: PageMap, rect: Rect): MapThing | null {
  const [x, y] = [rect.x + rect.width / 2, rect.y + rect.height / 2];
  let found: MapThing | null = null;
  let least = Infinity;
  for (const box of map.boxes)
    for (const thing of box.same ? [] : box.things) {
      if (!isWriters(thing)) continue;
      const far = away(x, y, thing);
      if (far < least) [found, least] = [thing, far];
    }
  return found;
}

const samePlace = (a: TextPlace, b: TextPlace) =>
  a.element === b.element && sameWay(a.steps, b.steps);

/** The block of the text of an element that a way begins in, as it stands in the shared document; nothing where it is not there. */
function blockOf(body: Y.XmlFragment, first: Step): Y.XmlElement | null {
  for (const one of texts(shared, body)) {
    if (JSON.stringify(one.steps[0]) !== JSON.stringify(first)) continue;
    // What stands in a row or beside another is in a block of the text itself.
    let node = one.node as Y.XmlElement | Y.XmlFragment | Y.XmlText;
    while (node.parent && node.parent !== body) node = node.parent as Y.XmlElement;
    return node.parent === body ? (node as Y.XmlElement) : null;
  }
  return null;
}

/**
 * Where a picture drawn on a page goes into the text: after the paragraph
 * nearest to it, or before that where it goes on in `next`, the map of the
 * page after, or stands over something as the caption of that; after the name
 * of an element, at the start of its text.
 * Nothing where the page has no text of the writer's.
 */
export function placeFor(
  project: Project,
  map: PageMap,
  next: PageMap | null,
  rect: Rect,
): Into | null {
  const thing = nearestText(map, rect);
  const element = thing?.place.element;
  const body = element ? project.fragment(element, 'body') : null;
  if (!thing || !element || !body) return null;
  const [first] = thing.place.steps;
  if (first === 'name') return { element, index: 0, steps: [{ block: 0 }] };
  if (typeof first !== 'object' || !('block' in first)) return null;
  const node = blockOf(body, first);
  if (!node) return null;
  const goesOn = !!next?.boxes.some((box) =>
    box.things.some((other) => samePlace(other.place, thing.place)),
  );
  const nearest = body.toArray().indexOf(node);
  const { from, to, at } = project.belongsWith(element, nearest);
  const index = goesOn || nearest < at ? from : to;
  return { element, index, steps: [{ block: first.block + index - nearest }] };
}

/** A picture of the library as it stands in a text. */
export const figureOf = (picture: PictureOf): FigureBlock => ({
  kind: 'figure',
  id: newId(),
  file: picture.hash,
  extension: picture.extension,
  name: picture.name,
  alt: picture.alt ?? '',
  width: widthFor(picture),
});

/** What a file is called, without its ending. */
const nameOfFile = (name: string) => name.replace(/\.[^.\s]+$/, '');

/** An element with a picture and nothing else, for a box to contain: it is called as the file of that is. */
export const elementWith = (picture: PictureOf): { name: string; blocks: Block[] } => ({
  name: nameOfFile(picture.name),
  blocks: [figureOf(picture)],
});

/** Has an element that is an image and nothing else have another, and be called as that is where it was called as the one before. */
export function anotherImage(project: Project, element: string, picture: PictureOf) {
  const node = project.fragment(element, 'body')?.toArray().find(isFigure);
  if (!node) return;
  const before = nameOfFile(String(node.getAttribute('name') ?? ''));
  const { file, extension, name, alt, width } = figureOf(picture);
  project.transact(() => {
    for (const [key, value] of Object.entries({ file, extension, name, alt, width }))
      node.setAttribute(key, value as string);
    if (project.node(element)?.title === before) project.setTitle(element, nameOfFile(name));
  });
}

const isFigure = (node: unknown): node is Y.XmlElement =>
  node instanceof Y.XmlElement && node.nodeName === 'figure';

/**
 * Puts a figure of a picture into the text of an element, where `into` says, with a caption where
 * the document says what one begins with, and gives its id.
 */
export function figureInto(project: Project, into: Into, picture: PictureOf): string | null {
  const body = project.fragment(into.element, 'body');
  if (!body) return null;
  const figure = figureOf(picture);
  const caption = captionFor(project, into.element, 'figure');
  const elements = blockElements(caption ? captioned(figure, caption) : [figure]);
  project.transact(() => {
    sayFormOf(body, elements);
    body.insert(Math.min(into.index, body.length), elements);
  });
  return figure.id;
}
