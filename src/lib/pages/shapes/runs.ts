/**
 * What a shape that is drawn is made of: runs of points, closed or open, each point with the handles of the curves
 * that come to it and leave it (`ShapeRun` in `api/pages.ts`). Plain functions, tested on their own: a shape as such
 * runs, its room and the points in it, the line it goes along, and what is done to its points.
 *
 * A design says the points in parts of the room of what is cut, so that the shape follows that whatever size it is
 * given. Here they are worked with where they stand on the page, in points, as if nothing were turned: a line that
 * lies flat has no height that its points could be a part of.
 */

import type { Shape, ShapeAt, ShapePoint, ShapeRun } from '$lib/api/pages';

/** A part of a page, in points from its top left corner. */
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type Runs = readonly ShapeRun[];

/** A point of a shape, by the run that it is in and its number there. */
export interface PointOf {
  run: number;
  nth: number;
}
export const keyOf = ({ run, nth }: PointOf) => `${run}:${nth}`;

/** A stretch from one point to the next, by its four points as a curve. */
type Stretch = readonly [ShapeAt, ShapeAt, ShapeAt, ShapeAt];

const at = ({ x, y }: ShapeAt): ShapeAt => ({ x, y });
const isSame = (a: ShapeAt, b: ShapeAt) => a.x === b.x && a.y === b.y;
const between = (a: ShapeAt, b: ShapeAt) => Math.hypot(b.x - a.x, b.y - a.y);

/** The runs of a shape that is made of them; nothing of a square and a round one. */
export const runsIn = (shape: Shape | undefined | null): Runs | null =>
  shape && typeof shape === 'object' ? shape.runs : null;

/** Whether something lies within a run: it is closed, and more than there and back. */
const hasRoom = ({ open, points }: ShapeRun) =>
  !open && (points.length > 2 || (points.length === 2 && points.some((p) => p.in || p.out)));

/** Whether a shape is a line, with nothing within it. */
export const isOpen = (shape: Shape | undefined | null): boolean => {
  const runs = runsIn(shape);
  return !!runs && !runs.some(hasRoom);
};

/** The two ends of a shape that is one straight line; nothing of any other. */
export function endsOf(shape: Shape | undefined | null): [ShapePoint, ShapePoint] | null {
  const [run, ...more] = runsIn(shape) ?? [];
  if (!run?.open || more.length || run.points.length !== 2) return null;
  const [a, b] = run.points;
  return a.out || b.in ? null : [a, b];
}

// ---- where the points stand ----

/** Every position of some runs made another. */
const mapped = (runs: Runs, to: (p: ShapeAt) => ShapeAt): ShapeRun[] =>
  runs.map(({ open, points }) => ({
    ...(open ? { open } : {}),
    points: points.map((p) => ({
      ...to(p),
      ...(p.in ? { in: to(p.in) } : {}),
      ...(p.out ? { out: to(p.out) } : {}),
    })),
  }));

/** The room that the points of a shape are parts of: a line is drawn along the middle of itself, so thick, within its box. */
export function roomOf(shape: Shape, { x, y, width, height }: Rect, thick: number): Rect {
  const half = isOpen(shape) ? thick / 2 : 0;
  return {
    x: x + half,
    y: y + half,
    width: Math.max(0, width - 2 * half),
    height: Math.max(0, height - 2 * half),
  };
}

/** So far from a corner the handles of a quarter of a circle are, in parts of how far it is round. */
const ROUND = 0.551_784;

/** A square as runs, with corners so round. */
function squareIn({ width: w, height: h }: Rect, corners: number): ShapeRun {
  const r = Math.max(0, Math.min(corners, w / 2, h / 2));
  if (!r || !w || !h)
    return {
      points: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
    };
  const [a, b] = [r / w, r / h];
  const [c, d] = [a * (1 - ROUND), b * (1 - ROUND)];
  const points: ShapePoint[] = [
    { x: a, y: 0, in: { x: c, y: 0 } },
    { x: 1 - a, y: 0, out: { x: 1 - c, y: 0 } },
    { x: 1, y: b, in: { x: 1, y: d } },
    { x: 1, y: 1 - b, out: { x: 1, y: 1 - d } },
    { x: 1 - a, y: 1, in: { x: 1 - c, y: 1 } },
    { x: a, y: 1, out: { x: c, y: 1 } },
    { x: 0, y: 1 - b, in: { x: 0, y: 1 - d } },
    { x: 0, y: b, out: { x: 0, y: d } },
  ];
  return { points };
}

