// What every file of the window takes from the others, read from the code itself,
// for the tests of how the parts hang together (`parts.test.ts`, `lib/pages/door.test.ts`).

const texts = import.meta.glob<string>('/src/**/*.{ts,svelte}', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** What a file takes from another: which, and whether only its types, or only once it is wanted. */
export interface Taken {
  to: string;
  types: boolean;
  later: boolean;
}

/** The file that a name leads to; nothing where it is none of these, as a package. */
function found(from: string, name: string): string | undefined {
  const at = name.startsWith('$lib')
    ? name.replace('$lib', '/src/lib')
    : name.startsWith('.')
      ? new URL(name, `file://${from}`).pathname
      : null;
  if (at === null) return undefined;
  return [at, `${at}.ts`, `${at}/index.ts`].find((one) => one in texts);
}

/** Every file of the window by its path from the root, `/src/lib/ui/zoom.ts`, with what it takes from the others. */
export function readImports(): Map<string, Taken[]> {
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
      const later = [...text.matchAll(/\b(?:import|mock|importActual|new URL)\(\s*'([^']+)'/g)].map(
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
