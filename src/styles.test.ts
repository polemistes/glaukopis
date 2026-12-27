import { expect, it } from 'vitest';

// `styles` has the style sheets read, which vitest leaves empty by itself (vite.config.ts).
const texts = import.meta.glob<string>('/src/**/*.{css,ts,svelte}', {
  query: '?raw&styles',
  import: 'default',
  eager: true,
});

/**
 * A rule that asks for a name nobody gives, `var(--ink-1)`, is no error to the browser:
 * it does nothing, or something else stands in for it. A name is given by a style
 * (`--ink: …`), on an element (`style:--place={…}`) or by code (`'--place'`).
 */
it('the names that the styles ask for are given somewhere', () => {
  const all = Object.entries(texts).filter(([file]) => !file.endsWith('.test.ts'));
  const given = new Set(
    all.flatMap(([, text]) =>
      [...text.matchAll(/(--[a-z][a-z0-9-]*)(?=\s*[:=}'"`])/g)]
        .filter(({ index }) => !/var\(\s*$/.test(text.slice(0, index)))
        .map(([, name]) => name),
    ),
  );
  const missing = all.flatMap(([file, text]) =>
    [...text.matchAll(/var\(\s*(--[a-z][a-z0-9-]*)(?=\s*[,)])/g)]
      .filter(([, name]) => !given.has(name))
      .map(([, name]) => `${file} ${name}`),
  );
  expect([...new Set(missing)].sort()).toEqual([]);
});
