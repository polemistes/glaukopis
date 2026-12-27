import { describe, expect, it, vi } from 'vitest';
import type { Reference, Summary } from '$lib/api/library';

// The panel is mounted and written in, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const reference = (annotation?: string) =>
  ({
    id: 'r1',
    key: 'nagy1979',
    fields: annotation ? { annotation } : {},
    summary: { id: 'r1', title: 'The Best of the Achaeans' },
  }) as unknown as Reference;
vi.mock('$lib/api/library', async (original) => ({
  ...(await original<typeof import('$lib/api/library')>()),
  libraryGet: async () => reference('An old note.'),
  librarySetNote: async (_id: string, text: string) => reference(text),
}));

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const { flushSync, mount, unmount } = await import('svelte');
const { setProject } = await import('$lib/editor/base/references.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { library } = await import('../library.svelte');
const { default: NotesPanel } = await import('./NotesPanel.svelte');

describe('the notes on a work, written in a document', () => {
  it('has the field of the note for all documents stand while it is emptied to be written anew', async () => {
    library.entries = [{ id: 'r1', title: 'The Best of the Achaeans' } as Summary];
    const project = new Project(null);
    project.begin('Wrath');
    setProject(project);
    const panel = mount(NotesPanel, {
      target: document.body,
      props: { request: { id: 'r1', anchor: new DOMRect() }, onclose: vi.fn() },
    });
    const field = () => document.querySelector<HTMLTextAreaElement>('textarea[data-scope="all"]');
    await vi.waitFor(() => {
      flushSync();
      expect(field()?.value).toBe('An old note.');
    });
    const before = field()!;
    before.focus();
    before.value = '';
    before.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    expect(field()).toBe(before);
    expect(document.activeElement).toBe(before);
    unmount(panel);
    setProject(null);
  });
});
