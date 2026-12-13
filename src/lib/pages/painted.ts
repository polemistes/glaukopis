/**
 * A page drawn straight onto a canvas, read from what the core writes of it.
 * To show it as an image the web view reads each of its letters as an
 * element, some thousands to a page: in WebKitGTK that took a tenth of a
 * second, in which nothing else could be done. Here each outline is read
 * once, however many pages it is on, and put down where its letters stand:
 * a seventh of the time.
 *
 * What is understood is what most pages are made of, letters and shapes in
 * one colour or shading from one to another. Anything else on a page, as a
 * picture, and the whole of it is shown as an image instead (`drawn.ts`):
 * nothing is ever left out.
 */

type Matrix = [number, number, number, number, number, number];

/** Colours that follow each other, along a line or from a middle outwards: where, in a measure of its own. */
interface Shading {
  /** A line from where to where, or the middle and how far from it; and from where it goes out. */
  along: number[];
  /** Where each colour stands, from nought to one. */
  stops: [number, string][];
  /** From its own measure to that of the outline it is in. */
  at: Matrix;
}

/** Something to put down: an outline by its name, or one of its own; filled or drawn as a line. */
interface Stroke {
  colour: string;
  width: number;
  cap: CanvasLineCap;
  join: CanvasLineJoin;
  miter: number;
  dash: number[];
  from: number;
}
interface Step {
  at: Matrix;
  outline: string;
  named: boolean;
  /** A colour, or a shading by its name where it is `shades`. */
  fill: string | null;
  shades?: boolean;
  rule: CanvasFillRule;
  stroke: Stroke | null;
}

const PART =
  /<symbol id="([^"]+)" overflow="visible"><path d="([^"]*)"\/><\/symbol>|<use xlink:href="#([^"]+)" x="([^"]+)" y="([^"]+)" fill="(#[0-9a-f]+)" fill-rule="nonzero"\/>|<path((?: [a-z-]+="[^"]*")+)\/>|<g(?: transform="(\w+)\(([^)]*)\)")?>|(<\/g>)|<(linear|radial)Gradient((?: [\w:]+="[^"]*")+)(?:\/>|>((?:<stop offset="[^"]*" stop-color="#[0-9a-f]+"\/>)*)<\/(?:linear|radial)Gradient>)|<\/?svg[^>]*>|<\/?defs[^>]*>|\s+/g;

const by = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];

/** What leads back from where that leads; nothing where all comes to a line or a point. */
function back([a, b, c, d, x, y]: Matrix): Matrix | null {
  const size = a * d - b * c;
  if (!size || !Number.isFinite(1 / size)) return null;
  return [d / size, -b / size, -c / size, a / size, (c * y - d * x) / size, (b * x - a * y) / size];
}

const numbers = (list: string) =>
  list
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);

function moved(kind: string | undefined, list: string): Matrix | null {
  if (!kind) return [1, 0, 0, 1, 0, 0];
  const n = numbers(list);
  if (n.some((v) => !Number.isFinite(v))) return null;
  if (kind === 'matrix' && n.length === 6) return n as Matrix;
  if (kind === 'translate' && n.length) return [1, 0, 0, 1, n[0], n[1] ?? 0];
  if (kind === 'scale' && n.length) return [n[0], 0, 0, n[1] ?? n[0], 0, 0];
  return null;
}

function transformed(said: string): Matrix | null {
  const [, kind, list] = /^(\w+)\(([^)]*)\)$/.exec(said) ?? [];
  return kind ? moved(kind, list) : null;
}

