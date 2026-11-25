// What the door wrote into the notebook's document where no page ran (the
// core's `notebook/keeping.rs`), read through the model, and held to what
// the model makes itself of the same thing taken from the inbox
// (`madeOfInbox`): the same snippets, stacks, sources and files, field by
// field and in the document's own shape. The document is the one the core's
// test writes, `keeping.fixture.json`, of times in Coordinated Universal
// Time, which this test reads in too.
(globalThis as unknown as { process: { env: Record<string, string> } }).process.env.TZ = 'UTC';

import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { InboxItem } from '$lib/api/notebook';

import written from './keeping.fixture.json';

const fixture = written as unknown as {
  when: number;
  whence: { device: string; writer: string; app: string };
  cases: { name: string; item: InboxItem; before: string; after: string }[];
};

vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<object>()),
  notebookDevice: async () => fixture.whence.device,
}));

const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { madeOfInbox } = await import('$lib/notebook/inbox');
const { loadWhence } = await import('$lib/notebook/whence.svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { fromBase64 } = await import('$lib/util/base64');
const { knownApp } = await import('./inbox');

type AnyNotebook = InstanceType<typeof Notebook>;

beforeAll(async () => {
  const [first, last] = fixture.whence.writer.split(' ');
  settings.value.firstName = first;
  settings.value.lastName = last;
  await loadWhence();
});

afterEach(() => {
  vi.useRealTimers();
});

function notebookOf(state: string): AnyNotebook {
  const notebook = new Notebook();
  notebook.load(fromBase64(state), []);
  return notebook;
}

/**
 * What a notebook holds beyond what `before` held, in the document's own
 * shape, with every id of what was made put as what it is: a source by what
 * it says, a stack by its name.
 */
function made(notebook: AnyNotebook, before: AnyNotebook) {
  const json = notebook.doc.toJSON() as Record<string, Record<string, Record<string, unknown>>>;
  const old = before.doc.toJSON() as typeof json;
  const fresh = (part: string) =>
    Object.entries(json[part] ?? {}).filter(([id]) => !(id in (old[part] ?? {})));
  const sources = json.sources ?? {};
  const stacks = json.stacks ?? {};
  const source = (id: unknown) => {
    const { id: _id, ...rest } = sources[id as string] ?? {};
    return rest;
  };
  const snippets = fresh('notes')
    .map(([, n]): Record<string, unknown> => ({
      ...n,
      sources: Array.isArray(n.sources) ? n.sources.map(source) : n.sources,
      in: typeof n.in === 'string' ? stacks[n.in]?.name : n.in,
    }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return {
    snippets,
    stacks: fresh('stacks').map(([, s]) => s),
    files: Object.fromEntries(
      fresh('files').map(([hash, f]) => [hash, { ...f, source: source(f.source) }]),
    ),
    form: notebook.doc.getMap('form').toJSON(),
  };
}

describe('what the door wrote where no page ran', () => {
  for (const one of fixture.cases) {
    it(`is what the model makes of ${one.name} taken from the inbox`, () => {
      vi.useFakeTimers();
      vi.setSystemTime(fixture.when);
      const written = notebookOf(one.after);
      const before = notebookOf(one.before);
      const byModel = notebookOf(one.before);
      const taken = madeOfInbox(byModel, [one.item], () => {});
      expect(taken).toHaveLength(1);
      // The app it was shared from, which the inbox does not carry, is said as the page says it.
      knownApp(byModel, taken[0].snippet, fixture.whence.app);
      const ours = made(written, before);
      const theirs = made(byModel, before);
      expect(ours.snippets.length).toBeGreaterThan(0);
      expect(ours).toEqual(theirs);
    });
  }

  it('is read by the model as snippets of one kind each, not looked at, in the box that receives, named with what names begin with', () => {
    const [stacked] = fixture.cases;
    const written = notebookOf(stacked.after);
    const before = notebookOf(stacked.before);
    const fresh = written.list.filter((s) => !before.snippet(s.id));
    expect(fresh.map((s) => s.kind).sort()).toEqual(['image', 'image', 'text']);
    for (const s of fresh) {
      expect(s.seen).toBe(false);
      expect(s.box).toBe(written.receiving);
      expect(s.about).toMatchObject({
        way: 'shared',
        device: fixture.whence.device,
        writer: fixture.whence.writer,
        app: fixture.whence.app,
      });
    }
    const [stack] = [...written.stacks.values()];
    expect(stack.name).toBe('Phone 2026-11-25 14:32:07 2');
    expect(stack.snippets).toHaveLength(3);
    const text = fresh.find((s) => s.kind === 'text')!;
    expect(written.fragment(text.id)!.toString()).toBe(
      '<paragraph indent="0" kind="text">Look at this</paragraph><paragraph indent="0" kind="text">and this</paragraph>',
    );
    expect(text.first).toBe('Look at this\nand this');
    expect(text.sources).toEqual([]);
    const photograph = fresh.find((s) => s.image?.name === 'IMG_1.png')!;
    expect(photograph.name).toBe('Phone 2026-11-20 10:00:05');
    expect(photograph.about).toMatchObject({
      camera: { make: 'Google', model: 'Pixel 9' },
      pixels: { width: 4000, height: 3000 },
      turned: 6,
    });
    expect(written.sources.get(photograph.sources[0]!)).toMatchObject({
      sort: 'file',
      name: 'IMG_1.jpg',
      taken: '2026-11-20T10:00:05',
    });
    expect(written.files.get('b'.repeat(64))).toMatchObject({ madeFrom: 'a'.repeat(64) });
    // The form of Snippets is said, so that no earlier version writes into it.
    expect(written.doc.getMap('form').get('3')).toBe(true);
    expect(Y.encodeStateAsUpdate(written.doc).length).toBeGreaterThan(0);
  });
});
