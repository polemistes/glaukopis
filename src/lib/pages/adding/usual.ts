/**
 * How large something is that comes on a page without being drawn there: an image that is dropped or pasted beside all
 * texts, and what is added by a key. Half as wide as there is room between the margins, or lower where it would be higher
 * than half of the room. Plain functions over the map of a page, tested on their own.
 */

import type { PageMap } from '$lib/api/pages';
import type { Rect } from '../drawn-boxes';
import type { Paper } from '../snapping';
import type { Added, At } from './adding';

/** So many times as high as it is wide each is; a line lies. */
const FORMS: Readonly<Record<Added, number>> = {
  ...{ box: 0.5, picture: 2 / 3, line: 0, shape: 1 },
  ...{ 'image-frame': 2 / 3, 'element-frame': 2 / 3 },
};
/** So much of the room there is it takes, each way. */
const SHARE = 0.5;
/** So far aside of another that is like it something is put on the same page, as a part of how wide that is. */
export const ASIDE = 0.045;

/** The panel of a page at a point across it, where it is folded; else all of the page. */
function panelAt({ width, folds = [] }: Paper, x: number): number {
  const edges = [0, ...folds, width];
  const nth = edges.findIndex((edge, i) => i > 0 && x <= edge);
  return nth < 0 ? width : edges[nth] - edges[nth - 1];
}

const within = (n: number, most: number) => Math.max(0, Math.min(n, most));

/** Where something stands that comes on a page with its middle at a point, or as near to that as it is within the page. An image keeps its form. */
export function usualAt(
  added: Added,
  map: Pick<PageMap, 'margins'>,
  page: Paper,
  middle: At,
  picture?: { width?: number | null; height?: number | null } | null,
): Rect {
  const { inner, outer, top, foot } = map.margins ?? { inner: 0, outer: 0, top: 0, foot: 0 };
  const across = panelAt(page, middle.x);
  // Margins may leave nothing between them.
  const room = {
    width: across - inner - outer > 0 ? across - inner - outer : across,
    height: page.height - top - foot > 0 ? page.height - top - foot : page.height,
  };
  const form = picture?.width && picture.height ? picture.height / picture.width : FORMS[added];
  const wide = room.width * SHARE;
  const width = form ? Math.min(wide, (room.height * SHARE) / form) : wide;
  const height = width * form;
  return {
    x: within(middle.x - width / 2, page.width - width),
    y: within(middle.y - height / 2, page.height - height),
    width,
    height,
  };
}
