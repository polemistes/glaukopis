/**
 * The settings of an image being edited (ADR 0071), and what they mean for
 * the side that shows it. The core applies the same settings to the full
 * image: turns first, then the flips in the turned frame, then the slight
 * turn that straightens it (record 0138), then the crop in the frame that
 * shows, then the colours by the browser's own formulas. What the side shows
 * is what is kept.
 */
import type { Crop, Edit, Split } from '$lib/api/files';

/** The smallest a crop may be, as a fraction of the frame. */
const LEAST = 1 / 4096;

/** An edit that changes nothing. */
export function nothing(): Edit {
  return {
    turns: 0,
    flipX: false,
    flipY: false,
    angle: 0,
    crop: null,
    brightness: 100,
    contrast: 100,
    saturation: 100,
  };
}

/** Whether a crop is the whole frame, to within a pixel of an image this wide and high. */
function whole(crop: Crop | null, width = 4096, height = 4096): boolean {
  if (!crop) return true;
  const dx = 1 / Math.max(1, width);
  const dy = 1 / Math.max(1, height);
  return crop.x < dx && crop.y < dy && crop.width > 1 - dx && crop.height > 1 - dy;
}

/** Whether an edit changes nothing. */
export function isNothing(edit: Edit): boolean {
  return (
    edit.turns % 4 === 0 &&
    !edit.flipX &&
    !edit.flipY &&
    edit.angle === 0 &&
    whole(edit.crop) &&
    edit.brightness === 100 &&
    edit.contrast === 100 &&
    edit.saturation === 100
  );
}

/**
 * Turned a quarter, to the right (1) or the left (-1). The crop, given in the
 * frame that shows, is turned with the image, so that it covers the same part.
 */
export function turned(edit: Edit, by: 1 | -1): Edit {
  const c = edit.crop;
  const crop = !c
    ? null
    : by === 1
      ? { x: 1 - c.y - c.height, y: c.x, width: c.height, height: c.width }
      : { x: c.y, y: 1 - c.x - c.width, width: c.height, height: c.width };
  // A flip in the turned frame, turned again, is the other flip.
  return {
    ...edit,
    turns: (((edit.turns + by) % 4) + 4) % 4,
    flipX: edit.flipY,
    flipY: edit.flipX,
    crop,
  };
}

/**
 * Flipped sideways ('x') or upside down ('y'), in the frame that shows; the crop with it. The
 * slight turn goes the other way round, since a mirror turns a turn about: the image that was
 * straightened stays straight.
 */
export function flipped(edit: Edit, axis: 'x' | 'y'): Edit {
  const c = edit.crop;
  const angle = edit.angle === 0 ? 0 : -edit.angle;
  if (axis === 'x')
    return { ...edit, angle, flipX: !edit.flipX, crop: c && { ...c, x: 1 - c.x - c.width } };
  return { ...edit, angle, flipY: !edit.flipY, crop: c && { ...c, y: 1 - c.y - c.height } };
}

/** The size of the frame that shows: the image's, swapped for an odd number of turns. */
export function shownSize(edit: Edit, width: number, height: number): [number, number] {
  return edit.turns % 2 ? [height, width] : [width, height];
}

/**
 * The transform of the image, about its middle. The browser applies the
 * functions from the right: the turn first, then the flip in the turned
 * frame, as the core does it. This is the one place the two must agree.
 */
export function cssTransform(edit: Edit): string {
  const turns = edit.turns % 4;
  const shape =
    !turns && !edit.flipX && !edit.flipY
      ? ''
      : `scale(${edit.flipX ? -1 : 1}, ${edit.flipY ? -1 : 1}) rotate(${turns * 90}deg)`;
  // The slight turn comes last, which is first in the list: it is applied from the right.
  return edit.angle ? `rotate(${edit.angle / 10}deg) ${shape}`.trim() : shape;
}

/** The filter of the image: brightness, then contrast, then saturation, as the core applies them. */
export function cssFilter(edit: Edit): string {
  if (edit.brightness === 100 && edit.contrast === 100 && edit.saturation === 100) return '';
  return `brightness(${edit.brightness / 100}) contrast(${edit.contrast / 100}) saturate(${edit.saturation / 100})`;
}

