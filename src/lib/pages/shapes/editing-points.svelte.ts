/**
 * The points of a shape, changed on the page: *Edit points*, of a box that is cut to a shape or of an image that is.
 * They are shown over it (`Points.svelte`); a drag moves the point that is held, with the others that are chosen, or a
 * handle of one; a double click makes a point a corner or smooth; a click on the line puts a point there; and Delete
 * takes the chosen ones away. Escape ends it, and so does a press elsewhere on the pages. What is done to them is in
 * `runs.ts`. Each is one step of undo.
 *
 * A shape that was no more than square or round is made of points as something is done to them, and not before. The box
 * is as large as its shape reaches, wherever the points are moved. An image stays where it is, and so its points stay
 * within it.
 *
 * The two ends of a straight line are always there while it is taken, as another box has its corners.
 */

import type { Shape, ShapeAt, ShapePoint } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { keyOf as letterOf } from '$lib/shell/keys.svelte';
import type { Taken } from '../adjusting';
import type { Adjusting } from '../adjusting.svelte';
import { STEPS_OF_LINE } from '../adding/adding';
import type { Rect } from '../drawn-boxes';
import { canMove, STILL, type Moving } from '../moving/moving.svelte';
import type { Pages } from '../pages.svelte';
import type { Taking } from '../taking.svelte';
import { isPictureBox, stepOf, type Way } from '../ways';
import {
  boxed,
  endsOf,
  handled,
  inSteps,
  keyOf,
  movedBy,
  placed,
  roomOf,
  saidIn,
  turnedOver,
  without,
  withPoint,
  type PointOf,
  type Runs,
} from './runs';

/** What has the points that are shown, where it stands before it is turned. */
export interface Cut {
  way: Way;
  rect: Rect;
  turn: number;
  shape: Shape;
  /** The room that its points are parts of, and they where they stand. */
  room: Rect;
  runs: Runs;
  /** How thick its line is, where it is one. */
  thick: number;
  /** It is an image, which stays where it is. */
  isImage: boolean;
}

/** What is held by the pointer. */
export type Hold =
  { what: 'point'; of: PointOf } | { what: 'handle'; of: PointOf; side: 'in' | 'out' };

/** What is held, from where, and what it has made of the points: nothing before it is dragged. */
interface Held {
  hold: Hold;
  /** As it was when it was pressed, with the point in it that was put there by that (`isNew`). */
  cut: Cut;
  isNew: boolean;
  /** Where it stands, and where the pointer was as it was pressed. */
  from: ShapeAt;
  at: { x: number; y: number };
  scale: number;
  now: Runs | null;
}

const NONE: ReadonlySet<string> = new Set();

/**
 * What is taken, where it is cut to a shape that its points can be shown of: a box that is seen by its ground or its
 * line, or an image that is cut to something. Nothing of anything else.
 */
export function cutOf(now: Taken | null): Cut | null {
  const { way, there, told } = now ?? {};
  const look = told?.look as Readonly<Record<string, unknown>> | undefined;
  if (!way || !there?.box || !look) return null;
  const shape = (look.shape ?? 'square') as Shape;
  const number = (name: string) => (typeof look[name] === 'number' ? look[name] : 0);
  const { box, thing } = there;
  if (stepOf(way) === 'thing' && thing?.kind === 'picture') {
    // One that a box shows by itself is cut by that; and in a box that is turned it is not where it is told of.
    if (shape === 'square' || isPictureBox(box) || box.turn) return null;
    const { x, y, width, height, turn = 0 } = thing;
    const rect = { x, y, width, height };
    return {
      way,
      rect,
      turn,
      shape,
      room: rect,
      runs: placed(shape, rect),
      thick: 0,
      isImage: true,
    };
  }
  if (stepOf(way) !== 'box' || !canMove(box)) return null;
  const isImage = isPictureBox(box);
  if (shape === 'square' && (isImage || !(box.ground || box.border))) return null;
  const { x, y, width, height, turn = 0 } = box;
  const [rect, thick] = [{ x, y, width, height }, number('borderWidth')];
  const room = roomOf(shape, rect, thick);
  const runs = placed(shape, room, number('corners'));
  return { way, rect, turn, shape, room, runs, thick, isImage };
}

export class EditingPoints {
  readonly #project: Project;
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #moving: Moving;

  /** Which time something was taken it is that was asked to have its points shown: taken again it has them no more. */
  #of = $state.raw(-1);
  #chosen = $state.raw<ReadonlySet<string>>(NONE);
  #held = $state.raw<Held | null>(null);
  /** What was made of them last, until the pages have it. */
  #ahead = $state.raw<{ runs: Runs; said: number } | null>(null);
  #swallow = false;

