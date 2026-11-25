import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// The place is mounted and changed under it, so with the browser's Svelte.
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
const opened = vi.hoisted(() => ({
  theNotebook: { current: null, failure: null as string | null },
}));
vi.mock('$lib/notebook/open.svelte', () => opened);
// What the core says of a picture taken in: itself, as the store keeps it, by a hash of its name.
const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(async () => {}),
  notebookTakeDropped: vi.fn(async () => {}),
  notebookTakeWhole: vi.fn(async (_ticket: string, name: string) => {
    const file = { hash: name.padEnd(64, 'x'), name, size: 3, width: null, alt: '' };
    return { file, shown: file, time: null, taken: null, place: null };
  }),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<object>()),
  ...api,
}));

const { flushSync, mount, unmount } = await import('svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { NOTEBOOK_VIEW } = await import('$lib/state/settings.svelte');
const { places } = await import('./places.svelte');
const { FIRST_BOX } = await import('$lib/notebook/model/boxes');
const { default: SnippetsPlace } = await import('./SnippetsPlace.svelte');

let done = () => {};

beforeAll(() => {
  // Not in jsdom: the list measures its rows by it.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

beforeEach(() => {
  settings.value.notebookView = structuredClone(NOTEBOOK_VIEW);
  places.begin();
});

afterEach(() => {
  done();
  done = () => {};
});

function setUp(notebook: InstanceType<typeof Notebook> | null) {
  const target = document.createElement('div');
  document.body.append(target);
  const place = mount(SnippetsPlace, { target, props: { notebook } });
  flushSync();
  done = () => {
    unmount(place);
    target.remove();
  };
  const q = <E extends HTMLElement = HTMLElement>(selector: string) =>
    document.querySelector<E>(selector);
  const rows = () =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-phone-row]')).map((r) =>
      r.querySelector('[data-phone-row-title]')!.textContent!.trim(),
    );
  const find = (words: string) => {
    const field = q<HTMLInputElement>('[data-phone-find]')!;
    field.value = words;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };
  return { target, q, rows, find };
}

describe('the snippets, on the phone', () => {
  it('says the notebook is empty, and makes a snippet that is opened, fresh', () => {
    const nb = new Notebook();
    const { q } = setUp(nb);
    expect(q('[data-phone-empty]')!.dataset.phoneEmpty).toBe('empty');
    q('[data-phone-new]')!.click();
    flushSync();
    expect(nb.snippets.size).toBe(1);
    const [snippet] = nb.list;
    expect(places.current).toEqual({ at: 'note', snippet: snippet.id, fresh: true });
    // A text snippet, named as names are, by the time.
    expect(snippet.kind).toBe('text');
    expect(snippet.name).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    expect(snippet.about.way).toBe('written');
  });

  it('has the three ways to catch in a row at its foot, each one press', () => {
    const { q, target } = setUp(new Notebook());
    const ways = Array.from(target.querySelectorAll<HTMLElement>('[data-phone-ways] button'));
    expect(ways.map((w) => w.dataset.phoneWay)).toEqual(['write', 'photograph', 'picture']);
    expect(ways.map((w) => w.textContent!.trim())).toEqual(['Write', 'Photograph', 'Picture']);
    // Photograph opens the system's camera, Picture its choosing, by a hidden field each.
    const camera = q<HTMLInputElement>('[data-phone-way-input="photograph"]')!;
    const picker = q<HTMLInputElement>('[data-phone-way-input="picture"]')!;
    expect(camera.getAttribute('capture')).toBe('environment');
    expect(picker.multiple).toBe(true);
    const clicked = vi.fn();
    camera.addEventListener('click', (e) => (e.preventDefault(), clicked('camera')));
    picker.addEventListener('click', (e) => (e.preventDefault(), clicked('picker')));
    q('[data-phone-way="picture"]')!.click();
    expect(clicked.mock.calls).toEqual([['picker']]);
    // Photograph is the camera screen, which is told where what it takes goes.
    q('[data-phone-way="photograph"]')!.click();
    expect(places.current).toEqual({ at: 'camera', box: FIRST_BOX });
    places.up();
    // Where the web view's camera was found too small, the system's camera, at once.
    localStorage.setItem('glaukopis-phone-camera', 'system');
    q('[data-phone-way="photograph"]')!.click();
    expect(clicked.mock.calls).toEqual([['picker'], ['camera']]);
    expect(places.current).toEqual({ at: 'notes' });
    localStorage.removeItem('glaukopis-phone-camera');
  });

  it('makes pictures chosen image snippets in the box in view, several one stack, at the top of the list, and stays', async () => {
    const nb = new Notebook();
    const box = nb.addBox('Ideas');
    settings.value.notebookView.box = box;
    nb.addTextSnippet({ name: 'Older', box, made: '2020-01-01T00:00:00.000Z' });
    const { q, rows } = setUp(nb);
    const picker = q<HTMLInputElement>('[data-phone-way-input="picture"]')!;
    const choose = (...names: string[]) => {
      const files = names.map(
        (n) => new File([new Uint8Array([1, 2, 3])], n, { type: 'image/png' }),
      );
      Object.defineProperty(picker, 'files', { value: files, configurable: true });
      picker.dispatchEvent(new Event('change', { bubbles: true }));
    };
    choose('one.png');
    await vi.waitFor(() => expect(nb.snippets.size).toBe(2));
    flushSync();
    const one = nb.list.find((s) => s.kind === 'image')!;
    expect(one).toMatchObject({ box, in: null });
    expect(one.about.way).toBe('file');
    expect(rows()[0]).toBe(one.name);
    choose('two.png', 'three.png');
    await vi.waitFor(() => expect(nb.stacks.size).toBe(1));
    flushSync();
    const [stack] = [...nb.stacks.values()];
    expect(stack.snippets).toHaveLength(2);
    expect(stack.box).toBe(box);
    const first = document.querySelector<HTMLElement>('[data-phone-row], [data-phone-stack-row]')!;
    expect(first.dataset.phoneStackRow).toBe(stack.id);
    expect(places.current).toEqual({ at: 'notes' });
    settings.value.notebookView.box = null;
  });

  it('names a new snippet with what names begin with, where the document says it', () => {
    const nb = new Notebook();
    nb.setPrefix('Idea');
    const { q } = setUp(nb);
    q('[data-phone-new]')!.click();
    flushSync();
    expect(nb.list[0].name).toMatch(/^Idea \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  });

  it('says the notebook could not be read, with what the reading said', () => {
    opened.theNotebook.failure = 'The notebook was written by a later version';
    const { q } = setUp(null);
    const empty = q('[data-phone-empty]')!;
    expect(empty.dataset.phoneEmpty).toBe('unreadable');
    expect(empty.textContent).toContain('The notebook was written by a later version');
    expect(q('[data-phone-new]')).toBeNull();
    opened.theNotebook.failure = null;
  });

  it('shows the snippets newest first, finds by a word, and shows all again by the ×', () => {
    const nb = new Notebook();
    nb.addTextSnippet({ name: 'Owls', made: '2026-11-20T10:00:00.000Z' });
    // Given no name, a snippet is named by the time it was made.
    const words = nb.addTextSnippet({ made: '2026-11-21T10:00:00.000Z' });
    nb.addText(words, 'Grey-eyed Athena');
    const named = nb.snippet(words)!.name;
    const { q, rows, find } = setUp(nb);
    expect(rows()).toEqual([named, 'Owls']);
    find('athena');
    expect(rows()).toEqual([named]);
    find('nothing like it');
    expect(q('[data-phone-empty]')!.dataset.phoneEmpty).toBe('nothing-found');
    q('[data-phone-find-clear]')!.click();
    flushSync();
    expect(rows()).toEqual([named, 'Owls']);
  });

  it('opens a snippet when its row is pressed', () => {
    const nb = new Notebook();
    const id = nb.addSnippet({ name: 'Owls' });
    const { q } = setUp(nb);
    q(`[data-phone-row="${id}"]`)!.click();
    expect(places.current).toEqual({ at: 'note', snippet: id });
  });

  it('is narrowed by the filter: a box, a tag, and all snippets again; Back closes the sheet', () => {
    const nb = new Notebook();
    const box = nb.addBox('Birds');
    nb.addSnippet({ name: 'In the box', box, made: '2026-11-20T10:00:00.000Z' });
    nb.addSnippet({ name: 'Tagged', tags: ['athena'], made: '2026-11-21T10:00:00.000Z' });
    nb.addSnippet({ name: 'Plain', made: '2026-11-22T10:00:00.000Z' });
    const { q, rows } = setUp(nb);
    expect(q('[data-phone-filter]')!.hasAttribute('data-on')).toBe(false);

    q('[data-phone-filter]')!.click();
    flushSync();
    expect(q('[data-phone-sheet]')).not.toBeNull();
    q(`[data-phone-filter-box="${box}"]`)!.click();
    flushSync();
    expect(rows()).toEqual(['In the box']);
    expect(q('[data-phone-filter]')!.hasAttribute('data-on')).toBe(true);

    q('[data-phone-filter-box="all"]')!.click();
    q('[data-phone-filter-tag="athena"]')!.click();
    flushSync();
    expect(rows()).toEqual(['Tagged']);

    // A new snippet is made with the tags that are on, in the box that receives.
    places.back();
    flushSync();
    expect(q('[data-phone-sheet]')).toBeNull();
    expect(places.current).toEqual({ at: 'notes' });
    q('[data-phone-new]')!.click();
    const made = nb.list[0];
    expect(made.tags).toEqual(['athena']);
    expect(made.box).toBe(nb.receiving);
  });

  it('closes the filter by Done, and one step less is left', () => {
    const nb = new Notebook();
    nb.addSnippet({ name: 'Owls' });
    const { q } = setUp(nb);
    const before = places.depth;
    q('[data-phone-filter]')!.click();
    flushSync();
    expect(places.depth).toBe(before + 1);
    q('[data-phone-filter-done]')!.click();
    flushSync();
    expect(q('[data-phone-sheet]')).toBeNull();
    expect(places.depth).toBe(before);
  });

  it('shows a stack as a row with its name and count among the snippets, and not what lies in it', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addSnippet({ name: 'Owls', made: '2026-11-20T10:00:00.000Z' });
    const b = nb.addSnippet({ name: 'Athena', made: '2026-11-21T10:00:00.000Z' });
    nb.addSnippet({ name: 'Plain', made: '2026-11-22T10:00:00.000Z' });
    const stack = nb.stack([a, b])!;
    nb.renameStack(stack, 'Birds');
    nb.transact(() => nb.yStacks.get(stack)!.set('made', '2026-11-21T12:00:00.000Z'));
    const { q, rows } = setUp(nb);
    expect(rows()).toEqual(['Plain']);
    const row = q(`[data-phone-stack-row="${stack}"]`)!;
    expect(row.querySelector('[data-phone-row-title]')!.textContent!.trim()).toBe('Birds');
    expect(row.querySelector('[data-phone-row-count]')!.textContent!.trim()).toBe('2 snippets');
    // It stands where its time puts it: after Plain, which is newer, and nothing else is older.
    const order = Array.from(
      document.querySelectorAll<HTMLElement>('[data-phone-row], [data-phone-stack-row]'),
    ).map((r) => r.dataset.phoneRow ?? r.dataset.phoneStackRow);
    expect(order).toEqual([nb.list.find((s) => s.name === 'Plain')!.id, stack]);
  });

  it('opens a stack when its row is pressed', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addSnippet({ name: 'Owls' });
    const stack = nb.stack([a])!;
    const { q } = setUp(nb);
    q(`[data-phone-stack-row="${stack}"]`)!.click();
    expect(places.current).toEqual({ at: 'stack', stack });
  });

  it('says one stack of one snippet is one snippet', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const stack = nb.stack([nb.addSnippet({ name: 'Owls' })])!;
    const { q } = setUp(nb);
    expect(q(`[data-phone-stack-row="${stack}"] [data-phone-row-count]`)!.textContent!.trim()).toBe(
      '1 snippet',
    );
  });

  it('is flat where words are asked for: each snippet found says its stack, and no stack is a row', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const a = nb.addSnippet({ name: 'Owls', made: '2026-11-20T10:00:00.000Z' });
    nb.addText(a, 'grey eyes');
    const b = nb.addSnippet({ name: 'Plain', made: '2026-11-21T10:00:00.000Z' });
    nb.addText(b, 'grey sky');
    const stack = nb.stack([a])!;
    nb.renameStack(stack, 'Birds');
    const { q, rows, find } = setUp(nb);
    find('grey');
    expect(rows()).toEqual(['Plain', 'Owls']);
    expect(q('[data-phone-stack-row]')).toBeNull();
    const says = Array.from(document.querySelectorAll<HTMLElement>('[data-phone-row]')).map(
      (r) => r.querySelector('[data-phone-row-stack]')?.textContent?.trim() ?? null,
    );
    expect(says).toEqual([null, 'Birds']);
    // What is searched for is kept while the page lives: it is cleared for the next test.
    q('[data-phone-find-clear]')!.click();
    flushSync();
  });

  it('is not said to be empty where only stacks are there', () => {
    const nb = new Notebook();
    nb.load(null, []);
    const stack = nb.stack([nb.addSnippet({ name: 'Owls' })])!;
    nb.takeOut([nb.stacks.get(stack)!.snippets[0]], null);
    const { q } = setUp(nb);
    expect(q('[data-phone-empty]')).toBeNull();
    expect(q(`[data-phone-stack-row="${stack}"]`)).not.toBeNull();
  });
});

