import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Settings, SettingsLoaded } from '$lib/api/system';

const writes: { settings: Partial<Settings>; resolve: () => void; reject: (e: unknown) => void }[] =
  [];

vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  settingsLoad: vi.fn(async (): Promise<SettingsLoaded> => ({ settings: {}, setAside: null })),
  settingsSet: vi.fn(
    (settings: Partial<Settings>) =>
      new Promise<void>((resolve, reject) => writes.push({ settings, resolve, reject })),
  ),
}));

const { authorOf, settings } = await import('./settings.svelte');
const { settingsLoad } = await import('$lib/api/system');
const { toasts } = await import('$lib/ui/toast.svelte');
const { finishBeforeClose } = await import('./closing');

/** Lets what waits on settled promises go on. */
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('the settings as they are written', () => {
  beforeEach(() => {
    writes.length = 0;
  });

  it('are written one after another, in the order they were asked for', async () => {
    vi.useFakeTimers();
    settings.set('theme', 'dark');
    vi.advanceTimersByTime(300);
    vi.useRealTimers();
    await settle();
    expect(writes).toHaveLength(1);
    settings.set('theme', 'mellow');
    const now = settings.saveNow();
    await settle();
    // The second waits for the first, which is still being written.
    expect(writes).toHaveLength(1);
    writes[0].resolve();
    await settle();
    expect(writes).toHaveLength(2);
    expect(writes[1].settings.theme).toBe('mellow');
    writes[1].resolve();
    await now;
  });

  it('are written as the keys changed alone, so that another window’s are not written over', async () => {
    settings.set('textSize', 19);
    const now = settings.saveNow();
    await settle();
    expect(writes).toHaveLength(1);
    expect(Object.keys(writes[0].settings)).toEqual(['textSize']);
    writes[0].resolve();
    await now;
  });

  it('read again keep what this window changed and has not yet written', async () => {
    vi.useFakeTimers();
    settings.set('theme', 'mellow');
    vi.mocked(settingsLoad).mockResolvedValueOnce({
      settings: { theme: 'light', textSize: 21 },
      setAside: null,
    });
    await settings.reload();
    expect(settings.value.theme).toBe('mellow');
    expect(settings.value.textSize).toBe(21);
    vi.advanceTimersByTime(300);
    vi.useRealTimers();
    await settle();
    expect(Object.keys(writes[0].settings)).toEqual(['theme']);
    writes[0].resolve();
    await settle();
  });

  it('are written before the window closes, when changed a moment before', async () => {
    settings.set('theme', 'light');
    const closing = finishBeforeClose();
    await settle();
    expect(writes).toHaveLength(1);
    expect(writes[0].settings.theme).toBe('light');
    writes[0].resolve();
    expect(await closing).toEqual([]);
    // Nothing more to write: closing asks for nothing.
    const again = finishBeforeClose();
    await settle();
    expect(writes).toHaveLength(1);
    expect(await again).toEqual([]);
  });

  it('that could not be written keep the window open, and are tried again', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    settings.set('theme', 'dark');
    const closing = finishBeforeClose();
    await settle();
    writes[0].reject(new Error('read-only'));
    expect(await closing).toEqual([new Error('read-only')]);
    const again = finishBeforeClose();
    await settle();
    expect(writes).toHaveLength(2);
    writes[1].resolve();
    expect(await again).toEqual([]);
    error.mockRestore();
  });
});