/** A round one, as four curves. */
function roundOne(): ShapeRun {
  const by = ROUND / 2;
  const point = (x: number, y: number, dx: number, dy: number): ShapePoint => ({
    ...{ x, y },
    in: { x: x - dx * by, y: y - dy * by },
    out: { x: x + dx * by, y: y + dy * by },
  });
  return {
    points: [point(0.5, 0, 1, 0), point(1, 0.5, 0, 1), point(0.5, 1, -1, 0), point(0, 0.5, 0, -1)],
  };
}

/** Any shape as runs, where it stands in a room: a square has corners so round. */
export function placed(shape: Shape, room: Rect, corners = 0): ShapeRun[] {
  const runs = runsIn(shape) ?? [shape === 'round' ? roundOne() : squareIn(room, corners)];
  return mapped(runs, ({ x, y }) => ({ x: room.x + x * room.width, y: room.y + y * room.height }));
}

/** The values between nought and one where a coordinate of a curve turns. */
function turns(a: number, b: number, c: number, d: number): number[] {
  const alpha = -a + 3 * b - 3 * c + d;
  const beta = 2 * (a - 2 * b + c);
  const gamma = b - a;
  const most = Math.max(Math.abs(alpha), Math.abs(beta), Math.abs(gamma));
  if (!most) return [];
  if (Math.abs(alpha) <= most * 1e-12) return beta ? [-gamma / beta] : [];
  const root = Math.sqrt(beta * beta - 4 * alpha * gamma);
  return [(-beta + root) / (2 * alpha), (-beta - root) / (2 * alpha)];
}

