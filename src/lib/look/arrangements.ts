/**
 * Arrangements of a page (record 0153): how a page is divided into frames.
 * Those that come with the program are the core's
 * (`crates/core/src/formats/arrangement.rs`, `Arrangement::given`), made
 * here the same, which a test holds to what the core sends. And what is
 * done to one's own: a frame split across or down, the split it stands in
 * made one frame again, a divide moved, what a frame holds. Pure: no words,
 * nothing reactive.
 */

import type { Arrangement, Frame } from '$lib/api/documents';

/** The ids of those that come with the program, in the order they are offered. */
export const GIVEN = [
  'text',
  'two-columns',
  'three-columns',
  'heading-over-one',
  'heading-over-two',
  'heading-over-three',
  'heading-over-six',
  'picture-beside-words',
  'whole-page',
] as const;

export type GivenId = (typeof GIVEN)[number];

/** A frame that holds something. */
export function holding(holds: Frame['holds']): Frame {
  return {
    split: 'across',
    shares: [],
    parts: [],
    flows: false,
    holds,
    item: null,
    tooMuch: 'runs-on',
    smallest: 0.5,
    stands: 'top',
  };
}

/** A frame split into parts of the given shares. */
function shared(split: Frame['split'], parts: [number, Frame][]): Frame {
  return {
    ...holding('next'),
    split,
    shares: parts.map(([s]) => s),
    parts: parts.map(([, f]) => f),
  };
}

const even = (split: Frame['split'], parts: Frame[]) =>
  shared(
    split,
    parts.map((p) => [1, p]),
  );

/** One that comes with the program, by its id. */
export function given(id: GivenId): Arrangement {
  const next = () => holding('next');
  const heading = () => holding('heading');
  const columns = (n: number) => ({
    ...even(
      'across',
      Array.from({ length: n }, () => next()),
    ),
    flows: true,
  });
  const over = (rest: Frame) =>
    shared('down', [
      [0, heading()],
      [1, rest],
    ]);
  const frames: Record<GivenId, () => Frame> = {
    text: () => holding('heading-and-next'),
    'two-columns': () =>
      shared('down', [
        [0, heading()],
        [1, columns(2)],
      ]),
    'three-columns': () =>
      shared('down', [
        [0, heading()],
        [1, columns(3)],
      ]),
    'heading-over-one': () => over(next()),
    'heading-over-two': () => over(even('across', [next(), next()])),
    'heading-over-three': () => over(even('across', [next(), next(), next()])),
    'heading-over-six': () =>
      over(
        even('down', [
          even('across', [next(), next(), next()]),
          even('across', [next(), next(), next()]),
        ]),
      ),
    'picture-beside-words': () =>
      over(
        shared('across', [
          [2, next()],
          [1, next()],
        ]),
      ),
    'whole-page': () => next(),
  };
  return { id, name: '', wholePage: id === 'whole-page', gap: '0.5cm', frame: frames[id]() };
}

/** Whether a frame holds something, rather than being split. */
export const isLeaf = (f: Frame) => f.parts.length === 0;

/** Whether the text of a split runs from one part into the next: columns. */
export function runsAcross(f: Frame): boolean {
  return (
    f.flows &&
    f.split === 'across' &&
    f.parts.length > 1 &&
    f.parts.every((p) => isLeaf(p) && p.holds === 'next')
  );
}

/** The frames that hold something, in the order they are read; columns are one. */
export function leaves(f: Frame): Frame[] {
  return isLeaf(f) || runsAcross(f) ? [f] : f.parts.flatMap(leaves);
}

/** Whether a frame of it holds the name of the element. */
export function hasHeading(a: Arrangement | null | undefined): boolean {
  if (!a) return true;
  return leaves(a.frame).some(
    (f) => !runsAcross(f) && (f.holds === 'heading' || f.holds === 'heading-and-next'),
  );
}

/** Whether it is the ordinary page: nothing, or the text alone. */
export function isOrdinary(a: Arrangement | null | undefined): boolean {
  if (!a) return true;
  const f = a.frame;
  return (
    !a.wholePage &&
    isLeaf(f) &&
    f.holds === 'heading-and-next' &&
    f.tooMuch === 'runs-on' &&
    f.stands === 'top'
  );
}

/**
 * Which of those that come with the program it is, where it is one
 * unchanged but for what is done with more than fits, which is said of the
 * page and kept when another is chosen (`choose`, record 0155).
 */
export function givenOf(a: Arrangement | null | undefined): GivenId | null {
  if (isOrdinary(a)) return 'text';
  const id = GIVEN.find((g) => g === a?.id);
  return id && a && JSON.stringify(keeping(given(id), a)) === JSON.stringify(a) ? id : null;
}

