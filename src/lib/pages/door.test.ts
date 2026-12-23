import { describe, expect, it } from 'vitest';

const texts = import.meta.glob<string>('/src/**/*.{ts,svelte}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** What a file takes from another: which, and whether only its types, or only once it is wanted. */
interface Taken {
  to: string;
  types: boolean;
  later: boolean;
}

const PAGES = '/src/lib/pages/';
const DOORS = ['index.ts', 'before.ts'].map((name) => PAGES + name);

/** Every file of the window, with what it takes from the others. */
function read(): Map<string, Taken[]> {
  /** The file that a name leads to; nothing where it is none of these, as a package. */
  const found = (from: string, name: string): string | undefined => {
    const at = name.startsWith('$lib')
      ? name.replace('$lib', '/src/lib')
      : name.startsWith('.')
        ? new URL(name, `file://${from}`).pathname
        : null;
    return at === null ? undefined : [at, `${at}.ts`, `${at}/index.ts`].find((one) => one in texts);
  };
  return new Map(
    Object.entries(texts).map(([file, text]) => {
      const all = [
        ...text.matchAll(/^\s*(?:import|export)\s+(?:([^;'"]*?)\sfrom\s+)?'([^']+)'/gm),
      ].map(([, what = '', name]) => {
        const names = /^\{([^}]*)\}$/.exec(what.trim())?.[1].split(',') ?? [];
        const each = names.map((one) => one.trim()).filter(Boolean);
        const types =
          /^type\s/.test(what) || (!!each.length && each.every((one) => one.startsWith('type ')));
        return { name, types, later: false };
      });
      const later = [...text.matchAll(/\b(?:import|mock|importActual)\(\s*'([^']+)'/g)].map(
        ([, name]) => ({ name, types: false, later: true }),
      );
      return [
        file,
        [...all, ...later].flatMap(({ name, ...how }) => {
          const to = found(file, name);
          return to ? [{ to, ...how }] : [];
        }),
      ] as const;
    }),
  );
}

const window = read();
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