// ---- an image straightened (the plan of the pages of a scan, stage 7) ----

/** The most the image is turned by to straighten it, in tenths of a degree, either way. */
export const ANGLE_MOST = 100;

/** An angle in tenths of a degree, rounded to whole tenths and kept to what an image may be turned by. */
export function clampedAngle(angle: number): number {
  return Number.isFinite(angle)
    ? Math.min(ANGLE_MOST, Math.max(-ANGLE_MOST, Math.round(angle)))
    : 0;
}

/** The angle as it is shown, in degrees with one decimal, in the language: *−1.4*. */
export function degreesOf(angle: number, language?: string): string {
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    signDisplay: 'negative',
  }).format(Math.round(angle) / 10 || 0);
}

/** A crop kept within the frame, and no smaller than the least. */
export function clampedCrop(crop: Crop): Crop {
  const width = Math.min(1, Math.max(LEAST, crop.width));
  const height = Math.min(1, Math.max(LEAST, crop.height));
  const x = Math.min(1 - width, Math.max(0, crop.x));
  const y = Math.min(1 - height, Math.max(0, crop.y));
  return { x, y, width, height };
}

/** The pixels the crop cuts to, in the frame that shows, rounded as the core rounds them. */
export function cutSize(edit: Edit, width: number, height: number): [number, number] {
  const [w, h] = shownSize(edit, width, height);
  const c = edit.crop;
  if (!c || whole(c, w, h)) return [w, h];
  const x = Math.min(w - 1, Math.max(0, Math.round(c.x * w)));
  const y = Math.min(h - 1, Math.max(0, Math.round(c.y * h)));
  return [
    Math.min(w - x, Math.max(1, Math.round(c.width * w))),
    Math.min(h - y, Math.max(1, Math.round(c.height * h))),
  ];
}

// ---- an image split in two (the plan of the pages of a scan, stage 4) ----

/** What is cut away on each side of the line, by the names the row gives them: as a fraction of the frame's width. */
export const CUTS = { none: 0, little: 0.01, more: 0.02 } as const;
export type CutName = keyof typeof CUTS;

/** The name of the nearest of what may be cut away. */
export function cutName(cut: number): CutName {
  if (!(cut > 0.005)) return 'none';
  return cut < 0.015 ? 'little' : 'more';
}

/** The share of the frame each page has at the least: the line is kept this far from its edges. */
export const LEAST_PAGE = 0.02;

/** The line as it stands before the fold is found: in the middle, the left page first, nothing cut away. */
export function firstSplit(): Split {
  return { at: 0.5, leftFirst: true, cut: 0 };
}

/** A place for the line kept within the frame. */
export function clampedLine(at: number): number {
  return Math.min(1 - LEAST_PAGE, Math.max(LEAST_PAGE, Number.isFinite(at) ? at : 0.5));
}

/** The line in a frame flipped sideways, which it turns with: where it was, seen from the other side. */
export function splitFlipped(split: Split): Split {
  return { ...split, at: clampedLine(1 - split.at) };
}

/**
 * What becomes of the line when the edit changes under it: it goes with the
 * frame it stands in. Where the image is turned the frame is another, and
 * the fold is to be looked for in it (`find`); where it is flipped sideways
 * the line is where it was, seen from the other side; a slight turn finds it
 * again, once it rests; anything else leaves it where it is.
 */
export function splitFollowing(
  before: Edit,
  after: Edit,
  split: Split,
): { split: Split; find: boolean; later?: true } {
  if (after.turns !== before.turns) return { split, find: true };
  if (after.flipX !== before.flipX) return { split: splitFlipped(split), find: false };
  // Flipped upside down, a vertical line stays where it is, and the slight turn that goes the other way with it is no change of the frame.
  if (after.flipY !== before.flipY) return { split, find: false };
  // A slight turn changes the frame the fold stands in, and goes on changing it while the slider is moved: looked for when it rests.
  if (after.angle !== before.angle) return { split, find: true, later: true };
  return { split, find: false };
}
