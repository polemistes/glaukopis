export interface FigureOf {
  hash: string;
  extension: string;
  name: string;
  /** How many points the picture itself is wide, where that is known. */
  width?: number | null;
  /** What the image shows, in words, which the figure begins with. */
  alt?: string;
}

/**
 * How wide a picture is set when nothing has been said: as wide as the text
 * if it is large, and less if it is small, so that it is not made coarse.
 */
export function widthFor(picture: FigureOf): number {
  if (!picture.width) return picture.extension === 'svg' ? 60 : 100;
  const share = Math.round(picture.width / 9.5 / 5) * 5;
  return Math.max(25, Math.min(100, share));
}
