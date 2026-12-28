import { afterEach, describe, expect, it, vi } from 'vitest';
import type { MapLine, MapThing, PageMap } from '$lib/api/pages';
import type { Way } from './ways';

// It is mounted, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, show } = await import('./fields/testing');
const { default: Marked } = await import('./Marked.svelte');
afterEach(clear);

const HEIGHT = 8;
/** A line of a note, from one place across to another. */
const line = (y: number, from: number, to: number): MapLine => ({
  ...{ x: from, y, base: y + 6, width: to - from, height: HEIGHT },
  words: [[from, to - from, 0, 5]],
});
/** A note with the room that the map tells of: from its first line to its last, and across as much as any of them takes. */
const note = (n: number, ...lines: MapLine[]): MapThing => {
  const [x, y] = [Math.min(...lines.map((l) => l.x)), lines[0].y];
  const right = Math.max(...lines.map((l) => l.x + l.width));
  const height = lines[lines.length - 1].y + HEIGHT - y;
  const place = { element: 'a', steps: [{ block: 0 }, { note: n }] };
  return { kind: 'note', place, style: 'note', x, y, width: right - x, height, lines };
};

/** Marks one of some notes as taken, and gives what is drawn of it. */
function taken(notes: MapThing[], which: number, scale = 1) {
  const box = { name: 'text', carries: 'text' as const, x: 0, y: 0, width: 300, height: 400 };
  const map: PageMap = {
    ...{ number: 1, stamp: 0, left: false, design: 'text' },
    boxes: [{ ...box, things: notes }],
  };
  const { place, kind, style } = notes[which];
  const way: Way = { page: 1, box: { name: 'text', nth: 0 }, thing: { place, kind, style } };
  clear();
  show(Marked, { map, size: { width: 300, height: 400 }, scale, taken: [way], next: [] });
  return all('[data-taken]');
}

/** The corners of each frame that a path draws. */
const framesOf = (path: Element) =>
  path
    .getAttribute('d')!
    .split('Z')
    .filter(Boolean)
    .map((one) => [...one.matchAll(/Q(\S+) (\S+)/g)].map(([, x, y]) => [Number(x), Number(y)]));
/** Whether a point is within one of them. */
const within = (frames: number[][][], x: number, y: number) =>
  frames.some((corners) => {
    let is = false;
    corners.forEach(([ax, ay], n) => {
      const [bx, by] = corners[(n + 1) % corners.length];
      if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) is = !is;
    });
    return is;
  });

/** Points of a line: at its ends and its middle, by its top, its middle and its foot. */
const pointsOf = ({ x, y, width }: MapLine) =>
  [0.5, width / 2, width - 0.5].flatMap((across) =>
    [0.5, HEIGHT / 2, HEIGHT - 0.5].map((down) => [x + across, y + down] as const),
  );

describe('the frame of a note that stands after another', () => {
  // As they stood on the page where it was seen: the second and the fourth go on to another line.
  const notes = [
    note(1, line(100, 0, 50)),
    note(2, line(100, 58, 300), line(111, 0, 160)),
    note(3, line(111, 168, 205)),
    note(4, line(111, 213, 300), line(122, 0, 298)),
  ];

  it('goes along its lines, from where it begins to where it ends, and over nothing of the notes beside it', () => {
    for (const scale of [1, 1.4, 3])
      for (const which of [1, 3]) {
        const [mark] = taken(notes, which, scale);
        expect(mark.tagName).toBe('path');
        const frames = framesOf(mark);
        expect(frames).toHaveLength(1);
        notes.forEach((one, n) => {
          const has = one
            .lines!.flatMap(pointsOf)
            .map(([x, y]) => within(frames, x * scale, y * scale));
          expect(new Set(has), `note ${n + 1} at ${scale}`).toEqual(new Set([n === which]));
        });
      }
  });

  it('is one about each line where none of the one is over the other', () => {
    const apart = [note(1, line(100, 0, 200)), note(2, line(100, 208, 300), line(111, 0, 60))];
    const frames = framesOf(taken(apart, 1)[0]);
    expect(frames.map((corners) => Math.min(...corners.map(([x]) => x)))).toEqual([204.5, -3.5]);
  });

  it('is a square as of any text where it stands on one line, or alone', () => {
    const [mark] = taken(notes, 2);
    expect([mark.tagName, mark.style.left, mark.style.width]).toEqual(['DIV', '164px', '45px']);
    expect(taken([notes[1]], 0).map((one) => one.tagName)).toEqual(['DIV']);
  });
});
