/**
 * A colour picked in an image on the page, as *Transparent colour* asks for: which place of the image a point of the page is,
 * and the colour that its file has there, whatever colours it is printed in and whatever is seen through already.
 */

import type { MapThing } from '$lib/api/pages';
import { pictures } from '$lib/files/pictures.svelte';
import type { Adjusting } from '../adjusting.svelte';
import type { Pages } from '../pages.svelte';
import type { Point } from '../taking.svelte';
import { under } from '../under';
import { same, stepOf, type Way } from '../ways';
import { rasterOf } from './raster';

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How an image stands in its room (`Framed` in `crates/pages/src/read/picture.rs`). */
export interface Stands {
  fit: 'fill' | 'whole';
  showX: number;
  showY: number;
  enlarged: number;
}

/** Where all of an image is that is so many times as high as it is wide, with what is cut away of it. */
export function wholeOf(room: Rect, tall: number, { fit, showX, showY, enlarged }: Stands): Rect {
  const byWidth = room.width * tall > room.height === (fit === 'fill');
  const width = (byWidth ? room.width : room.height / tall) * Math.max(1, enlarged);
  const height = width * tall;
  const at = (long: number, own: number, show: number) =>
    (long - own) * (own > long + 0.001 ? Math.min(1, Math.max(0, show)) : 0.5);
  return {
    x: room.x + at(room.width, width, showX),
    y: room.y + at(room.height, height, showY),
    width,
    height,
  };
}

/** So long, in milliseconds, the file is waited for where it is not read yet, a little at a time. */
const LONG = 10_000;
const WAIT = 50;

async function read(file: string, extension: string): Promise<HTMLImageElement | null> {
  for (let waited = 0; waited < LONG; waited += WAIT) {
    const shown = pictures.of(file, extension);
    if (shown.url) {
      const image = new Image();
      image.src = shown.url;
      await image.decode();
      return image;
    }
    if (shown.state !== 'reading') return null;
    await new Promise((done) => setTimeout(done, WAIT));
  }
  return null;
}

/** So many dots about a place its colour is that of, each way: one alone may be no more than grain. */
const ABOUT = 2;

/** The colour of an image at a place, in parts of its width and its height. */
function colourAt(image: HTMLImageElement, across: number, down: number): string | null {
  const [w, h] = [image.naturalWidth, image.naturalHeight];
  const size = 2 * ABOUT + 1;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context || !w || !h) return null;
  const from = (part: number, long: number) =>
    Math.max(0, Math.min(long - size, Math.floor(part * long) - ABOUT));
  context.drawImage(image, from(across, w), from(down, h), size, size, 0, 0, size, size);
  const dots = context.getImageData(0, 0, size, size).data;
  const all = [0, 0, 0];
  let count = 0;
  for (let i = 0; i < dots.length; i += 4) {
    if (dots[i + 3] < 128) continue;
    all.forEach((_, n) => (all[n] += dots[i + n]));
    count++;
  }
  if (!count) return null;
  return `#${all
    .map((of) =>
      Math.round(of / count)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

/** The colour of the image that is taken where a point of the page is on it; nothing where that is beside it. */
export async function pickedAt(
  adjusting: Adjusting,
  pages: Pages,
  { page, x, y }: Point,
): Promise<string | null> {
  const { way, map, told } = adjusting.now ?? {};
  const file = rasterOf(adjusting.about.project, way);
  if (!way || !map || !file || way.page !== page || stepOf(way) !== 'thing') return null;
  const there = under(map, x, y);
  const thing: MapThing | undefined = there?.thing;
  if (!thing || !there || thing.kind !== 'picture') return null;
  const here: Way = { ...way, thing: { ...way.thing!, place: thing.place } };
  if (there.box.name !== way.box?.name || !same(here, way)) return null;
  const look = (told?.look ?? {}) as Partial<Stands>;
  const box = (await pages.all({ page, box: there.box.name }))?.look;
  const image = await read(file.file, file.extension).catch(() => null);
  if (!image?.naturalWidth) return null;
  const whole = wholeOf(thing, image.naturalHeight / image.naturalWidth, {
    fit: box?.fit === 'whole' ? 'whole' : 'fill',
    showX: look.showX ?? 0.5,
    showY: look.showY ?? 0.5,
    enlarged: look.enlarged ?? 1,
  });
  const [across, down] = [
    ((there.x ?? x) - whole.x) / whole.width,
    ((there.y ?? y) - whole.y) / whole.height,
  ];
  if (across < 0 || across > 1 || down < 0 || down > 1) return null;
  return colourAt(image, across, down);
}