/** An arrangement with what is done with more than fits, and how small, as another has it. */
function keeping(a: Arrangement, from: Arrangement): Arrangement {
  const first = leaves(from.frame).find(holdsNext);
  if (!first) return a;
  const out = copy(a);
  const walk = (f: Frame) => {
    if (isLeaf(f) || runsAcross(f)) {
      if (holdsNext(f)) {
        f.tooMuch = first.tooMuch;
        f.smallest = first.smallest;
        for (const p of f.parts) {
          p.tooMuch = first.tooMuch;
          p.smallest = first.smallest;
        }
      }
    } else f.parts.forEach(walk);
  };
  walk(out.frame);
  return out;
}

/**
 * One that comes with the program, chosen where another is in force: what
 * is done with more than fits is kept, so that a page that is made smaller
 * stays one page in its new arrangement (record 0155). The text alone is
 * the ordinary page, nothing.
 */
export function choose(id: GivenId, inForce: Arrangement | null | undefined): Arrangement | null {
  if (id === 'text') return null;
  return inForce && !isOrdinary(inForce) ? keeping(given(id), inForce) : given(id);
}

/** A path to a frame: the place of each part on the way down. */
export type FramePath = number[];

function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** The frame at a path; nothing where the way is not there. */
export function frameAt(root: Frame, path: FramePath): Frame | undefined {
  let at: Frame | undefined = root;
  for (const i of path) at = at?.parts[i];
  return at;
}

/** A copy of an arrangement with the frame at a path changed, as one's own. */
function changed(a: Arrangement, path: FramePath, change: (f: Frame) => Frame): Arrangement {
  const out = copy(a);
  out.id = '';
  if (!path.length) {
    out.frame = change(out.frame);
    return out;
  }
  const parent = frameAt(out.frame, path.slice(0, -1));
  const i = path[path.length - 1];
  if (parent && parent.parts[i]) parent.parts[i] = change(parent.parts[i]);
  return out;
}

/** The frame at a path split across or down into two, what it held in the first. */
export function split(a: Arrangement, path: FramePath, how: Frame['split']): Arrangement {
  return changed(a, path, (f) =>
    shared(how, [
      [1, f],
      [1, holding('next')],
    ]),
  );
}

/**
 * The split a frame stands in made one frame again: the frame at the path
 * takes its place, and the others go.
 */
export function join(a: Arrangement, path: FramePath): Arrangement {
  if (!path.length) return a;
  const kept = frameAt(a.frame, path);
  if (!kept) return a;
  return changed(a, path.slice(0, -1), () => copy(kept));
}

/** The shares of the parts of the split at a path. */
export function setShares(a: Arrangement, path: FramePath, shares: number[]): Arrangement {
  return changed(a, path, (f) => ({ ...f, shares: shares.map((s) => Math.max(0, s)) }));
}

/** Something said of the frame at a path: what it holds, what is done with too much, where it stands. */
export function setFrame(
  a: Arrangement,
  path: FramePath,
  said: Partial<Pick<Frame, 'holds' | 'item' | 'tooMuch' | 'smallest' | 'stands' | 'flows'>>,
): Arrangement {
  return changed(a, path, (f) => ({ ...f, ...said }));
}

/** The frames that hold what the element holds: the next thing, or the heading and the next thing. */
function holdsNext(f: Frame): boolean {
  return runsAcross(f) || f.holds === 'next' || f.holds === 'heading-and-next';
}

/**
 * What is done with more than fits, said of every frame that holds what the
 * element holds: a page either grows or is the room it has, never both.
 */
export function setTooMuch(a: Arrangement, tooMuch: Frame['tooMuch']): Arrangement {
  const out = copy(a);
  out.id = '';
  const walk = (f: Frame) => {
    if (isLeaf(f) || runsAcross(f)) {
      if (holdsNext(f)) {
        f.tooMuch = tooMuch;
        for (const p of f.parts) p.tooMuch = tooMuch;
      }
    } else f.parts.forEach(walk);
  };
  walk(out.frame);
  return out;
}

/** What is done with more than fits, as the first frame that holds what the element holds says it. */
export function tooMuchOf(a: Arrangement): Frame['tooMuch'] {
  return leaves(a.frame).find(holdsNext)?.tooMuch ?? 'runs-on';
}

/** The room between two frames, as one's own: the gap between columns too. */
export function setGap(a: Arrangement, gap: string): Arrangement {
  return { ...copy(a), id: '', gap };
}

/** Its name, as one's own. */
export function named(a: Arrangement, name: string): Arrangement {
  return { ...copy(a), id: '', name };
}
