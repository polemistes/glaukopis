import { describe, expect, it } from 'vitest';
import { readImports } from '../../test-imports';

const PAGES = '/src/lib/pages/';
const DOORS = ['index.ts', 'before.ts'].map((name) => PAGES + name);

const window = readImports();
const isPages = (file: string) => file.startsWith(PAGES);
/** What is loaded with a file, at once. */
const withIt = (file: string) =>
  (window.get(file) ?? []).filter(({ types, later }) => !types && !later).map(({ to }) => to);

/** All that some files lead to, themselves not among them unless they are led back to. */
function reached(from: readonly string[], next: (file: string) => readonly string[]): Set<string> {
  const out = new Set<string>();
  const left = from.flatMap(next);
  for (let one = left.pop(); one !== undefined; one = left.pop())
    if (!out.has(one)) {
      out.add(one);
      left.push(...next(one));
    }
  return out;
}

describe('the pages, as the rest of the window has them', () => {
  it('are come to by their two doors alone', () => {
    const others = [...window].filter(([file]) => !isPages(file));
    const past = others.flatMap(([file, takes]) =>
      takes.filter(({ to }) => isPages(to) && !DOORS.includes(to)).map(({ to }) => [file, to]),
    );
    expect(past).toEqual([]);
    // The doors are used, so that this looks at what it is to look at.
    const doors = new Set(others.flatMap(([, takes]) => takes.map(({ to }) => to)));
    expect(DOORS.filter((door) => !doors.has(door))).toEqual([]);
  });

  it('are not loaded by a window that shows none, but for the small door', () => {
    const starts = ['main.ts', 'lib/phone/mount.ts', 'lib/notebook/window/mount.ts'].map(
      (name) => `/src/${name}`,
    );
    expect(starts.filter((file) => !window.has(file))).toEqual([]);
    expect([...reached(starts, withIt)].filter(isPages).sort()).toEqual([
      `${PAGES}before.ts`,
      `${PAGES}window/between.ts`,
    ]);
  });

  it('have no files that depend on each other in a circle', () => {
    const files = [...window.keys()].filter(isPages);
    const within = (file: string) => (window.get(file) ?? []).map(({ to }) => to).filter(isPages);
    const inCircle = (next: (file: string) => readonly string[]) =>
      files.filter((file) => reached([file], next).has(file));
    // Among themselves not by a type either; by way of the rest of the window, not by what is loaded.
    expect(inCircle(within)).toEqual([]);
    expect(inCircle(withIt)).toEqual([]);
  });
});
