import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Draft, Reference } from '$lib/api/library';

// The pane is mounted and written in, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

/** The reference as the core holds it. */
const core = vi.hoisted(() => ({ held: null as unknown, asked: [] as unknown[] }));
vi.mock('$lib/api/library', async (actual) => ({
  ...(await actual<typeof import('$lib/api/library')>()),
  libraryGet: async () => structuredClone(core.held),
  // As the core does: every field is the draft's, and a key that was changed is remembered in `ids`.
  libraryUpdate: async (_id: string, draft: Draft) => {
    const before = core.held as Reference;
    core.asked.push(structuredClone(draft));
    const fields = { ...draft.fields };
    if (before.key !== draft.key)
      fields.ids = [...(fields.ids?.split(',') ?? []), before.key].join(',');
    const modified = `2026-01-02T00:00:0${core.asked.length}Z`;
    const summary = { ...before.summary, modified };
    core.held = { ...before, key: draft.key, fields, modified, summary };
    return structuredClone(core.held);
  },
}));
vi.mock('$lib/references/doing/citing.svelte', () => ({
  citing: { of: () => [], fill: async () => {} },
  showCitations: () => {},
}));

const { flushSync, mount, unmount } = await import('svelte');
const { default: ReferencePane } = await import('./ReferencePane.svelte');

describe('the pane of a reference', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const begin = () => {
    core.asked = [];
    core.held = {
      id: 'r1',
      key: 'fowler2004',
      type: 'collection',
      fields: { title: 'The Cambridge Companion to Homer', date: '2004' },
      names: {},
      files: [],
      collections: [],
      added: '2026-01-01T00:00:00Z',
      modified: '2026-01-01T00:00:00Z',
      summary: {
        id: 'r1',
        title: 'The Cambridge Companion to Homer',
        attachments: 0,
        modified: '2026-01-01T00:00:00Z',
      },
    };
  };
  const settle = async () => {
    await vi.advanceTimersByTimeAsync(1000);
    flushSync();
  };

  it('keeps the keys that the reference had before, as the core writes them, when it saves again', async () => {
    begin();
    const target = document.body.appendChild(document.createElement('div'));
    const shown = mount(ReferencePane, { target, props: { id: 'r1', items: () => [] } });
    await settle();
    const write = async (field: string, value: string) => {
      const input = target.querySelector<HTMLInputElement>(
        `[data-field="${field}"] :is(input, textarea)`,
      )!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      flushSync();
      await settle();
    };
    await write('key', 'fowler2004companion');
    expect((core.held as Reference).fields.ids).toBe('fowler2004');
    await write('title', 'The Cambridge Companion to Homer, 2');
    expect(core.asked).toHaveLength(2);
    expect((core.asked[1] as Draft).fields.ids).toBe('fowler2004');
    expect((core.held as Reference).fields.ids).toBe('fowler2004');
    unmount(shown);
    target.remove();
  });
  it('leaves the note as it is written, with an empty line in its middle, and the cursor with it', async () => {
    begin();
    (core.held as Reference).fields.annotation = 'One\n\nTwo';
    const target = document.body.appendChild(document.createElement('div'));
    const shown = mount(ReferencePane, { target, props: { id: 'r1', items: () => [] } });
    await settle();
    const note = target.querySelector<HTMLTextAreaElement>('textarea.note')!;
    expect(note.value).toBe('One\nTwo');
    for (const text of ['One\n\nTwo', 'One\n\nN\nTwo', 'One\n\nNew\nTwo']) {
      note.setRangeText(text, 0, note.value.length);
      // As the browser has it: after what was typed.
      note.setSelectionRange(text.length - 4, text.length - 4);
      note.dispatchEvent(new Event('input', { bubbles: true }));
      flushSync();
      expect(note.value).toBe(text);
      expect(note.selectionStart).toBe(text.length - 4);
    }
    await settle();
    expect((core.held as Reference).fields.annotation).toBe('One\n\nNew\n\nTwo');
    expect(note.value).toBe('One\n\nNew\nTwo');
    unmount(shown);
    target.remove();
  });
});
