/**
 * The picture of a page in its place: an action for a canvas. The page is
 * drawn once at the size it is shown, in the screen's own dots, and then it
 * is only moved: a drawing of some thousands of letters shown as it is, in
 * the document or as an image from its address, is gone through whole again
 * for every strip of the page that is scrolled into view. The old picture
 * stays until the new one has been read, and is stretched meanwhile where the
 * page is shown at another size, so that a page is never white in between.
 */

import { widthWanted } from '$lib/viewer/pages';

export interface Drawing {
  /** The address of the picture; nothing before there is one. */
  url: string | undefined;
  /** How large the page is shown, in pixels. */
  width: number;
  height: number;
}

/** So long a size must have rested before a page that has its picture is drawn again for it, in milliseconds. */
const REST = 180;

/** The pages that wait to be drawn: one for each frame, so that what is scrolled meanwhile is not held up by them. */
const waiting: (() => void)[] = [];
let frame = 0;
function next() {
  frame = 0;
  waiting.shift()?.();
  if (waiting.length) frame = requestAnimationFrame(next);
}
function inTurn(draw: () => void) {
  waiting.push(draw);
  frame ||= requestAnimationFrame(next);
}

export function drawn(canvas: HTMLCanvasElement, given: Drawing) {
  let asked = given;
  /** The picture that was read last: to be drawn at another size, it need not be read again. */
  let read: { url: string; picture: HTMLImageElement } | null = null;
  /** What is in the canvas. */
  let has = { url: undefined as string | undefined, width: 0 };
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Each picture has its turn; one asked for after takes over. */
  let turn = 0;

  async function show() {
    clearTimeout(timer);
    const mine = ++turn;
    const { url, width } = asked;
    if (!url) return;
    if (read?.url !== url) {
      const picture = new Image();
      picture.src = url;
      try {
        await picture.decode();
      } catch {
        return;
      }
      if (mine !== turn) return;
      read = { url, picture };
    }
    const { picture } = read;
    inTurn(() => {
      const context = mine === turn ? canvas.getContext('2d') : null;
      if (!context) return;
      const dots = widthWanted(width, window.devicePixelRatio);
      // The size of now, which may be another than it was while the picture was read: only its shape is the page's.
      canvas.width = dots;
      canvas.height = Math.max(1, Math.round((dots * asked.height) / asked.width));
      context.drawImage(picture, 0, 0, canvas.width, canvas.height);
      has = { url, width };
      canvas.dataset.drawn = url;
    });
  }

  void show();
  return {
    update(now: Drawing) {
      asked = now;
      if (now.url !== has.url && now.url) void show();
      else if (now.width !== has.width) {
        clearTimeout(timer);
        timer = setTimeout(() => void show(), REST);
      }
    },
    destroy() {
      turn++;
      clearTimeout(timer);
      // Its dots are let go at once, and not when the canvas is cleared away.
      canvas.width = canvas.height = 0;
    },
  };
}
