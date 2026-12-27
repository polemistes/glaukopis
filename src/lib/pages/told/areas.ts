/**
 * Where on a page something stands that is told of: what was adjusted by hand,
 * outlined while it is pointed at in the list, and what a mark is beside, a box
 * that is full or the place where a rule is broken. Plain functions over the
 * map of a page, tested on their own.
 */

import type { MapBox, MapLine, MapThing, PageMap, Step, TextPlace, Trouble } from '$lib/api/pages';
import type { Adjusted } from '$lib/project/model/changing/designs';
import { sameWay } from '$lib/project/model/spots';
import { isInStep } from '../in-step/in-step';
import type { Laid } from '../laid';
import { samePlace } from '../under';
import type { Area } from '../ways';

/** The least part of a page that has all of some parts in it; nothing of none. */
export function around(all: readonly Area[]): Area | null {
  if (!all.length) return null;
  const [left, top] = [Math.min(...all.map((a) => a.x)), Math.min(...all.map((a) => a.y))];
  const right = Math.max(...all.map((a) => a.x + a.width));
  const foot = Math.max(...all.map((a) => a.y + a.height));
  return { x: left, y: top, width: right - left, height: foot - top };
}

/** Every thing on a page with the box it stands in, in their order. */
const thingsOf = (map: PageMap): { box: MapBox; thing: MapThing }[] =>
  map.boxes.flatMap((box) => box.things.map((thing) => ({ box, thing })));

/** The number of the paragraph of a place that is one, which is all its way. */
const blockOf = (steps: readonly Step[]): number | null => {
  const [one] = steps;
  return steps.length === 1 && typeof one === 'object' && 'block' in one ? one.block : null;
};

/** Whether a place is from one to another, both with it. */
function isBetween(steps: readonly Step[], from: readonly Step[], to: readonly Step[]): boolean {
  if (sameWay(steps, from) || sameWay(steps, to)) return true;
  const [n, a, b] = [blockOf(steps), blockOf(from), blockOf(to)];
  return n !== null && a !== null && b !== null && a <= n && n <= b;
}

/** A line as a part of its page. */
const lineArea = (line: MapLine): Area => ({
  x: line.x,
  y: line.y,
  width: line.width,
  height: line.height,
});

/** Where the words of a line stand that came from a stretch of its text, a part of the page for each line. */
function wordsArea(line: MapLine, from: number, to: number): Area | null {
  const words = line.words.filter(([, , a, b]) => a < to && b > from);
  if (!words.length) return null;
  const left = Math.min(...words.map((w) => w[0]));
  const right = Math.max(...words.map((w) => w[0] + w[1]));
  return { x: left, y: line.y, width: right - left, height: line.height };
}

/** The line that has the middle of a stretch of its text. */
function lineOf(lines: readonly MapLine[], from: number, to: number): MapLine | undefined {
  const middle = (from + to) / 2;
  return lines.find((line) => {
    const own = line.words.filter(([, , a, b]) => b > a);
    if (!own.length) return false;
    const [first, last] = [Math.min(...own.map((w) => w[2])), Math.max(...own.map((w) => w[3]))];
    return first <= middle && middle <= last;
  });
}

/** The space after a place in a line: from the word before it to the one after; nothing where none is there. */
function spaceArea(line: MapLine, at: number): Area | null {
  const i = line.words.findIndex(([, , a, b]) => b <= at + 1 && b >= at && a < b);
  const next = line.words[i + 1];
  if (i < 0 || !next) return null;
  const left = line.words[i][0] + line.words[i][1];
  return { x: left, y: line.y, width: Math.max(1, next[0] - left), height: line.height };
}

