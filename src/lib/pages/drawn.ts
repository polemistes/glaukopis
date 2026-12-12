/**
 * The picture of a page in its place: an action for a canvas. The page is
 * drawn once at the size it is shown, in the screen's own dots, and then it
 * is only moved: a drawing of some thousands of letters shown as it is, in
 * the document or as an image, is gone through whole again for every strip of
 * the page that is scrolled into view. It is drawn straight from what the core
 * wrote (`painted.ts`), or read as an image where it has more on it than that
 * knows. The old picture stays until the new one is there, and is stretched
 * meanwhile where the page is shown at another size, so that a page is never
 * white in between.
 */

import { widthWanted } from '$lib/viewer/pages';
import { outlined } from './outlined';
import { painted } from './painted';

export interface Drawing {
  /** The page as the core wrote it; nothing before it has come. */
  svg: string | undefined;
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

/** A page read as an image. */
async function image(svg: string): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(new Blob([outlined(svg)], { type: 'image/svg+xml' }));
  const picture = new Image();
  picture.src = url;
  try {
    await picture.decode();
    return picture;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function drawn(canvas: HTMLCanvasElement, given: Drawing) {
  let asked = given;
  /** The page that was read last as an image: to be drawn at another size, it need not be read again. */
  let read: { svg: string; picture: Promise<HTMLImageElement> } | null = null;
  /** What is in the canvas. */
  let has = { svg: undefined as string | undefined, width: 0 };
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** Each picture has its turn; one asked for after takes over. */
  let turn = 0;

  function show() {
    clearTimeout(timer);
    const mine = ++turn;
    const { svg, width } = asked;
    if (!svg) return;
    inTurn(() => {
      if (mine !== turn) return;
      const known = read?.svg === svg ? null : painted(svg);
      if (known) {
        onCanvas(known);
        return;
      }
      if (read?.svg !== svg) read = { svg, picture: image(svg) };
      void read.picture.then((picture) => {
        if (mine !== turn) return;
        inTurn(() => {
          if (mine === turn)
            onCanvas((to) => to.drawImage(picture, 0, 0, canvas.width, canvas.height));
        });
      }, console.error);
    });

    function onCanvas(draw: (context: CanvasRenderingContext2D) => void) {
      const context = canvas.getContext('2d');
      if (!context) return;
      const dots = widthWanted(width, window.devicePixelRatio);
      // The size of now, which may be another than it was while the picture was read: only its shape is the page's.
      canvas.width = dots;
      canvas.height = Math.max(1, Math.round((dots * asked.height) / asked.width));
      draw(context);
      has = { svg, width };
      canvas.dataset.drawn = '';
    }
  }

  show();
  return {
    update(now: Drawing) {
      asked = now;
      if (now.svg !== has.svg && now.svg) show();
      else if (now.width !== has.width) {
        clearTimeout(timer);
        timer = setTimeout(show, REST);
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
