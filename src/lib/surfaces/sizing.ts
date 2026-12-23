/**
 * The size of a card as an edge of it is dragged (`SurfacePage.svelte`): the
 * right edge makes it wider, the lower edge higher, the corner both; a
 * picture keeps its proportions, whichever edge is dragged; each is kept
 * between the least and the most it may be.
 */

import type { CardEdge } from './geometry';
import {
  aroundPicture,
  cardHeight,
  cardWidth,
  PICTURE_INSET,
  pictureCardHeight,
} from './model/layout';

export interface Sized {
  width: number;
  height: number;
}

/**
 * What something of a size is made, an edge of it dragged so far (in pixels
 * of the surface). A card that is a picture (`ratio`, its width over its
 * height) keeps its proportions, under its name where it is `named`.
 */
export function sizedBy(
  from: Sized,
  edge: CardEdge,
  dx: number,
  dy: number,
  kind: { ratio?: number; named?: boolean } = {},
): Sized {
  let width = edge === 'bottom' ? from.width : from.width + dx;
  const height = edge === 'right' ? from.height : from.height + dy;
  const { ratio, named = false } = kind;
  if (!ratio) return { width: cardWidth(width), height: cardHeight(height) };
  if (edge === 'bottom')
    width = (cardHeight(height) - aroundPicture(named)) * ratio + 2 * PICTURE_INSET;
  width = cardWidth(width);
  return { width, height: pictureCardHeight(width, ratio, named) };
}