  constructor(
    project: Project,
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    moving: Moving,
  ) {
    this.#project = project;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#moving = moving;
  }

  readonly #taken = $derived.by(() => cutOf(this.#adjusting.now));
  /** The points are being edited. */
  readonly on = $derived.by(() => !!this.#taken && this.#of === this.#taking.takes);

  /** What has its points shown: what is edited, or a straight line that is taken. */
  readonly cut = $derived.by((): Cut | null => {
    const taken = this.#taken;
    return taken && (this.on || endsOf(taken.shape)) ? taken : null;
  });
  /** The points as they are, or as they come to be by what is done to them. */
  readonly runs = $derived.by((): Runs => {
    const [held, ahead] = [this.#held, this.#ahead];
    if (held?.now || held?.isNew) return held.now ?? held.cut.runs;
    const waits =
      ahead && (this.#pages.madeWith < ahead.said || this.#taking.seen !== this.#pages.pages);
    return waits && ahead.said === this.#project.pagesChanged ? ahead.runs : (this.cut?.runs ?? []);
  });
  /** Those that are chosen, by their keys. */
  readonly chosen = $derived.by(() => (this.on ? this.#chosen : NONE));
  /** Something is being dragged. */
  readonly dragging = $derived.by(() => !!this.#held?.now);

  // ---- begun and ended ----

  /** Whether the points of what is taken can be edited. */
  get can(): boolean {
    return !!this.#taken;
  }
  /** They are, or are no more. */
  edit(on: boolean) {
    this.#end();
    this.#chosen = NONE;
    this.#of = on && this.#taken ? this.#taking.takes : -1;
  }

  // ---- by the pointer ----

  /** Where the pointer is, told as if nothing were turned, from where it was pressed. */
  #to(event: PointerEvent, { from, at, scale, cut }: Held): ShapeAt {
    const [dx, dy] = [(event.clientX - at.x) / scale, (event.clientY - at.y) / scale];
    const a = (-cut.turn * Math.PI) / 180;
    return {
      x: from.x + dx * Math.cos(a) - dy * Math.sin(a),
      y: from.y + dx * Math.sin(a) + dy * Math.cos(a),
    };
  }

  /** A point or a handle is pressed; `scale` is how many pixels a point of the page is. With Shift a point is chosen besides the others, or no more. */
  press(event: PointerEvent, hold: Hold, scale: number) {
    const cut = this.cut;
    const point = this.runs[hold.of.run]?.points[hold.of.nth];
    const from = hold.what === 'point' ? point : point?.[hold.side];
    if (event.button !== 0 || !cut || !from) return;
    event.preventDefault();
    event.stopPropagation();
    if (hold.what === 'point' && this.on) {
      const key = keyOf(hold.of);
      if (event.shiftKey) {
        const chosen = new Set(this.#chosen);
        if (!chosen.delete(key)) chosen.add(key);
        this.#chosen = chosen;
      } else if (!this.#chosen.has(key)) this.#chosen = new Set([key]);
    }
    this.#hold(event, { hold, cut: { ...cut, runs: this.runs }, isNew: false, from, scale });
  }

  /** The line is pressed: a point is put there, so far on the way from the point before, and is held. It is one step of undo with where it is dragged to. */
  put(event: PointerEvent, { run, nth }: PointOf, t: number, scale: number) {
    if (event.button !== 0 || !this.on || !this.cut) return;
    event.preventDefault();
    event.stopPropagation();
    const of = { run, nth: nth + 1 };
    const runs = withPoint(this.runs, { run, nth }, t);
    this.#chosen = new Set([keyOf(of)]);
    const [cut, from] = [{ ...this.cut, runs }, runs[run].points[of.nth]];
    this.#hold(event, { hold: { what: 'point', of }, cut, isNew: true, from, scale });
  }

  #hold(event: PointerEvent, held: Omit<Held, 'at' | 'now'>) {
    this.#end();
    this.#held = { ...held, at: { x: event.clientX, y: event.clientY }, now: null };
    window.addEventListener('pointermove', this.#move, true);
    window.addEventListener('pointerup', this.#up, true);
    window.addEventListener('pointercancel', this.#cancel, true);
  }

  #move = (event: PointerEvent) => {
    const held = this.#held;
    if (!held) return;
    const { hold, cut, from, at } = held;
    if (!held.now && Math.hypot(event.clientX - at.x, event.clientY - at.y) < STILL) return;
    event.preventDefault();
    let to = this.#to(event, held);
    const { run, nth } = hold.of;
    if (cut.isImage) to = within(to, cut.rect);
    if (hold.what === 'handle') {
      this.#held = { ...held, now: handled(cut.runs, hold.of, hold.side, to, event.altKey) };
      return;
    }
    // The end of a line keeps to steps about the other end, as where it was drawn.
    const other = event.shiftKey && endsOf(cut.shape) ? cut.runs[run].points[1 - nth] : null;
    if (other) to = inSteps(other, to, STEPS_OF_LINE);
    const key = keyOf(hold.of);
    const which = this.#chosen.has(key) && this.on ? this.#chosen : new Set([key]);
    const now = movedBy(cut.runs, which, to.x - from.x, to.y - from.y);
    this.#held = { ...held, now: cut.isImage ? kept(now, cut.rect) : now };
  };

  #up = () => {
    const held = this.#held;
    this.#swallowed();
    this.#end();
    if (held?.now || held?.isNew) this.#say(held.cut, held.now ?? held.cut.runs);
  };

  #cancel = () => this.#end();

  /** The click that a press and the letting go make is none on the page. */
  #swallowed() {
    this.#swallow = true;
    setTimeout(() => (this.#swallow = false), 0);
  }
  /** Whether a click is the end of a press on a point, and is none. */
  swallowed(): boolean {
    const was = this.#swallow;
    this.#swallow = false;
    return was;
  }

  #end() {
    this.#held = null;
    window.removeEventListener('pointermove', this.#move, true);
    window.removeEventListener('pointerup', this.#up, true);
    window.removeEventListener('pointercancel', this.#cancel, true);
  }
  /** The view is no longer shown. */
  destroy() {
    this.#end();
  }

  /** A point is made smooth, or a corner. */
  turnOver(of: PointOf) {
    if (this.on && this.cut) this.#say(this.cut, turnedOver(this.runs, of));
  }

  // ---- by the keys ----

  /** A key is pressed while they are edited; whether it was for them. */
  key(event: KeyboardEvent): boolean {
    if (this.#held?.now && event.key === 'Escape') {
      this.#swallowed();
      this.#end();
      return true;
    }
    if (!this.on) return false;
    if (event.key === 'Escape' || event.key === 'Enter') this.edit(false);
    else if (event.key === 'Delete' || event.key === 'Backspace') this.#takeAway();
    else if ((event.ctrlKey || event.metaKey) && letterOf(event) === 'a')
      this.#chosen = new Set(
        this.runs.flatMap((one, run) => one.points.map((_, nth) => keyOf({ run, nth }))),
      );
    else return false;
    return true;
  }

  #takeAway() {
    const cut = this.cut;
    if (!cut || !this.#chosen.size) return;
    const left = without(this.runs, this.#chosen);
    const count = (runs: Runs) => runs.reduce((all, { points }) => all + points.length, 0);
    if (count(left) === count(this.runs)) return;
    this.#chosen = NONE;
    this.#say(cut, left);
  }

  // ---- said ----

  /** What is taken is cut to these points, and its box made as large as they reach: one step of undo. */
  #say(cut: Cut, runs: Runs) {
    if (cut.isImage && stepOf(cut.way) === 'thing') {
      const dial = this.#adjusting.dialOf('shape');
      if (dial) this.#adjusting.fix(saidIn(runs, cut.rect), dial);
    } else if (cut.isImage) this.#adjusting.sayOfBox({ shape: saidIn(runs, cut.rect) });
    else {
      const thing = this.#moving.thingOf(cut.way);
      const now = boxed(runs, cut.thick, { was: cut.rect, turn: cut.turn });
      if (!thing || !now) return;
      void this.#moving.stand([{ thing, to: now.rect }], undefined, { shape: now.shape });
    }
    this.#ahead = { runs, said: this.#project.pagesChanged };
  }
}

const within = ({ x, y }: ShapeAt, room: Rect): ShapeAt => ({
  x: Math.min(room.x + room.width, Math.max(room.x, x)),
  y: Math.min(room.y + room.height, Math.max(room.y, y)),
});

/** Points brought within a room, each with its handles as they were from it. */
const kept = (runs: Runs, room: Rect) =>
  runs.map((run) => ({
    ...run,
    points: run.points.map((p): ShapePoint => {
      const at = within(p, room);
      const by = (h: ShapeAt) => ({ x: h.x + at.x - p.x, y: h.y + at.y - p.y });
      return { ...at, ...(p.in ? { in: by(p.in) } : {}), ...(p.out ? { out: by(p.out) } : {}) };
    }),
  }));
