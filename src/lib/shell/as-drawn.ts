/**
 * What the page has of the window it is drawn in, written into the log of
 * the run: the size the page believes it has, how many points of the
 * screen one of its own is, its zoom, and the size and the scale the
 * window itself says. A window drawn for another size or scale than the
 * screen shows it at looks like a window with its edges cut off, the list
 * and the row at the top gone, and nothing of that is a fault the page
 * can see: the numbers side by side tell it afterwards. The shell says
 * what GTK has of the same window (`starting.rs`).
 *
 * The page as a whole never scrolls: everything that scrolls is inside
 * it. Where it has been scrolled all the same, by something scrolled into
 * view while the window was still given its size, what stands at its
 * edges is pushed out of the window, the row at the top with it, and cannot
 * be reached. That is a fault, and is said as one; and the page is put back.
 */

/** A size, in the points of whoever says it. */
export interface Size {
  width: number;
  height: number;
}

/** What the window says of itself, where it can be asked. */
export interface WindowSays {
  /** Its inside and its outside, in the points of the screen. */
  inner: Size;
  outer: Size;
  /** How many points of the screen the desktop says one of the window's is. */
  scale: number;
  maximized: boolean;
  fullscreen: boolean;
}

/** What the page has of the window, at one moment. */
export interface Drawn {
  /** The page as it believes it is, in its own points. */
  page: Size;
  /** How many points of the screen one of the page's is, as the page has it. */
  ratio: number;
  /** The zoom the interface is given, 1 where none. */
  zoom: number;
  window: WindowSays | null;
  /** What of the page is scrolled though nothing of it should be, each with how far. */
  scrolled: string[];
  /** Whatever else whoever asks has to say: the view shown, whether the list is. */
  more: string;
}

/**
 * What stands around every view: none of it scrolls, and what is scrolled
 * of it is out of place. The page itself is asked of the window.
 */
const AROUND = 'body, #app, .app, main, .in-project, .project-view';

/** What of the page's frame is scrolled, each with how far: nothing, where all is in place. */
export function scrolledOf(root: Document = document): string[] {
  const found: string[] = [];
  const view = root.defaultView;
  if (view && (view.scrollX || view.scrollY)) found.push(`window ${view.scrollX},${view.scrollY}`);
  for (const el of root.querySelectorAll(AROUND)) {
    if (!el.scrollLeft && !el.scrollTop) continue;
    const name = el.id
      ? `#${el.id}`
      : el.tagName.toLowerCase() + (el.classList[0] ? `.${el.classList[0]}` : '');
    found.push(`${name} ${el.scrollLeft},${el.scrollTop}`);
  }
  return found;
}

/** Puts the page and its frame back where they belong. */
export function putBack(root: Document = document) {
  const view = root.defaultView;
  if (view && (view.scrollX || view.scrollY)) view.scrollTo(0, 0);
  for (const el of root.querySelectorAll(AROUND)) {
    if (el.scrollLeft) el.scrollLeft = 0;
    if (el.scrollTop) el.scrollTop = 0;
  }
}

const size = (s: Size) => `${Math.round(s.width)}x${Math.round(s.height)}`;

/** One line of the log for what the page has of the window. */
export function drawnLine(when: string, drawn: Drawn): string {
  const w = drawn.window;
  const says = w
    ? `window ${size(w.inner)} inside, ${size(w.outer)} outside, scale ${w.scale}` +
      (w.maximized ? ', maximised' : '') +
      (w.fullscreen ? ', full screen' : '')
    : 'window not asked';
  const scrolled = drawn.scrolled.length ? `; SCROLLED: ${drawn.scrolled.join('; ')}` : '';
  const more = drawn.more ? `; ${drawn.more}` : '';
  return `the window as the page has it (${when}): page ${size(drawn.page)}, ratio ${drawn.ratio}, zoom ${drawn.zoom}; ${says}${more}${scrolled}`;
}

/** What is asked of whoever watches: the window, the zoom, and what else to say. */
export interface Asked {
  /** What the window says of itself; none where there is no window to ask. */
  window: () => Promise<WindowSays | null>;
  zoom: () => number;
  more: () => string;
  /** Writes a line: as a warning where something is out of place. */
  write: (level: 'info' | 'warn', line: string) => void;
}

/** How long the window's size is left to settle before it is said again. */
const SETTLED = 500;

/**
 * Says what the page has of the window now, a second and five seconds
 * from now, when the desktop has given the window its place, and each time
 * its size has changed and settled; and says at once where the page as a
 * whole is scrolled, and puts it back. Gives what ends it.
 */
export function watchDrawn(asked: Asked, target: Window = window): () => void {
  const say = async (when: string) => {
    // Asked before it is put back, and put back at once: the window may take its time to answer.
    const scrolled = scrolledOf(target.document);
    if (scrolled.length) putBack(target.document);
    const drawn: Drawn = {
      page: { width: target.innerWidth, height: target.innerHeight },
      ratio: target.devicePixelRatio,
      zoom: asked.zoom(),
      window: await asked.window().catch(() => null),
      scrolled,
      more: asked.more(),
    };
    asked.write(drawn.scrolled.length ? 'warn' : 'info', drawnLine(when, drawn));
  };
  void say('shown');
  const timers = [
    setTimeout(() => void say('a second after'), 1000),
    setTimeout(() => void say('five seconds after'), 5000),
  ];
  let settling: ReturnType<typeof setTimeout> | undefined;
  const resized = () => {
    clearTimeout(settling);
    settling = setTimeout(() => void say('resized'), SETTLED);
  };
  // Scrolled as a whole: said once for each time it leaves its place.
  let away = false;
  const scrolled = () => {
    const now = target.scrollX !== 0 || target.scrollY !== 0;
    if (now && !away) void say('the page was scrolled');
    away = now;
  };
  target.addEventListener('resize', resized);
  target.addEventListener('scroll', scrolled, { passive: true });
  return () => {
    for (const timer of timers) clearTimeout(timer);
    clearTimeout(settling);
    target.removeEventListener('resize', resized);
    target.removeEventListener('scroll', scrolled);
  };
}
