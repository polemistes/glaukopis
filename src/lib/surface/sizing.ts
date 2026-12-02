/**
 * The size of a card, a stack or a frame as an edge of it is dragged
 * (`SurfaceView.svelte`): the right edge makes it wider, the lower edge
 * higher, the corner both; a picture keeps its proportions, whichever edge
 * is dragged; each is kept between the least and the most it may be.
 */

import { cardHeight, cardWidth } from '$lib/notebook/model/places';
import type { CardEdge } from './geometry';
import { CARD_NAME, PICTURE_INSET, pictureCardHeight } from './layout';

/** The least a frame may be made, before what it holds makes it larger. */
export const FRAME_LEAST = { width: 200, height: 120 };

export interface Sized {
  width: number;
  height: number;
}

/**
 * What something of a size is made, an edge of it dragged so far (in pixels
 * of the surface). A frame is never less than `FRAME_LEAST`; a card that is
 * a picture (`ratio`, its width over its height) keeps its proportions.
 */
export function sizedBy(
  from: Sized,
  edge: CardEdge,
  dx: number,
  dy: number,
  kind: { frame?: boolean; ratio?: number; named?: boolean } = {},
): Sized {
  let width = edge === 'bottom' ? from.width : from.width + dx;
  let height = edge === 'right' ? from.height : from.height + dy;
  if (kind.frame)
    return {
      width: Math.max(FRAME_LEAST.width, Math.round(width)),
      height: Math.max(FRAME_LEAST.height, Math.round(height)),
    };
  const { ratio, named = false } = kind;
  if (!ratio) return { width: cardWidth(width), height: cardHeight(height) };
  if (edge === 'bottom') {
    const inner = (cardHeight(height) - (named ? CARD_NAME : 0) - 2 * PICTURE_INSET) * ratio;
    width = inner + 2 * PICTURE_INSET;
  }
  width = cardWidth(width);
  return { width, height: pictureCardHeight(width, ratio, named) };
}
