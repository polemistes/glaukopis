/**
 * An image of the library as it stands in a document: a figure of a text, or an element that has it and
 * nothing else, which is what a box contains that an image was put in. Where in a text one goes is in
 * `into.ts`.
 */

import * as Y from 'yjs';
import type { MapBox } from '$lib/api/pages';
import type { Block, FigureBlock } from '$lib/api/text';
import { captionFor } from '$lib/document/captions';
import { captioned } from '$lib/project/model/captions';
import { blockElements, sayFormOf } from '$lib/project/model/blocks';
import { widthFor } from '$lib/project/model/picture-width';
import type { Project } from '$lib/project/model/project.svelte';
import { thingsOf } from '$lib/project/model/things-said';
import { newId } from '$lib/util/id';
import type { Into } from './into';

/** A picture of the library, as a figure names it. */
export interface PictureOf {
  hash: string;
  name: string;
  extension: string;
  width?: number | null;
  height?: number | null;
  alt?: string;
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
export const nameOfFile = (name: string) => name.replace(/\.[^.\s]+$/, '');

/** An element with a picture and nothing else, for a box to contain: it is called as the file of that is. */
export const elementWith = (picture: PictureOf): { name: string; blocks: Block[] } => ({
  name: nameOfFile(picture.name),
  blocks: [figureOf(picture)],
});

/** The image that a box shows and has nothing besides, as it stands in the document: of its element, or of a text that it has a place of its own out of. */
export function imageOf(
  project: Project,
  { carries, said }: Pick<MapBox, 'carries' | 'said'>,
): { element: string; node: Y.XmlElement } | null {
  const element = carries === 'figure' ? said && project.whereIsThing(said)?.element : said;
  const body = element ? project.fragment(element, 'body') : null;
  const node =
    body && (carries === 'figure' ? thingsOf(body).get(said!) : body.toArray().find(isFigure));
  return element && isFigure(node) ? { element, node } : null;
}

/** Has a box that shows an image show another in its place. An element that has nothing but that is called as the new one, where it was called as the one before. */
export function anotherImage(project: Project, box: MapBox, picture: PictureOf) {
  const { element, node } = imageOf(project, box) ?? {};
  if (!element || !node) return;
  const before = nameOfFile(String(node.getAttribute('name') ?? ''));
  const { file, extension, name, alt, width } = figureOf(picture);
  project.transact(() => {
    for (const [key, value] of Object.entries({ file, extension, name, alt, width }))
      node.setAttribute(key, value as string);
    if (box.carries !== 'figure' && project.node(element)?.title === before)
      project.setTitle(element, nameOfFile(name));
  });
}

const isFigure = (node: unknown): node is Y.XmlElement =>
  node instanceof Y.XmlElement && node.nodeName === 'figure';

/** Puts blocks into the text of an element, where `into` says. One in which nothing is written, as a cell, has them in the place of its empty paragraph. */
export function blocksInto(project: Project, { holder, index }: Into, blocks: readonly Block[]) {
  const elements = blockElements([...blocks]);
  project.transact(() => {
    sayFormOf(holder as Y.XmlFragment, elements);
    const [only, ...more] = holder.toArray();
    const isBare = only instanceof Y.XmlElement && only.nodeName === 'paragraph' && !only.length;
    if (isBare && !more.length) holder.delete(0, 1);
    holder.insert(Math.min(index, holder.length), elements);
  });
}

/** An image as it is put into a text: in a cell as wide as it would be in the text itself, and with a caption where the document says what one begins with. */
export function figureIn(
  project: Project,
  { element, share = 1 }: Into,
  picture: PictureOf,
): Block[] {
  const plain = figureOf(picture);
  const figure = { ...plain, width: Math.min(100, Math.round(plain.width / share)) };
  const caption = captionFor(project, element, 'figure');
  return caption ? captioned(figure, caption) : [figure];
}