/** What the lines and curves of some runs reach, and not their handles; nothing where there is no point. */
export function reachOf(runs: Runs): Rect | null {
  const all: ShapeAt[] = runs.flatMap((run) => run.points);
  for (const run of runs)
    for (const stretch of stretchesOf(run)) {
      const [a, b, c, d] = stretch;
      const at = [...turns(a.x, b.x, c.x, d.x), ...turns(a.y, b.y, c.y, d.y)];
      all.push(...at.filter((t) => t > 0 && t < 1).map((t) => along(stretch, t)));
    }
  if (!all.length) return null;
  const [xs, ys] = [all.map((p) => p.x), all.map((p) => p.y)];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

const rounded = (part: number) => Math.round(part * 1e5) / 1e5;

/** Some runs that stand on a page as a design says them, in parts of a room. */
export const saidIn = (runs: Runs, room: Rect): { runs: ShapeRun[] } => ({
  runs: mapped(runs, ({ x, y }) => ({
    x: room.width > 0 ? rounded((x - room.x) / room.width) : 0,
    y: room.height > 0 ? rounded((y - room.y) / room.height) : 0,
  })),
});

/**
 * The box that some runs fill, and the shape that they are in it: as large as they reach, and with the room of the line
 * where they are one, so thick. What is turned about its middle (`was`, so many degrees) stays where it is seen, though
 * the box has another middle then.
 */
export function boxed(
  runs: Runs,
  thick: number,
  { was, turn = 0 }: { was?: Rect; turn?: number } = {},
): { rect: Rect; shape: { runs: ShapeRun[] } } | null {
  const reach = reachOf(runs);
  if (!reach) return null;
  const shape = saidIn(runs, reach);
  const half = isOpen(shape) ? thick / 2 : 0;
  const rect = {
    x: reach.x - half,
    y: reach.y - half,
    width: reach.width + 2 * half,
    height: reach.height + 2 * half,
  };
  if (was && turn) {
    const a = (turn * Math.PI) / 180;
    const middle = { x: was.x + was.width / 2, y: was.y + was.height / 2 };
    const [dx, dy] = [rect.x + rect.width / 2 - middle.x, rect.y + rect.height / 2 - middle.y];
    rect.x += dx * Math.cos(a) - dy * Math.sin(a) - dx;
    rect.y += dx * Math.sin(a) + dy * Math.cos(a) - dy;
  }
  return { rect, shape };
}

// ---- the line it goes along ----

/** From one point to the next, and of what is closed from the last to the first. */
function stretchesOf({ open, points }: ShapeRun): Stretch[] {
  if (points.length < 2) return [];
  return points.slice(0, open ? -1 : undefined).map((a, i) => {
    const b = points[(i + 1) % points.length];
    return [a, a.out ?? a, b.in ?? b, b];
  });
}

/** Where a curve has come so far on its way, from nought to one. */
function along([p, q, r, s]: Stretch, t: number): ShapeAt {
  const u = 1 - t;
  const of = (name: 'x' | 'y') =>
    u * u * u * p[name] + 3 * u * u * t * q[name] + 3 * u * t * t * r[name] + t * t * t * s[name];
  return { x: of('x'), y: of('y') };
}

/** Some runs as the path of an SVG, each position made another by `to`. */
export function pathOf(runs: Runs, to: (p: ShapeAt) => ShapeAt = at): string {
  const said = (p: ShapeAt) => {
    const { x, y } = to(p);
    return `${rounded(x)} ${rounded(y)}`;
  };
  return runs
    .filter((run) => run.points.length)
    .map((run) => {
      const lines = stretchesOf(run).map(([a, b, c, d]) =>
        b === a && c === d ? `L${said(d)}` : `C${said(b)} ${said(c)} ${said(d)}`,
      );
      return `M${said(run.points[0])}${lines.join('')}${run.open ? '' : 'Z'}`;
    })
    .join('');
}

const LOOKED_AT = 48;

/** Where a stretch comes nearest to a point: so far on its way, and so far from it. */
function nearestOn(stretch: Stretch, to: ShapeAt): { t: number; away: number } {
  const [a, b, c, d] = stretch;
  if (b === a && c === d) {
    const [dx, dy] = [d.x - a.x, d.y - a.y];
    const long = dx * dx + dy * dy;
    const t = long ? Math.min(1, Math.max(0, ((to.x - a.x) * dx + (to.y - a.y) * dy) / long)) : 0;
    return { t, away: between(to, { x: a.x + dx * t, y: a.y + dy * t }) };
  }
  const away = (t: number) => between(to, along(stretch, t));
  let best = 0;
  for (let n = 1; n <= LOOKED_AT; n++) if (away(n / LOOKED_AT) < away(best)) best = n / LOOKED_AT;
  let [low, high] = [Math.max(0, best - 1 / LOOKED_AT), Math.min(1, best + 1 / LOOKED_AT)];
  for (let n = 0; n < 24; n++) {
    const [one, two] = [low + (high - low) / 3, high - (high - low) / 3];
    if (away(one) < away(two)) high = two;
    else low = one;
  }
  const t = (low + high) / 2;
  return { t, away: away(t) };
}

/** The stretch of some runs that is nearest to a point, by the point it begins at, how far on its way, and how far from it; nothing where there is none. */
export function nearest(runs: Runs, to: ShapeAt): (PointOf & { t: number; away: number }) | null {
  let found: (PointOf & { t: number; away: number }) | null = null;
  runs.forEach((one, run) =>
    stretchesOf(one).forEach((stretch, nth) => {
      const near = nearestOn(stretch, to);
      if (!found || near.away < found.away) found = { run, nth, ...near };
    }),
  );
  return found;
}

// ---- what is done to the points ----

/** One run made another, the others as they are. */
const inRun = (runs: Runs, run: number, to: (one: ShapeRun) => ShapeRun): ShapeRun[] =>
  runs.map((one, n) => (n === run ? to(one) : one));

/** A handle that stands on its own point is none. */
const plain = ({ x, y, in: before, out }: ShapePoint): ShapePoint => ({
  ...{ x, y },
  ...(before && !isSame(before, { x, y }) ? { in: at(before) } : {}),
  ...(out && !isSame(out, { x, y }) ? { out: at(out) } : {}),
});

/** A point more in the stretch that begins at one, so far on its way: the outline stays as it is. */
export const withPoint = (runs: Runs, { run, nth }: PointOf, t: number): ShapeRun[] =>
  inRun(runs, run, (one) => {
    const stretch = stretchesOf(one)[nth];
    if (!stretch) return one;
    const [p, q, r, s] = stretch;
    const points = [...one.points];
    if (q === p && r === s) {
      points.splice(nth + 1, 0, along(stretch, t));
      return { ...one, points };
    }
    const to = (a: ShapeAt, b: ShapeAt) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const [a, b, c] = [to(p, q), to(q, r), to(r, s)];
    const [d, e] = [to(a, b), to(b, c)];
    const next = (nth + 1) % points.length;
    points[nth] = { ...points[nth], out: a };
    points[next] = { ...points[next], in: c };
    points.splice(nth + 1, 0, { ...to(d, e), in: d, out: e });
    return { ...one, points: points.map(plain) };
  });

/** Whether a curve goes through a point without a corner there: its handles point each their own way along one line. */
export function isSmooth(p: ShapePoint): boolean {
  if (!p.in || !p.out) return false;
  const [ax, ay, bx, by] = [p.in.x - p.x, p.in.y - p.y, p.out.x - p.x, p.out.y - p.y];
  const long = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (!long) return false;
  // What a design says is not more exact than this.
  return (ax * bx + ay * by) / long < 0 && Math.abs(ax * by - ay * bx) / long < 0.01;
}

/** A point is made smooth, with handles along the line from the one before it to the one after it, a third of the way to each; or a corner, where it has any. */
export const turnedOver = (runs: Runs, { run, nth }: PointOf): ShapeRun[] =>
  inRun(runs, run, (one) => {
    const { points, open } = one;
    const p = points[nth];
    if (!p) return one;
    const last = points.length - 1;
    const before = nth > 0 ? points[nth - 1] : open ? undefined : points[last];
    const after = nth < last ? points[nth + 1] : open ? undefined : points[0];
    const [a, b] = [before ?? p, after ?? p];
    const long = between(a, b);
    const isCorner = !p.in && !p.out;
    const [dx, dy] = long ? [(b.x - a.x) / long, (b.y - a.y) / long] : [0, 0];
    const by = (to: ShapeAt | undefined) => (to ? between(p, to) / 3 : 0);
    const now = isCorner
      ? {
          ...at(p),
          in: { x: p.x - dx * by(before), y: p.y - dy * by(before) },
          out: { x: p.x + dx * by(after), y: p.y + dy * by(after) },
        }
      : at(p);
    return { ...one, points: points.map((q, i) => (i === nth ? plain(now) : q)) };
  });

/** Without some points. A run that has too few left for what it was is as it was: nothing would be seen of it. */
export function without(runs: Runs, gone: ReadonlySet<string>): ShapeRun[] {
  return runs.flatMap((one, run) => {
    const points = one.points.filter((_, nth) => !gone.has(keyOf({ run, nth })));
    // Of several runs one may go whole.
    if (!points.length && runs.length > 1) return [];
    const left = { ...one, points };
    return [(one.open ? points.length > 1 : hasRoom(left)) ? left : one];
  });
}

/** Some points moved so far, with their handles. */
export function movedBy(
  runs: Runs,
  which: ReadonlySet<string>,
  dx: number,
  dy: number,
): ShapeRun[] {
  const by = (p: ShapeAt): ShapeAt => ({ x: p.x + dx, y: p.y + dy });
  return runs.map((one, run) => ({
    ...one,
    points: one.points.map((p, nth) =>
      which.has(keyOf({ run, nth }))
        ? { ...by(p), ...(p.in ? { in: by(p.in) } : {}), ...(p.out ? { out: by(p.out) } : {}) }
        : p,
    ),
  }));
}

/** A handle of a point brought to another place. Of a smooth point the other turns with it, as long as it was, unless it is moved alone. */
export const handled = (
  runs: Runs,
  { run, nth }: PointOf,
  side: 'in' | 'out',
  to: ShapeAt,
  alone = false,
): ShapeRun[] =>
  inRun(runs, run, (one) => ({
    ...one,
    points: one.points.map((p, i) => {
      if (i !== nth) return p;
      const other = side === 'in' ? 'out' : 'in';
      const now: ShapePoint = { ...p, [side]: at(to) };
      const long = between(p, to);
      if (!alone && long && isSmooth(p)) {
        const by = between(p, p[other]!) / long;
        now[other] = { x: p.x + (p.x - to.x) * by, y: p.y + (p.y - to.y) * by };
      }
      return now;
    }),
  }));

/** A point kept in steps of so many degrees about another, as far from it as it is. */
export function inSteps(from: ShapeAt, to: ShapeAt, degrees: number): ShapeAt {
  const step = (degrees * Math.PI) / 180;
  const a = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / step) * step;
  const long = between(from, to);
  // Straight across and straight down is just that.
  const near = (n: number) => Math.round(n * 1e6) / 1e6;
  return { x: near(from.x + Math.cos(a) * long), y: near(from.y + Math.sin(a) * long) };
}

/** How far a point is from the line of a shape that stands in a box, as it is before that is turned. */
export const awayFrom = (shape: Shape, box: Rect, to: ShapeAt): number =>
  nearest(placed(shape, box), to)?.away ?? Infinity;
