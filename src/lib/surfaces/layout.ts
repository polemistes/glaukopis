/**
 * The measures of a card on a surface, and what is laid in lines
 * (`cards.ts`, `inside.ts`): the usual size of a card and the least and the
 * most it may be made; a card that is a picture, which is as high as its
 * picture is at its width, so that it holds the picture and nothing more;
 * and places in lines, for what is brought to a surface together and for
 * what has no place there yet. All that is given back is in pixels of the
 * surface, top left corners.
 */

/** A point of the surface: a top left corner, in pixels of the surface. */
export interface Point {
  x: number;
  y: number;
}

/** The usual size of a card. */
export const CARD_WIDTH = 240;
export const CARD_HEIGHT = 150;
/** The least and the most a card may be made wide: wide enough for a picture to be looked at on its card. */
export const MIN_CARD_WIDTH = 160;
export const MAX_CARD_WIDTH = 1600;
/** The least a card may be made high: its name and a line; and the most. */
export const MIN_CARD_HEIGHT = 56;
export const MAX_CARD_HEIGHT = 2400;
/** The row of a card's name, and the room round a picture on its card. */
export const CARD_NAME = 26;
export const PICTURE_INSET = 4;
/** The most a picture is high on its card, where the writer gave the card no size. */
export const PICTURE_HIGH = 240;
/** The room between two of what is laid in lines. */
export const APART = 32;
/** How many lie in one line, of what is laid in lines. */
export const PER_LINE = 6;

/** A width as it is kept: a whole number, between the narrowest and the widest. */
export function cardWidth(width: number): number {
  return Math.min(MAX_CARD_WIDTH, Math.max(MIN_CARD_WIDTH, Math.round(width)));
}

/** A height as it is kept: a whole number, between the lowest and the highest. */
export function cardHeight(height: number): number {
  return Math.min(MAX_CARD_HEIGHT, Math.max(MIN_CARD_HEIGHT, Math.round(height)));
}

/** The size the writer gave a card: none for the usual. */
export interface OwnSize {
  width?: number | null;
  height?: number | null;
}

/** The shape of the picture a card is. */
export interface PictureShape {
  /** Its width over its height. */
  ratio: number;
  /** How wide it is of itself, in its pixels, where that is known. */
  wide?: number;
  /** Whether the card has a name over the picture. */
  named: boolean;
}

const own = (n: number | null | undefined): number | null => (n && n > 0 ? n : null);

/** What stands on a card beside its picture, in its height: its name, and the room round the picture. */
export function aroundPicture(named: boolean): number {
  return (named ? CARD_NAME : 0) + 2 * PICTURE_INSET;
}

/**
 * The size of a card that is a picture, which holds the picture and nothing
 * more: as wide as the writer made it, and as high as the picture is at
 * that width. Where the writer gave it no width, it is as wide as the
 * height given makes it; and where the writer gave it no size at all, the
 * usual width, but no wider than the picture is of itself, and no wider
 * than leaves the picture `PICTURE_HIGH` high. Never narrower than a card
 * may be.
 */
export function pictureCardSize(
  given: OwnSize | null | undefined,
  picture: PictureShape,
): { width: number; height: number } {
  const { ratio, named } = picture;
  const sides = 2 * PICTURE_INSET;
  let width = own(given?.width);
  if (width === null) {
    const height = own(given?.height);
    width =
      height !== null
        ? (height - aroundPicture(named)) * ratio + sides
        : Math.min(CARD_WIDTH, PICTURE_HIGH * ratio + sides, (picture.wide ?? Infinity) + sides);
  }
  width = cardWidth(width);
  return { width, height: pictureCardHeight(width, ratio, named) };
}

/** How high a card that is a picture is at a width, so that the picture keeps its proportions (width over height). */
export function pictureCardHeight(width: number, ratio: number, named: boolean): number {
  return Math.round(aroundPicture(named) + (width - 2 * PICTURE_INSET) / ratio);
}

/**
 * Places in lines from a point: each of the sizes given in its turn, left to
 * right, a new line after `perLine`, the lines `APART` apart.
 */
export function inLines(
  from: Point,
  sizes: readonly { width: number; height: number }[],
  perLine: number,
): Point[] {
  const out: Point[] = [];
  let x = from.x;
  let y = from.y;
  let tallest = 0;
  sizes.forEach((s, i) => {
    if (i > 0 && i % Math.max(1, perLine) === 0) {
      x = from.x;
      y += tallest + APART;
      tallest = 0;
    }
    out.push({ x: Math.round(x), y: Math.round(y) });
    x += s.width + APART;
    tallest = Math.max(tallest, s.height);
  });
  return out;
}
