/**
 * The size of a card or a stack as an edge of it is dragged
 * (`SurfaceView.svelte`): the right edge makes it wider, the lower edge
 * higher, the corner both; a picture keeps its proportions, whichever edge
 * is dragged; each is kept between the least and the most it may be.
 */

import { cardHeight, cardWidth } from '$lib/notebook/model/places';
import type { CardEdge } from './geometry';
import { CARD_FOOT, CARD_NAME, PICTURE_INSET, pictureCardHeight } from './layout';

export interface Sized {
  width: number;
  height: number;
}

/**
 * What something of a size is made, an edge of it dragged so far (in pixels
 * of the surface). A card that is a picture (`ratio`, its width over its
 * height) keeps its proportions, under its name where it is `named` and over
 * the line of where it is kept where it is `footed`.
 */
export function sizedBy(
  from: Sized,
  edge: CardEdge,
  dx: number,
  dy: number,
  kind: { ratio?: number; named?: boolean; footed?: boolean } = {},
): Sized {
  let width = edge === 'bottom' ? from.width : from.width + dx;
  const height = edge === 'right' ? from.height : from.height + dy;
  const { ratio, named = false, footed = false } = kind;
  if (!ratio) return { width: cardWidth(width), height: cardHeight(height) };
  if (edge === 'bottom') {
    const around = (named ? CARD_NAME : 0) + (footed ? CARD_FOOT : 0) + 2 * PICTURE_INSET;
    width = (cardHeight(height) - around) * ratio + 2 * PICTURE_INSET;
  }
  width = cardWidth(width);
  return { width, height: pictureCardHeight(width, ratio, named, footed) };
}