describe('the snippets of two kinds, on the phone', () => {
  const image = (letter: string) => ({
    hash: letter.repeat(64),
    extension: 'png',
    name: `${letter}.png`,
  });

  /** Two texts and two images, the stack among them holding one of each. */
  function mixed() {
    const nb = new Notebook();
    nb.load(null, []);
    const words = nb.addTextSnippet({
      name: 'Owls',
      made: '2026-11-20T10:00:00.000Z',
    });
    nb.addText(words, 'Grey-eyed Athena and her owl');
    const plate = nb.addImageSnippet(image('a'), {
      name: 'The plate',
      made: '2026-11-21T10:00:00.000Z',
    });
    nb.holdFile(image('a'), null);
    nb.setFileText('a'.repeat(64), 'Words read\nin the plate');
    const other = nb.addTextSnippet({ name: 'Other', made: '2026-11-22T10:00:00.000Z' });
    const second = nb.addImageSnippet(image('b'), {
      name: 'Second plate',
      made: '2026-11-23T10:00:00.000Z',
    });
    const stack = nb.stack([other, second])!;
    nb.renameStack(stack, 'Pairs');
    return { nb, words, plate, other, second, stack };
  }

  const kindRows = (target: ParentNode) =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-phone-row]')).map((r) => ({
      title: r.querySelector('[data-phone-row-title]')!.textContent!.trim(),
      words: r.querySelector('[data-phone-row-words]')!.textContent!.trim(),
      picture: !!r.querySelector('.thumb'),
    }));

  it('says under each name a line of what it holds: the first words of a text, and of an image the words read in it, with its picture small at the right', () => {
    const { nb } = mixed();
    const { target } = setUp(nb);
    const rows = kindRows(target);
    expect(rows).toEqual([
      { title: 'The plate', words: 'Words read in the plate', picture: true },
      { title: 'Owls', words: 'Grey-eyed Athena and her owl', picture: false },
    ]);
  });

  it('has a line there for a snippet that holds no words, so that every row is of one height', () => {
    const nb = new Notebook();
    nb.load(null, []);
    nb.addImageSnippet(image('c'), { name: 'Unread' });
    const { target } = setUp(nb);
    expect(kindRows(target)).toEqual([{ title: 'Unread', words: '', picture: true }]);
  });

  it('is narrowed to text or to image by the filter, each pressed on and off, flat and saying the stack', () => {
    const { nb, other, second } = mixed();
    const { q, rows } = setUp(nb);
    q('[data-phone-filter]')!.click();
    flushSync();
    q('[data-phone-filter-kind="image"]')!.click();
    flushSync();
    expect(q('[data-phone-filter-kind="image"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toEqual(['Second plate', 'The plate']);
    // Flat: the stack is no row, and the one in it says so.
    expect(q('[data-phone-stack-row]')).toBeNull();
    expect(q(`[data-phone-row="${second}"] [data-phone-row-stack]`)!.textContent).toContain(
      'Pairs',
    );
    expect(q('[data-phone-filter]')!.hasAttribute('data-on')).toBe(true);

    // The other kind in its place.
    q('[data-phone-filter-kind="text"]')!.click();
    flushSync();
    expect(q('[data-phone-filter-kind="image"]')!.getAttribute('aria-pressed')).toBe('false');
    expect(rows()).toEqual(['Other', 'Owls']);
    expect(q(`[data-phone-row="${other}"] [data-phone-row-stack]`)).not.toBeNull();

    // Pressed again, the kind lets go.
    q('[data-phone-filter-kind="text"]')!.click();
    flushSync();
    expect(q('[data-phone-filter-kind="text"]')!.getAttribute('aria-pressed')).toBe('false');
    expect(rows()).toEqual(['The plate', 'Owls']);
    expect(q('[data-phone-stack-row]')).not.toBeNull();
    expect(q('[data-phone-filter]')!.hasAttribute('data-on')).toBe(false);
  });

  it('says how many filters are on with the kind counted, and goes on with words asked for', () => {
    const { nb } = mixed();
    const { q, rows, find } = setUp(nb);
    q('[data-phone-filter]')!.click();
    flushSync();
    q('[data-phone-filter-kind="text"]')!.click();
    flushSync();
    expect(q('[data-phone-filter]')!.getAttribute('aria-label')).toBe('Filter: 1 on');
    find('athena');
    expect(rows()).toEqual(['Owls']);
    find('plate');
    expect(q('[data-phone-empty]')!.dataset.phoneEmpty).toBe('nothing-found');
    // What was asked for is let go, for the tests after this.
    find('');
    q('[data-phone-filter-kind="text"]')!.click();
    flushSync();
  });
});
