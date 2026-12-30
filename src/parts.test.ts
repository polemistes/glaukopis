import { describe, expect, it } from 'vitest';
import list from './parts.json';
import { readImports } from './test-imports';

/**
 * The parts of the window lie in layers, and each uses only what is under it.
 * `parts.json` has the parts from top to bottom; the doors of each, which are the
 * files that others may use; and what goes the wrong way all the same, with why it
 * must. `python3 scripts/count-links.py window` says what of it no longer holds, and
 * with `--write` mends the list.
 */
const { order, doors, wrong } = list as {
  order: string[];
  doors: Record<string, string[]>;
  wrong: Record<string, string>;
};

const LIB = '/src/lib/';
/** The files by their paths under `src/lib/`; those of the start, which lie over it, by `../`. */
const short = (file: string) =>
  file.startsWith(LIB) ? file.slice(LIB.length) : `../${file.slice(5)}`;
const within = [...order].sort((a, b) => b.length - a.length);
/** The part a file belongs to: the innermost folder of it that is one. */
const partOf = (file: string) => within.find((part) => file.startsWith(`${part}/`)) ?? '';

const files = [...readImports()].filter(([file]) => !/\.test\.ts$|\/test-|\.d\.ts$/.test(file));
const links = files.flatMap(([file, takes]) =>
  [...new Set(takes.map(({ to }) => to))]
    .map((to) => [short(file), short(to)] as const)
    .filter(([from, to]) => partOf(from) !== partOf(to)),
);

describe('the parts of the window', () => {
  it('are all in the list', () => {
    expect(files.map(([file]) => short(file)).filter((file) => !partOf(file))).toEqual([]);
    const there = new Set(files.map(([file]) => partOf(short(file))));
    expect(order.filter((part) => !there.has(part))).toEqual([]);
  });

  it('use only what is under them, but for what the list says', () => {
    const at = (file: string) => order.indexOf(partOf(file));
    const up = links.filter(([from, to]) => at(from) > at(to)).map((link) => link.join(' -> '));
    // What the list has and the window has not is taken out of it: it only grows shorter.
    expect(up.sort()).toEqual(Object.keys(wrong).sort());
  });

  it('are come to by their doors alone', () => {
    const come = [...new Set(links.map(([, to]) => to))].sort();
    const told = Object.entries(doors).flatMap(([part, names]) =>
      names.map((name) => `${part}/${name}`),
    );
    expect(come).toEqual(told.sort());
  });
});

// On Windows and macOS `./through.svelte` finds `Through.svelte` as well as `through.svelte.ts`, and the program cannot be built.
it('no two files are one where capitals are not told apart', () => {
  const met = new Map<string, string>();
  const alike = files.flatMap(([file]) => {
    const name = file.replace(/\.ts$/, '').toLowerCase();
    const other = met.get(name);
    met.set(name, file);
    return other ? [`${other} and ${file}`] : [];
  });
  expect(alike).toEqual([]);
});

// A thread of its own has no runes: a file with them, reached from one, stops the whole thread as it starts, and no test of
// the window sees that. The search through everything, the history and the writing of the Org form run so.
it('what runs in a thread of its own reaches no file that keeps state for the window', () => {
  const all = new Map(files);
  const reached = (from: string): string[] => {
    const seen = new Set([from]);
    const queue = [from];
    for (let at = queue.shift(); at; at = queue.shift())
      for (const { to, types, later } of all.get(at) ?? [])
        if (!types && !later && !seen.has(to)) {
          seen.add(to);
          queue.push(to);
        }
    return [...seen];
  };
  const threads = [...all.keys()].filter((file) => file.endsWith('.worker.ts'));
  expect(threads.length).toBeGreaterThan(0);
  const withState = threads.flatMap((thread) =>
    reached(thread)
      .filter((file) => /\.svelte(\.ts)?$/.test(file))
      .map((file) => `${short(thread)} reaches ${short(file)}`),
  );
  expect(withState).toEqual([]);
});
