import * as Y from 'yjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FoundItem, Passage } from '$lib/api/found';
import type { Entry } from './going.svelte';

// The panel is mounted and what it shows followed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  settingsSet: vi.fn(async () => {}),
}));
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryList: vi.fn(async () => ({ references: [], problems: [] })),
}));
// A library that has nothing, and takes parentheses with a name and a year for citations.
vi.mock('$lib/api/found', async (original) => ({
  ...(await original<typeof import('$lib/api/found')>()),
  foundSuggest: vi.fn(async (items: FoundItem[]) => items.map(() => [])),
  foundPropose: vi.fn(async (passages: Passage[]) =>
    passages.flatMap((passage) =>
      [...passage.text.matchAll(/\([A-Z][a-z]+ \d{4}(?:, \d+)?\)/g)]
        .map((m) => ({ start: m.index, end: m.index + m[0].length, words: m[0].slice(1, -1) }))
        .filter(({ start, end }) => !passage.taken.some(([a, b]) => a < end && start < b))
        .map(({ start, end, words }) => ({
          passage: passage.id,
          start,
          end,
          mode: 'normal' as const,
          items: [{ start, end, words, suppressAuthor: false, suggestions: [] }],
        })),
    ),
  ),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { t: word } = await import('$lib/i18n');
const { p, project, t, zotero } = await import('./testing');
const { default: FoundPanel } = await import('./FoundPanel.svelte');

// jsdom scrolls nothing.
Element.prototype.scrollIntoView ??= () => {};

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
});

/** Time for the panel to read, to ask, and to be answered. */
async function settle(ms = 20) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  flushSync();
}

describe('the panel, while the text beside it is written in', () => {
  it('selects nothing in the text because of what is written there, and does as soon as the writer goes on in the panel', async () => {
    settings.value.found = { ...settings.value.found, years: true };
    const { pr, at, elements } = project([
      p(t('Said (Nagy 1997, 73) and '), t('(Parry 1971)', { found: zotero('a1b2c3d4e5f6') })),
      p(t('and (Lord 1960).')),
    ]);
    const shown: string[] = [];
    const target = document.body.appendChild(document.createElement('div'));
    const panel = mount(FoundPanel, {
      target,
      props: {
        project: pr,
        at,
        onclose: () => {},
        onkeep: () => {},
        onshow: (entry: Entry) => shown.push(entry.target.text),
      },
    });
    done = () => {
      void unmount(panel);
      target.remove();
      pr.close();
    };
    await settle();
    await settle();
    const next = [...target.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === word('found-later'),
    )!;
    // Opened at the loose citation, which is there before the library has been asked.
    expect(shown.at(-1)).toBe('(Parry 1971)');

    // The writer corrects it where it stands.
    const line = pr.fragment(elements[0], 'body')!.get(0) as Y.XmlElement;
    const words = line.get(0) as Y.XmlText;
    shown.length = 0;
    const parry = words
      .toString()
      .replace(/<[^>]*>/g, '')
      .indexOf('1971');
    words.delete(parry + 3, 1);
    await settle();
    await settle(500);
    expect(shown).toEqual([]);

    // On in the panel, and round to what was only proposed: each is shown in the text.
    next.click();
    await settle();
    expect(shown).toEqual(['(Lord 1960)']);
    next.click();
    await settle();
    expect(shown).toEqual(['(Lord 1960)', '(Nagy 1997, 73)']);

    // And that is corrected.
    words.delete('Said (Nagy 1997, 7'.length, 1);
    await settle();
    await settle(500);
    expect(shown).toEqual(['(Lord 1960)', '(Nagy 1997, 73)']);
  });
});