describe('the settings as they are read', () => {
  beforeEach(() => {
    writes.length = 0;
    for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {} }));
  });

  it('that were damaged and set aside are told, and the person read from them is kept', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(settingsLoad).mockResolvedValueOnce({
      settings: { person: 'kept-id' },
      setAside: {
        path: '/data/settings.json.broken-20261018T120000Z',
        reason: 'expected `,` or `}` at line 3 column 3',
        personKept: true,
      },
    });
    await settings.load();
    expect(settings.value.person).toBe('kept-id');
    expect(settings.value.theme).toBe('system');
    // Nothing is written at once: the person is the one that was.
    expect(writes).toHaveLength(0);
    const told = toasts.list.find((t) => t.kind === 'error');
    expect(told?.message).toContain('/data/settings.json.broken-20261018T120000Z');
    expect(told?.detail).toContain('line 3');
    error.mockRestore();
  });

  it('that were damaged with no person in them make a new one, and write it', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(settingsLoad).mockResolvedValueOnce({
      settings: {},
      setAside: {
        path: '/data/settings.json.broken-x',
        reason: 'not an object',
        personKept: false,
      },
    });
    const loading = settings.load();
    await settle();
    expect(writes).toHaveLength(1);
    expect(writes[0].settings.person).toBeTruthy();
    writes[0].resolve();
    await loading;
    expect(toasts.list.find((t) => t.kind === 'error')?.message).toMatch(/new person/);
    error.mockRestore();
  });

  it('name the lines of the preview unless that was turned off, and keep it as it was set', async () => {
    const kept = (more: object): Partial<Settings> => ({ person: 'kept-id', ...more });
    vi.mocked(settingsLoad).mockResolvedValueOnce({ settings: kept({}), setAside: null });
    await settings.load();
    expect(settings.value.pageChips).toBe(true);
    vi.mocked(settingsLoad).mockResolvedValueOnce({
      settings: kept({ pageChips: false }),
      setAside: null,
    });
    await settings.load();
    expect(settings.value.pageChips).toBe(false);
    vi.mocked(settingsLoad).mockResolvedValueOnce({
      settings: kept({ pageChips: 'no' }),
      setAside: null,
    });
    await settings.load();
    expect(settings.value.pageChips).toBe(true);
    expect(writes).toHaveLength(0);
  });

  it('show the numbers of the headings in each view unless that was turned off, the one setting before them read as both, and the diagram by its word', async () => {
    const kept = (more: object): Partial<Settings> => ({ person: 'kept-id', ...more });
    const read = async (more: object) => {
      vi.mocked(settingsLoad).mockResolvedValueOnce({ settings: kept(more), setAside: null });
      await settings.load();
      return [settings.value.headingNumbersText, settings.value.headingNumbersDiagram];
    };
    expect(await read({})).toEqual([true, 'printed']);
    expect(await read({ headingNumbers: false })).toEqual([false, 'hidden']);
    expect(await read({ headingNumbers: 'no' })).toEqual([true, 'printed']);
    expect(await read({ headingNumbersText: false })).toEqual([false, 'printed']);
    expect(await read({ headingNumbers: false, headingNumbersDiagram: true })).toEqual([
      false,
      'printed',
    ]);
    expect(await read({ headingNumbersDiagram: 'tree' })).toEqual([true, 'tree']);
    expect(await read({ headingNumbersDiagram: 'hidden' })).toEqual([true, 'hidden']);
    expect(await read({ headingNumbersDiagram: 'odd' })).toEqual([true, 'printed']);
    expect(writes).toHaveLength(0);
  });

  it('keep the images cut out as PNG unless JPEG was chosen, with a quality of 90 where none is kept', async () => {
    const read = async (more: object) => {
      vi.mocked(settingsLoad).mockResolvedValueOnce({
        settings: { person: 'kept-id', ...more },
        setAside: null,
      });
      await settings.load();
      return settings.value.snippetImages;
    };
    expect(await read({})).toEqual({ format: 'png', quality: 90 });
    expect(await read({ snippetImages: { format: 'jpeg' } })).toEqual({
      format: 'jpeg',
      quality: 90,
    });
    expect(await read({ snippetImages: { format: 'jpeg', quality: 60 } })).toEqual({
      format: 'jpeg',
      quality: 60,
    });
    // Kept while PNG is chosen, so that choosing JPEG again has it as it was.
    expect(await read({ snippetImages: { format: 'png', quality: 70 } })).toEqual({
      format: 'png',
      quality: 70,
    });
    // What is no choice is the default, and a quality is held to 1 to 100 as a whole number.
    expect(await read({ snippetImages: { format: 'gif', quality: 'high' } })).toEqual({
      format: 'png',
      quality: 90,
    });
    expect((await read({ snippetImages: { format: 'jpeg', quality: 250 } })).quality).toBe(100);
    expect((await read({ snippetImages: { format: 'jpeg', quality: 0 } })).quality).toBe(1);
    expect((await read({ snippetImages: { format: 'jpeg', quality: 72.6 } })).quality).toBe(73);
    expect(await read({ snippetImages: 'jpeg' })).toEqual({ format: 'png', quality: 90 });
    expect(writes).toHaveLength(0);
  });

  it('whose first writing fails are said to be unsaved, not unread', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(settingsLoad).mockResolvedValueOnce({ settings: {}, setAside: null });
    const loading = settings.load();
    await settle();
    writes[0].reject(new Error('read-only'));
    await loading;
    expect(toasts.list.find((t) => t.kind === 'error')?.message).toBe(
      'The settings could not be saved',
    );
    expect(settings.loaded).toBe(true);
    error.mockRestore();
  });
});

