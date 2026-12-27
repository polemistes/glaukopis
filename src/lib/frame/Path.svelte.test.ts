import { afterEach, describe, expect, it, vi } from 'vitest';

// The path is mounted and written in, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
const rename = vi.hoisted(() => vi.fn());
vi.mock('$lib/projects/changes/changes', async (original) => ({
  ...(await original<object>()),
  renameProject: rename,
}));
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);

const { flushSync, mount, tick, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { t } = await import('$lib/i18n');
const { toasts } = await import('$lib/ui/toast.svelte');
const { pathRenaming } = await import('./path-rename.svelte');
const { default: Path } = await import('./Path.svelte');

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
});

const settled = async () => {
  await tick();
  await new Promise((done) => setTimeout(done));
  flushSync();
};
const field = () => document.querySelector<HTMLInputElement>('[data-crumb-rename]');

describe('the name of a document, written in the path over it', () => {
  it('is not lost where it cannot be its name: the reason is said, and it stands in the field yet', async () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    rename.mockRejectedValueOnce({ message: 'That name is too long.' });
    const project = new Project(null);
    project.begin('Homer');
    shown = mount(Path, {
      target: document.body,
      props: {
        project,
        info: { id: 'homer', name: 'Homer', folder: null } as never,
        at: PROJECT,
        side: 'one',
        sharing: null,
        onselect: () => {},
        onproject: () => {},
        onsurface: () => {},
        onlist: () => {},
        onfile: () => {},
      } as never,
    });
    flushSync();
    pathRenaming.ask('one');
    flushSync();
    await settled();
    const long = 'The true history '.repeat(13).trim();
    field()!.value = long;
    field()!.dispatchEvent(new Event('input', { bubbles: true }));
    field()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    await settled();
    expect(rename).toHaveBeenCalledWith(expect.anything(), long);
    expect(toasts.list.map(({ message, detail }) => [message, detail])).toEqual([
      [t('home-failed'), 'That name is too long.'],
    ]);
    expect(field()?.value).toBe(long);
    said.mockRestore();
  });
});