/** A shading by what is said of it, or the name of the one it is as, in another place; nothing where it is none that is known here. */
function shading(
  kind: string,
  said: string,
  stops: string,
): { id: string; as?: string; shading: Shading } | null {
  const of = new Map(
    [...said.matchAll(/ ([\w:]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]),
  );
  const take = (name: string) => {
    const value = of.get(name);
    of.delete(name);
    return value;
  };
  const id = take('id');
  const as = (take('xlink:href') ?? take('href'))?.replace(/^#/, '');
  of.delete('href');
  const transform = take('gradientTransform');
  const at = transform === undefined ? ([1, 0, 0, 1, 0, 0] as Matrix) : transformed(transform);
  if (!id || !at) return null;
  if (as) return of.size ? null : { id, as, shading: { along: [], stops: [], at } };
  if (take('spreadMethod') !== 'pad' || take('gradientUnits') !== 'userSpaceOnUse') return null;
  const places = kind === 'linear' ? ['x1', 'y1', 'x2', 'y2'] : ['cx', 'cy', 'r', 'fx', 'fy', 'fr'];
  const along = places.map((name) => Number(take(name) ?? NaN));
  const all = [...stops.matchAll(/offset="([\d.]+)%" stop-color="([^"]*)"/g)].map(
    ([, offset, colour]): [number, string] => [
      Math.min(1, Math.max(0, Number(offset) / 100)),
      colour,
    ],
  );
  const sound = !of.size && all.length > 0 && along.every(Number.isFinite);
  return sound ? { id, shading: { along, stops: all, at } } : null;
}

/** A shape by what is said of it; nothing where something is said that is not known here. */
function shape(said: string, at: Matrix): Step | null {
  const step: Step = {
    at,
    outline: '',
    named: false,
    fill: '#000000',
    rule: 'nonzero',
    stroke: null,
  };
  const line: Stroke = {
    colour: 'none',
    width: 1,
    cap: 'butt',
    join: 'miter',
    miter: 4,
    dash: [],
    from: 0,
  };
  for (const [, name, value] of said.matchAll(/ ([a-z-]+)="([^"]*)"/g)) {
    const colour = value === 'none' ? null : /^#[0-9a-f]+$/.test(value) ? value : undefined;
    switch (name) {
      case 'd':
        step.outline = value;
        break;
      case 'fill': {
        const named = /^url\(#([^)]+)\)$/.exec(value)?.[1];
        if (colour === undefined && !named) return null;
        step.fill = named ?? colour ?? null;
        step.shades = !!named;
        break;
      }
      case 'fill-rule':
        step.rule = value === 'evenodd' ? 'evenodd' : 'nonzero';
        break;
      case 'transform': {
        const by_ = transformed(value);
        if (!by_) return null;
        step.at = by(at, by_);
        break;
      }
      case 'stroke':
        if (colour === undefined) return null;
        line.colour = colour ?? 'none';
        break;
      case 'stroke-width':
        line.width = Number(value);
        break;
      case 'stroke-linecap':
        line.cap = value as CanvasLineCap;
        break;
      case 'stroke-linejoin':
        line.join = value as CanvasLineJoin;
        break;
      case 'stroke-miterlimit':
        line.miter = Number(value);
        break;
      case 'stroke-dasharray':
        line.dash = numbers(value);
        break;
      case 'stroke-dashoffset':
        line.from = Number(value);
        break;
      default:
        return null;
    }
  }
  if (line.colour !== 'none') step.stroke = line;
  return step;
}

interface Page {
  steps: Step[];
  outlines: Map<string, string>;
  shadings: Map<string, Shading>;
}

/** What is to be put down, in its order, with the outlines and the shadings that have names; nothing where the page has anything else on it. */
function read(svg: string): Page | null {
  const steps: Step[] = [];
  const outlines = new Map<string, string>();
  const shadings = new Map<string, Shading>();
  const within: Matrix[] = [[1, 0, 0, 1, 0, 0]];
  let end = 0;
  for (const part of svg.matchAll(PART)) {
    // Something stands between this and the last that is not known.
    if (part.index !== end) return null;
    end += part[0].length;
    const [, symbol, steps_, letter, x, y, fill, said, kind, list, closed, shades, about, stops] =
      part;
    const at = within[within.length - 1];
    if (letter) {
      steps.push({
        at: by(at, [1, 0, 0, 1, Number(x), Number(y)]),
        outline: letter,
        named: true,
        fill,
        rule: 'nonzero',
        stroke: null,
      });
    } else if (symbol) outlines.set(symbol, steps_);
    else if (said) {
      const one = shape(said, at);
      if (!one) return null;
      steps.push(one);
    } else if (shades) {
      const one = shading(shades, about, stops ?? '');
      // One that is as another comes after that.
      const as = one?.as === undefined ? one?.shading : shadings.get(one.as);
      if (!one || !as) return null;
      shadings.set(one.id, { ...as, at: one.as ? by(one.shading.at, as.at) : as.at });
    } else if (closed) within.pop();
    else if (part[0].startsWith('<g')) {
      const by_ = moved(kind, list ?? '');
      if (!by_) return null;
      within.push(by(at, by_));
    }
  }
  if (end !== svg.length || within.length !== 1) return null;
  if (steps.some((s) => s.named && !outlines.has(s.outline))) return null;
  if (steps.some((s) => s.shades && !shadings.has(s.fill ?? ''))) return null;
  return { steps, outlines, shadings };
}

/** The outlines of letters that were read, by their names, which say what they are: the same letter has the same name on every page. */
const letters = new Map<string, Path2D>();
/** So many are kept: every letter of many fonts. */
const MOST = 5000;

/**
 * What draws a page on a canvas that has the size it is to have there;
 * nothing where the page has something on it that is not known here.
 */
export function painted(svg: string): ((context: CanvasRenderingContext2D) => void) | null {
  const wide = Number(/^<svg viewBox="0 0 ([\d.]+) /.exec(svg)?.[1]);
  const page = wide ? read(svg) : null;
  return page && ((context) => paint(page, context, context.canvas.width / wide));
}

/**
 * Fills an outline with a shading. A canvas has its shadings in the measure
 * that it draws in: so it is had to draw in that of the shading, and the
 * outline is put into it.
 */
function shade(
  context: CanvasRenderingContext2D,
  path: Path2D,
  rule: CanvasFillRule,
  { along, stops, at: own }: Shading,
  at: Matrix,
) {
  const into = back(own);
  if (!into) return;
  const [a, b, c, d, e, f] = into;
  const within = new Path2D();
  within.addPath(path, { a, b, c, d, e, f });
  const [x, y, third, fourth, fifth, sixth] = along;
  const colours =
    along.length === 4
      ? context.createLinearGradient(x, y, third, fourth)
      : context.createRadialGradient(fourth, fifth, sixth, x, y, third);
  for (const [offset, colour] of stops) colours.addColorStop(offset, colour);
  context.setTransform(...by(at, own));
  context.fillStyle = colours;
  context.fill(within, rule);
}

function paint(page: Page, context: CanvasRenderingContext2D, scale: number) {
  if (letters.size > MOST) letters.clear();
  for (const { at, outline, named, fill, shades, rule, stroke } of page.steps) {
    let path = named ? letters.get(outline) : undefined;
    if (!path) {
      path = new Path2D(named ? page.outlines.get(outline) : outline);
      if (named) letters.set(outline, path);
    }
    const here = by([scale, 0, 0, scale, 0, 0], at);
    const shading = shades && fill ? page.shadings.get(fill) : undefined;
    if (shading) shade(context, path, rule, shading, here);
    context.setTransform(...here);
    if (fill && !shading) {
      context.fillStyle = fill;
      context.fill(path, rule);
    }
    if (stroke) {
      context.strokeStyle = stroke.colour;
      context.lineWidth = stroke.width;
      context.lineCap = stroke.cap;
      context.lineJoin = stroke.join;
      context.miterLimit = stroke.miter;
      context.setLineDash(stroke.dash);
      context.lineDashOffset = stroke.from;
      context.stroke(path);
    }
  }
  context.setTransform(1, 0, 0, 1, 0, 0);
}
