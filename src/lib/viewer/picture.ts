/**
 * The picture of a page or of an image, drawn into a canvas:
 * decoded once, off the main thread, and copied in.
 * From then on the canvas holds the pixels, which WebKit neither decodes
 * again when the canvas is painted at another size nor lets go of under
 * memory pressure, as it does with the pictures of `<img>` elements, which
 * made pages blank while they were zoomed. A new picture replaces the old in
 * one step, so that the canvas never shows nothing in between.
 */

/** The picture a canvas shows, by its URL, and who is told where the web view cannot read it, with why. */
export interface Pictured {
  url: string | null;
  onfailed: (url: string, why: unknown) => void;
}

/** An action for a canvas: shows the picture at the URL, and the next one given. */
export function picture(canvas: HTMLCanvasElement, shown: string | null | Pictured) {
  // Each picture asked for has its turn; one asked for after takes over.
  let turn = 0;
  /** The URL shown, or being shown: a change of who is told alone shows nothing anew. */
  let url: string | null = null;
  let onfailed: Pictured['onfailed'] | undefined;

  async function show(next: string | null) {
    const mine = ++turn;
    url = next;
    if (!next) return;
    const image = new Image();
    image.src = next;
    try {
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error('the image has no size');
    } catch (why) {
      if (mine === turn) onfailed?.(next, why);
      return;
    }
    if (mine !== turn || !canvas.isConnected) return;
    const w = image.naturalWidth;
    const h = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    // Setting the size clears the canvas; the same size is cleared by hand, in the same step as the drawing.
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    } else context.clearRect(0, 0, w, h);
    context.drawImage(image, 0, 0);
    canvas.dataset.drawn = next;
    canvas.dispatchEvent(new Event('drawn'));
  }

  function given(next: string | null | Pictured) {
    const plain = next === null || typeof next === 'string';
    onfailed = plain ? undefined : next.onfailed;
    const to = plain ? next : next.url;
    if (to !== url) void show(to);
  }

  given(shown);
  return {
    update: given,
    destroy() {
      turn++;
    },
  };
}

/**
 * The colour of the border of the picture in a canvas, the median of its
 * outermost pixels, as a CSS colour: what the core fills the corners with
 * when an image is turned by a slight angle, so that the
 * preview shows them as they will be kept. Nothing where the canvas has
 * nothing drawn or cannot be read.
 */
export function borderColour(canvas: HTMLCanvasElement): string | null {
  const { width, height } = canvas;
  if (!width || !height) return null;
  let context: CanvasRenderingContext2D | null;
  try {
    context = canvas.getContext('2d');
  } catch {
    return null;
  }
  if (!context) return null;
  const counts = Array.from({ length: 4 }, () => new Uint32Array(256));
  let total = 0;
  try {
    for (const [x, y, w, h] of [
      [0, 0, width, 1],
      [0, height - 1, width, 1],
      [0, 1, 1, Math.max(1, height - 2)],
      [width - 1, 1, 1, Math.max(1, height - 2)],
    ]) {
      const data = context.getImageData(x, y, w, h).data;
      for (let i = 0; i < data.length; i += 4) {
        for (let c = 0; c < 4; c++) counts[c][data[i + c]]++;
        total++;
      }
    }
  } catch {
    return null;
  }
  if (!total) return null;
  const [r, g, b, a] = counts.map((histogram) => {
    let seen = 0;
    for (let v = 0; v < 256; v++) {
      seen += histogram[v];
      if (seen >= total / 2) return v;
    }
    return 0;
  });
  return `rgba(${r}, ${g}, ${b}, ${Math.round((a / 255) * 100) / 100})`;
}

/**
 * An action for a canvas shown with a slight turn: tells the colour of its
 * border (`borderColour`) while `wanted`, and again each time the picture is
 * drawn anew.
 */
export function paper(
  canvas: HTMLCanvasElement,
  params: { wanted: boolean; onpaper: (colour: string | null) => void },
) {
  let now = params;
  let measuredFor: string | undefined;
  const measure = () => {
    const drawn = canvas.dataset.drawn;
    if (!now.wanted || !drawn || drawn === measuredFor) return;
    measuredFor = drawn;
    now.onpaper(borderColour(canvas));
  };
  canvas.addEventListener('drawn', measure);
  measure();
  return {
    update(next: typeof params) {
      now = next;
      measure();
    },
    destroy() {
      canvas.removeEventListener('drawn', measure);
    },
  };
}