describe('the writer as an author', () => {
  it('is their name, organisation, email and ORCID, and nobody without a name', async () => {
    const { defaultSettings } = await import('$lib/api/system');
    expect(
      authorOf({
        ...defaultSettings,
        firstName: ' Anna ',
        lastName: 'Lind',
        organization: 'University of Oslo',
        position: 'Professor',
        address: 'Blindern',
        phone: '+47 22 85 50 50',
        contactEmail: 'anna@example.org',
        orcid: '0000-0002-1825-0097',
      }),
    ).toEqual({
      name: 'Anna Lind',
      affiliation: 'University of Oslo',
      email: 'anna@example.org',
      orcid: '0000-0002-1825-0097',
    });
    expect(authorOf({ ...defaultSettings, lastName: 'Lind' })).toEqual({ name: 'Lind' });
    expect(authorOf({ ...defaultSettings, organization: 'Oslo', firstName: ' ' })).toBeNull();
  });
});

describe('how the files are shown, as it was kept', () => {
  it('is read with care: what is not one of the choices is the default', async () => {
    const { filesViewOf } = await import('./settings.svelte');
    const first = ['folder', 'name', 'size', 'reference'];
    const view = filesViewOf(undefined);
    expect({ ...view, columns: view.columns.map((c) => c.id) }).toEqual({
      mode: 'list',
      size: 'medium',
      sort: 'name',
      descending: false,
      below: false,
      columns: first,
    });
    const kept = filesViewOf({
      mode: 'grid',
      size: 'large',
      sort: 'folder',
      descending: true,
      below: true,
      columns: [{ id: 'added', width: 120 }],
    });
    expect(kept).toEqual({
      mode: 'grid',
      size: 'large',
      sort: 'folder',
      descending: true,
      below: true,
      columns: [{ id: 'added', width: 120 }],
    });
    // The sorts by year, title and publisher went with their columns (record 0168).
    const wrong = filesViewOf({ mode: 'tiles', size: 9, sort: 'year', below: 'yes', columns: 3 });
    expect({ ...wrong, columns: wrong.columns.map((c) => c.id) }).toEqual({
      mode: 'list',
      size: 'medium',
      sort: 'name',
      descending: false,
      below: false,
      columns: first,
    });
  });
});

describe('how the page of the notebook was left, as it was kept', () => {
  it('is read with care, and takes the width of the list kept on its own before', async () => {
    const { notebookViewOf, NOTEBOOK_VIEW } = await import('./settings.svelte');
    expect(notebookViewOf(undefined)).toEqual(NOTEBOOK_VIEW);
    expect(notebookViewOf(undefined, 410).list).toBe(410);
    expect(
      notebookViewOf({ asList: true, camera: { cx: 'x', cy: 0, k: 1 }, stackAs: 'text' }),
    ).toMatchObject({ asList: true, camera: null, stackAs: 'text' });
    expect(
      notebookViewOf(
        {
          box: 'b1',
          stack: 's1',
          tags: ['owls', 3, ''],
          asList: 'yes',
          camera: { cx: 10, cy: -4, k: 1.5 },
          list: 300,
          note: -2,
          sortBy: 'name',
        },
        410,
      ),
    ).toEqual({
      box: 'b1',
      stack: 's1',
      tags: ['owls'],
      asList: false,
      camera: { cx: 10, cy: -4, k: 1.5 },
      stackAs: 'stack',
      list: 300,
      note: NOTEBOOK_VIEW.note,
      sortBy: 'name',
      descending: false,
    });
  });
});

describe('how Snippets stands in the list, and how the projects are sorted, as it was kept', () => {
  it('has nothing unfolded under Snippets where nothing is kept, and reads what was', async () => {
    const { snippetsListOf } = await import('./settings.svelte');
    expect(snippetsListOf(undefined)).toEqual({ unfolded: [] });
    expect(snippetsListOf({ unfolded: ['b1', 3, ''] })).toEqual({ unfolded: ['b1'] });
    expect(snippetsListOf({ folded: ['b1'] })).toEqual({ unfolded: [] });
  });

  it('sorts the projects by name from A to Z where nothing is kept, the last changed first by date', async () => {
    const { projectsSortOf } = await import('./settings.svelte');
    expect(projectsSortOf(undefined)).toEqual({ by: 'name', descending: false });
    expect(projectsSortOf({ by: 'changed' })).toEqual({ by: 'changed', descending: true });
    expect(projectsSortOf({ by: 'changed', descending: false })).toEqual({
      by: 'changed',
      descending: false,
    });
    expect(projectsSortOf({ by: 'size' })).toEqual({ by: 'name', descending: false });
  });
});