/** Where on a page what was adjusted by hand stands; nothing where it does not stand there. */
export function adjustedArea(
  map: PageMap,
  page: { width: number; height: number },
  one: Adjusted,
): Area | null {
  if (one.on === 'page') return { x: 0, y: 0, width: page.width, height: page.height };
  if (one.on === 'box') return map.boxes.find((box) => box.name === one.box) ?? null;
  // Two texts in step all through: the boxes of both on the page.
  if (isInStep(one))
    return around(
      map.boxes.filter(
        (box) =>
          box.carries === 'element' && (box.said === one.element || box.said === one.said.with),
      ),
    );
  const from = one.from;
  if (!from) return null;
  const ofIt = (thing: MapThing) => thing.place.element === one.element;
  const all = thingsOf(map)
    .map(({ thing }) => thing)
    .filter(ofIt);
  switch (one.on) {
    case 'picture':
    case 'table':
      return around(all.filter((thing) => sameWay(thing.place.steps, from.steps)));
    case 'paragraph': {
      const to = one.to?.steps ?? from.steps;
      return around(
        all.filter(
          (thing) => thing.kind !== 'picture' && isBetween(thing.place.steps, from.steps, to),
        ),
      );
    }
    default: {
      const lines = all
        .filter((thing) => sameWay(thing.place.steps, from.steps))
        .flatMap((thing) => thing.lines ?? []);
      const sameText = one.to && sameWay(one.to.steps, from.steps);
      const to = sameText ? one.to!.at : one.on === 'space' ? from.at + 1 : Number.MAX_SAFE_INTEGER;
      if (one.on === 'line') {
        const line = lineOf(lines, from.at, Math.min(to, from.at + 400));
        return line ? lineArea(line) : null;
      }
      if (one.on === 'space')
        return lines.map((line) => spaceArea(line, from.at)).find((a) => a) ?? null;
      return around(lines.flatMap((line) => wordsArea(line, from.at, to) ?? []));
    }
  }
}

/** The things of a page that are of a place, in their order. */
const thingsAt = (map: PageMap, place: TextPlace): MapThing[] =>
  thingsOf(map)
    .map(({ thing }) => thing)
    .filter((thing) => samePlace(thing.place, place));

/** The running text of a page: the box that carries it. */
const runningBox = (map: PageMap) => map.boxes.find((box) => box.carries === 'text');

/** How large the mark is of the running text that has no box, in points, where it would begin. */
const NO_BOX = { width: 120, height: 14 };

/** So many lines at the head or the foot of a page are marked of a paragraph that has too few there. */
const AT_MOST = 3;

/** Where on a page what is told of stands: the box that is full, the heading or the lines that are left alone; nothing where that is not on the page. */
export function troubleArea(map: PageMap, trouble: Trouble): Area | null {
  if (trouble.kind === 'over') {
    // The running text where neither this page nor one after it has a box for it: the mark stands where it would begin.
    if (!trouble.box && map.margins) {
      const left = map.left ? map.margins.outer : map.margins.inner;
      return { x: left, y: map.margins.top, width: NO_BOX.width, height: NO_BOX.height };
    }
    return map.boxes.find((box) => box.name === trouble.box) ?? null;
  }
  if (trouble.kind === 'past' || trouble.kind === 'covered')
    return around(thingsAt(map, trouble.place));
  if (trouble.kind !== 'broken') return null;
  const things = thingsAt(map, trouble.place);
  const lines = things.flatMap((thing) => thing.lines ?? []);
  switch (trouble.rule) {
    case 'heading':
    case 'divided':
      return around(things);
    case 'foot':
      return around(lines.slice(-AT_MOST).map(lineArea));
    case 'head':
    case 'end':
      return around(lines.slice(0, AT_MOST).map(lineArea));
    case 'later': {
      // What had no room is not on the page: the mark stands at the foot of its text.
      const box = runningBox(map);
      if (!box) return null;
      const last = box.things.at(-1);
      const foot = last ? last.y + last.height : box.y + box.height;
      return { x: box.x, y: foot - 2, width: box.width, height: 2 };
    }
  }
}

/** So wide the words are that are told beside a place, in pixels; and so far from what they are beside, or under. */
export const WIDE = 280;
const APART = 26;
const UNDER = 6;

/**
 * Where the words stand that are told of an area of a page (from nought), as the pages are laid: beside it at the right
 * where there is room, else at the left; and under it where there is room at neither.
 */
export function wordsAt(
  { lefts, tops, width }: Pick<Laid, 'lefts' | 'tops' | 'width'>,
  page: number,
  area: Area,
  scale: number,
): { left: number; top: number } {
  const [from, top] = [lefts[page] + area.x * scale, tops[page] + area.y * scale];
  const [right, left] = [from + area.width * scale + APART, from - APART - WIDE];
  if (right + WIDE <= width) return { left: right, top };
  if (left >= 0) return { left, top };
  const under = Math.max(0, Math.min(from, width - WIDE));
  return { left: under, top: top + area.height * scale + UNDER };
}
