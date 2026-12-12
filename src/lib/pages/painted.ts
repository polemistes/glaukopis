/**
 * A page drawn straight onto a canvas, read from what the core writes of it.
 * To show it as an image the web view reads each of its letters as an
 * element, some thousands to a page: in WebKitGTK that took a tenth of a
 * second, in which nothing else could be done. Here each outline is read
 * once, however many pages it is on, and put down where its letters stand:
 * a seventh of the time.
 *
 * What is understood is what most pages are made of, letters and shapes in
 * one colour. Anything else on a page, as a picture, and the whole of it is
 * shown as an image instead (`drawn.ts`): nothing is ever left out.
 */

type Matrix = [number, number, number, number, number, number];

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
  fill: string | null;
  rule: CanvasFillRule;
  stroke: Stroke | null;
}

const PART =
  /<symbol id="([^"]+)" overflow="visible"><path d="([^"]*)"\/><\/symbol>|<use xlink:href="#([^"]+)" x="([^"]+)" y="([^"]+)" fill="(#[0-9a-f]+)" fill-rule="nonzero"\/>|<path((?: [a-z-]+="[^"]*")+)\/>|<g(?: transform="(\w+)\(([^)]*)\)")?>|(<\/g>)|<\/?svg[^>]*>|<\/?defs[^>]*>|\s+/g;

const by = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];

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
      case 'fill':
        if (colour === undefined) return null;
        step.fill = colour;
        break;
      case 'fill-rule':
        step.rule = value === 'evenodd' ? 'evenodd' : 'nonzero';
        break;
      case 'transform': {
        const [, kind, list] = /^(\w+)\(([^)]*)\)$/.exec(value) ?? [];
        const by_ = moved(kind, list ?? '');
        if (!kind || !by_) return null;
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

/** What is to be put down, in its order, with the outlines that have names; nothing where the page has anything else on it. */
function read(svg: string): { steps: Step[]; outlines: Map<string, string> } | null {
  const steps: Step[] = [];
  const outlines = new Map<string, string>();
  const within: Matrix[] = [[1, 0, 0, 1, 0, 0]];
  let end = 0;
  for (const part of svg.matchAll(PART)) {
    // Something stands between this and the last that is not known.
    if (part.index !== end) return null;
    end += part[0].length;
    const [, symbol, steps_, letter, x, y, fill, said, kind, list, closed] = part;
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
    } else if (closed) within.pop();
    else if (part[0].startsWith('<g')) {
      const by_ = moved(kind, list ?? '');
      if (!by_) return null;
      within.push(by(at, by_));
    }
  }
  if (end !== svg.length || within.length !== 1) return null;
  if (steps.some((s) => s.named && !outlines.has(s.outline))) return null;
  return { steps, outlines };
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

function paint(
  page: { steps: Step[]; outlines: Map<string, string> },
  context: CanvasRenderingContext2D,
  scale: number,
) {
  if (letters.size > MOST) letters.clear();
  for (const { at, outline, named, fill, rule, stroke } of page.steps) {
    let path = named ? letters.get(outline) : undefined;
    if (!path) {
      path = new Path2D(named ? page.outlines.get(outline) : outline);
      if (named) letters.set(outline, path);
    }
    const [a, b, c, d, x, y] = at;
    context.setTransform(a * scale, b * scale, c * scale, d * scale, x * scale, y * scale);
    if (fill) {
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
