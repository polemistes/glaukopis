import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EditorView } from 'prosemirror-view';
import type { NotebookFile } from '$lib/api/notebook';

// The view is mounted and written in, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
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

// A file is taken in by the core, which the tests have none of: what it says
// of the file is made here, and what is made of it in the notebook is the page's.
const api = vi.hoisted(() => ({
  notebookTakePiece: vi.fn(),
  notebookTakeWhole: vi.fn(),
  notebookTakeDropped: vi.fn(),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  ...api,
}));

// The scripts' hooks are set, as where the harness asked for them.
vi.mock('$lib/shell/testing', () => ({
  testing: true,
  testHook: (name: string, value: unknown) => {
    (window as unknown as Record<string, unknown>)[name] = value;
  },
}));

// What the editor measures as it scrolls to the cursor, which jsdom does not lay out.
const none = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
Range.prototype.getClientRects ??= none;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();

const { flushSync, mount, tick, unmount } = await import('svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { FIRST_BOX } = await import('$lib/notebook/model/boxes');
const { viewsByDom } = await import('$lib/editor/ui.svelte');
const { toasts } = await import('$lib/ui/toast.svelte');
const { pictures } = await import('$lib/figures/pictures.svelte');
const { places } = await import('./places.svelte');
const { default: SnippetView } = await import('./SnippetView.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
});

const settle = async () => {
  await tick();
  await new Promise((resolve) => setTimeout(resolve, 30));
  flushSync();
};

async function setUp(fresh = false) {
  const notebook = new Notebook();
  const id = notebook.addTextSnippet();
  // As a snippet read from the disk: nothing to undo yet.
  notebook.undoManager.clear();
  // The steps begun anew, as the page begins them when it starts: one snippet gone to from the snippets.
  places.begin();
  places.go({ at: 'note', snippet: id, fresh });
  const target = document.createElement('div');
  document.body.append(target);
  const view = mount(SnippetView, { target, props: { notebook, id, fresh } });
  flushSync();
  await settle();
  done = () => {
    unmount(view);
    target.remove();
  };
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    document.querySelector<T>(selector);
  const press = async (selector: string) => {
    const button = find<HTMLButtonElement>(selector);
    expect(button, selector).toBeTruthy();
    button!.click();
    flushSync();
    await settle();
  };
  const typeIn = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };
  const key = (input: HTMLInputElement, key: string) => {
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    flushSync();
  };
  const editor = () =>
    viewsByDom.get(target.querySelector<HTMLElement>('[data-phone-text] .ProseMirror')!) as
      EditorView | undefined;
  /** The hidden field of a tool is given files, as the system's picker or the camera gives them. */
  const choose = async (tool: 'file' | 'photograph', files: File[]) => {
    const input = find<HTMLInputElement>(`[data-phone-input="${tool}"]`)!;
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    await settle();
  };
  return { notebook, id, target, find, press, typeIn, key, editor, choose };
}

/** What the core says of a file taken in: the file as the store keeps it, and the same shown where it is a picture. */
function taken(name: string, hash: string, picture: boolean): NotebookFile {
  const file = { hash, name, size: 10, width: 100, alt: '' } as NotebookFile['file'];
  return {
    file,
    shown: picture ? file : null,
    time: null,
    taken: '2026-11-15T14:03:22',
    place: null,
  };
}

const HASH = (letter: string) => letter.repeat(64);
const file = (name: string) => new File([new Uint8Array([1, 2, 3])], name);

/** The kinds of the blocks of the text, with the hash of the file of each that holds one. */
function blocks(view: EditorView): string[] {
  const out: string[] = [];
  view.state.doc.forEach((node) =>
    out.push(
      node.type.name === 'figure' || node.type.name === 'file'
        ? `${node.type.name}:${(node.attrs.file ?? node.attrs.hash) as string}`
        : `${node.type.name}:${node.textContent}`,
    ),
  );
  return out;
}

describe('a snippet on the phone', () => {
  it('has Done where it was made to be written in, which leads back to the snippets and keeps what was written', async () => {
    const { notebook, id, find, press, editor } = await setUp(true);
    expect(find('[data-phone-done]')!.textContent!.trim()).toBe('Done');
    const view = editor()!;
    view.dispatch(view.state.tr.insertText('An owl'));
    await press('[data-phone-done]');
    expect(places.current).toEqual({ at: 'notes' });
    done();
    done = () => {};
    expect(notebook.snippet(id)).toBeTruthy();
  });

  it('has no Done where it was opened from the list', async () => {
    const { find } = await setUp(false);
    expect(find('[data-phone-done]')).toBeNull();
  });

  it('is not kept where it was made to be written in and its place is left with nothing written, and nothing is left to undo', async () => {
    const { notebook, id, press } = await setUp(true);
    await press('[data-phone-done]');
    done();
    done = () => {};
    expect(notebook.snippet(id)).toBeUndefined();
    expect(notebook.canUndo).toBe(false);
  });

  it('is kept, left with nothing written, where it was given a name or a tag, or opened from the list', async () => {
    for (const change of ['name', 'tag', 'opened'] as const) {
      const { notebook, id, find, typeIn } = await setUp(change !== 'opened');
      if (change === 'name') typeIn(find<HTMLInputElement>('[data-phone-name]')!, 'Owls');
      if (change === 'tag') notebook.addTag([id], 'birds');
      done();
      done = () => {};
      expect(notebook.snippet(id), change).toBeTruthy();
    }
  });

  it('stands with its id, its name, its tags, its box, its text and the row of tools', async () => {
    const { target, id, find, editor } = await setUp();
    expect(target.querySelector(`[data-phone-note="${id}"]`)).toBeTruthy();
    expect(find('[data-phone-name]')).toBeTruthy();
    expect(find('[data-tag-field]')).toBeTruthy();
    expect(find('[data-phone-box]')!.textContent).toContain('Unsorted');
    expect(editor()).toBeTruthy();
    const tools = [...target.querySelectorAll<HTMLElement>('[data-phone-tool]')];
    expect(tools.map((b) => b.dataset.phoneTool)).toEqual([
      'bold',
      'italic',
      'list',
      'todo',
      'file',
      'photograph',
      'undo',
    ]);
  });

  it('keeps the name written as the snippet’s', async () => {
    const { notebook, id, find, typeIn } = await setUp();
    typeIn(find<HTMLInputElement>('[data-phone-name]')!, 'A thought ');
    expect(notebook.snippet(id)!.name).toBe('A thought');
  });

  it('adds a tag and takes it away, each a step of undo', async () => {
    const { notebook, id, find, typeIn, key } = await setUp();
    const field = find<HTMLInputElement>('[data-tag-field]')!;
    typeIn(field, 'owls');
    key(field, 'Enter');
    expect(notebook.snippet(id)!.tags).toEqual(['owls']);
    typeIn(field, 'Homer,');
    expect(notebook.snippet(id)!.tags).toEqual(['Homer', 'owls']);
    find<HTMLButtonElement>('[data-tag="owls"] button')!.click();
    flushSync();
    expect(notebook.snippet(id)!.tags).toEqual(['Homer']);
    notebook.undo();
    flushSync();
    expect(notebook.snippet(id)!.tags).toEqual(['Homer', 'owls']);
  });

  it('moves the snippet to another box, and into a new box, by the sheet of the boxes', async () => {
    const { notebook, id, find, press, typeIn } = await setUp();
    const ideas = notebook.addBox('Ideas');
    flushSync();
    await press('[data-phone-box]');
    expect(find(`[data-phone-box-row="${FIRST_BOX}"]`)!.getAttribute('aria-current')).toBe('true');
    await press(`[data-phone-box-row="${ideas}"]`);
    expect(notebook.snippet(id)!.box).toBe(ideas);
    expect(find('[data-phone-boxes]')).toBeNull();
    expect(find('[data-phone-box]')!.textContent).toContain('Ideas');

    await press('[data-phone-box]');
    typeIn(find<HTMLInputElement>('[data-phone-box-name]')!, 'Later');
    await press('[data-phone-box-new]');
    const later = notebook.boxes.find((b) => b.name === 'Later');
    expect(later).toBeTruthy();
    expect(notebook.snippet(id)!.box).toBe(later!.id);
    expect(find('[data-phone-boxes]')).toBeNull();
  });

  it('puts the snippet in a stack of its box at the end, by the sheet of the stacks from More, and says the stack', async () => {
    const { notebook, id, find, press } = await setUp();
    const other = notebook.addSnippet({ name: 'Wings' });
    const owls = notebook.stack([other, notebook.addSnippet({ name: 'Eyes' })])!;
    notebook.renameStack(owls, 'Owls');
    flushSync();
    expect(find('[data-phone-in-stack]')).toBeNull();
    await press('[data-phone-more]');
    await press('[data-phone-stack-put]');
    // The menu is closed, and the sheet of the stacks is open in its place.
    expect(find('[data-phone-stack-put]')).toBeNull();
    expect(find('[data-phone-stacks]')).toBeTruthy();
    expect(find('[data-phone-stack-take-out]')).toBeNull();
    expect(find(`[data-phone-stack-choice="${owls}"]`)!.textContent).toContain('Owls');
    await press(`[data-phone-stack-choice="${owls}"]`);
    expect(find('[data-phone-stacks]')).toBeNull();
    const held = notebook.stacks.get(owls)!.snippets;
    expect(held).toHaveLength(3);
    expect(held.at(-1)).toBe(id);
    expect(notebook.snippet(id)!.in).toBe(owls);
    expect(find('[data-phone-in-stack]')!.textContent).toContain('Owls');
  });

  it('is put in one step of undo, which takes it out again', async () => {
    const { notebook, id, press } = await setUp();
    const stack = notebook.stack([notebook.addSnippet({ name: 'Wings' })])!;
    notebook.undoManager.clear();
    flushSync();
    await press('[data-phone-more]');
    await press('[data-phone-stack-put]');
    await press(`[data-phone-stack-choice="${stack}"]`);
    expect(notebook.snippet(id)!.in).toBe(stack);
    notebook.undo();
    flushSync();
    expect(notebook.snippet(id)!.in).toBeNull();
    expect(notebook.stacks.get(stack)!.snippets).toHaveLength(1);
  });

  it('offers the stacks of its own box only, the ones in a stack set in under it, and a stack with no name as a stack', async () => {
    const { notebook, id, find, press } = await setUp();
    const ideas = notebook.addBox('Ideas');
    const here = notebook.addSnippet({ name: 'A' });
    const inner = notebook.addSnippet({ name: 'B' });
    const elsewhere = notebook.addSnippet({ name: 'C', box: ideas });
    const outer = notebook.stack([here])!;
    notebook.renameStack(outer, 'Outer');
    const nested = notebook.stack([inner])!;
    notebook.putInStack([nested], outer);
    const away = notebook.stack([elsewhere])!;
    flushSync();
    await press('[data-phone-more]');
    await press('[data-phone-stack-put]');
    const choices = [...document.querySelectorAll<HTMLElement>('[data-phone-stack-choice]')];
    expect(choices.map((c) => c.dataset.phoneStackChoice)).toEqual([outer, nested]);
    expect(choices.map((c) => c.textContent!.trim())).toEqual(['Outer', 'Stack']);
    expect(choices[0].style.getPropertyValue('--depth')).toBe('0');
    expect(choices[1].style.getPropertyValue('--depth')).toBe('1');
    expect(find(`[data-phone-stack-choice="${away}"]`)).toBeNull();
    // The stack set in is chosen as any other, and the snippet takes its box.
    await press(`[data-phone-stack-choice="${nested}"]`);
    expect(notebook.snippet(id)!.in).toBe(nested);
    expect(notebook.snippet(id)!.box).toBe(notebook.snippet(inner)!.box);
  });

  it('says there are no stacks in its box where there are none', async () => {
    const { notebook, find, press } = await setUp();
    const ideas = notebook.addBox('Ideas');
    notebook.stack([notebook.addSnippet({ name: 'C', box: ideas })]);
    flushSync();
    await press('[data-phone-more]');
    await press('[data-phone-stack-put]');
    expect(find('[data-phone-stack-none]')!.textContent).toContain('No stacks in this box');
    expect(find('[data-phone-stacks]')).toBeNull();
  });

  it('takes the snippet out of its stack, loose in its box, by the sheet opened from the stack’s button', async () => {
    const { notebook, id, find, press } = await setUp();
    const stack = notebook.stack([id, notebook.addSnippet({ name: 'Wings' })])!;
    notebook.renameStack(stack, 'Owls');
    flushSync();
    expect(find('[data-phone-in-stack]')!.textContent).toContain('Owls');
    await press('[data-phone-in-stack]');
    expect(find(`[data-phone-stack-choice="${stack}"]`)!.getAttribute('aria-current')).toBe('true');
    expect(find('[data-phone-stack-take-out]')!.textContent).toContain('Take out of the stack');
    await press('[data-phone-stack-take-out]');
    expect(find('[data-phone-stacks]')).toBeNull();
    expect(notebook.snippet(id)!.in).toBeNull();
    expect(notebook.stacks.get(stack)!.snippets).toHaveLength(1);
    expect(find('[data-phone-in-stack]')).toBeNull();
  });

  it('leaves the snippet where it is when the stack it lies in is pressed, and closes the sheet', async () => {
    const { notebook, id, find, press } = await setUp();
    const stack = notebook.stack([notebook.addSnippet({ name: 'Wings' }), id])!;
    flushSync();
    await press('[data-phone-in-stack]');
    await press(`[data-phone-stack-choice="${stack}"]`);
    expect(find('[data-phone-stacks]')).toBeNull();
    expect(notebook.stacks.get(stack)!.snippets).toHaveLength(2);
    expect(notebook.snippet(id)!.in).toBe(stack);
  });

  it('closes the sheet of the stacks at Back, and the snippet stays', async () => {
    const { notebook, id, find, press } = await setUp();
    notebook.stack([notebook.addSnippet({ name: 'Wings' })]);
    flushSync();
    await press('[data-phone-more]');
    await press('[data-phone-stack-put]');
    expect(find('[data-phone-stacks]')).toBeTruthy();
    places.back();
    flushSync();
    await settle();
    expect(find('[data-phone-stacks]')).toBeNull();
    expect(places.current).toMatchObject({ at: 'note', snippet: id });
  });

  it('is deleted from More, goes back to the snippets, and comes back by Undo in the line that says it', async () => {
    const { notebook, id, press } = await setUp();
    await press('[data-phone-more]');
    await press('[data-phone-delete]');
    expect(notebook.snippet(id)).toBeUndefined();
    expect(places.current).toEqual({ at: 'notes' });
    const told = toasts.list.at(-1)!;
    expect(told.message).toBe('Snippet deleted');
    expect(told.action!.label).toBe('Undo');
    told.action!.run();
    expect(notebook.snippet(id)).toBeTruthy();
  });

  it('goes back where the snippet is deleted elsewhere while it is shown', async () => {
    const { notebook, id } = await setUp();
    expect(places.current).toMatchObject({ at: 'note', snippet: id });
    notebook.deleteSnippets([id]);
    flushSync();
    await settle();
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('undoes by the row and redoes from More', async () => {
    const { notebook, id, find, press, typeIn, key } = await setUp();
    const undo = find<HTMLButtonElement>('[data-phone-tool="undo"]')!;
    expect(undo.disabled).toBe(true);
    const field = find<HTMLInputElement>('[data-tag-field]')!;
    typeIn(field, 'owls');
    key(field, 'Enter');
    expect(undo.disabled).toBe(false);
    await press('[data-phone-more]');
    expect(find<HTMLButtonElement>('[data-phone-redo]')!.disabled).toBe(true);
    await press('[data-phone-tool="undo"]');
    expect(notebook.snippet(id)!.tags).toEqual([]);
    await press('[data-phone-more]');
    expect(find<HTMLButtonElement>('[data-phone-redo]')!.disabled).toBe(false);
    await press('[data-phone-redo]');
    expect(notebook.snippet(id)!.tags).toEqual(['owls']);
    expect(find('[data-phone-redo]')).toBeNull();
  });

  it('sets bold and a list by the row, which keeps the cursor in the text and says what is on', async () => {
    const { notebook, id, find, editor } = await setUp(true);
    const view = editor()!;
    view.focus();
    find('[data-phone-text]')!.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    flushSync();
    const bold = find<HTMLButtonElement>('[data-phone-tool="bold"]')!;
    expect(bold.disabled).toBe(false);
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    bold.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    bold.click();
    flushSync();
    view.dispatch(view.state.tr.insertText('Strong'));
    flushSync();
    expect(bold.getAttribute('aria-pressed')).toBe('true');
    find<HTMLButtonElement>('[data-phone-tool="list"]')!.click();
    flushSync();
    expect(view.state.doc.firstChild!.attrs.kind).toBe('item');
    expect(find('[data-phone-tool="list"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(notebook.snippet(id)!.words).toContain('strong');
  });

  it('shows the source of a snippet, and opens its sheet', async () => {
    const notebook = new Notebook();
    const source = notebook.addSource({
      sort: 'web',
      url: 'https://owls.example/athena',
      title: 'The owl of Athena',
      read: '2026-11-15T14:03:22Z',
    });
    const id = notebook.addTextSnippet({ sources: [source] });
    notebook.undoManager.clear();
    places.begin();
    places.go({ at: 'note', snippet: id });
    const target = document.createElement('div');
    document.body.append(target);
    const view = mount(SnippetView, { target, props: { notebook, id } });
    done = () => {
      unmount(view);
      target.remove();
    };
    flushSync();
    await settle();
    const row = target.querySelector<HTMLButtonElement>(`[data-phone-source="${source}"]`)!;
    expect(row.textContent).toContain('The owl of Athena');
    row.click();
    flushSync();
    await settle();
    expect(document.querySelector('[data-phone-source-sheet]')).toBeTruthy();
  });

  it('is looked at once shown', async () => {
    const notebook = new Notebook();
    const id = notebook.addSnippet({ seen: false });
    expect(notebook.snippet(id)!.seen).toBe(false);
    const target = document.createElement('div');
    document.body.append(target);
    const view = mount(SnippetView, { target, props: { notebook, id } });
    flushSync();
    done = () => {
      unmount(view);
      target.remove();
    };
    expect(notebook.snippet(id)!.seen).toBe(true);
  });
});

describe('a text snippet on the phone, with pictures taken in', () => {
  const photographed = vi.fn();

  beforeEach(() => {
    api.notebookTakePiece.mockReset().mockResolvedValue(undefined);
    api.notebookTakeDropped.mockReset().mockResolvedValue(undefined);
    api.notebookTakeWhole.mockReset();
    photographed.mockReset();
    window.glaukopisAndroid = {
      ground: () => {},
      leave: () => {},
      asked: () => '{}',
      photographed,
    };
  });

  afterEach(() => {
    delete window.glaukopisAndroid;
  });

  /** The image snippets of the notebook, in the order they are kept. */
  const images = (notebook: InstanceType<typeof Notebook>) =>
    [...notebook.snippets.values()].filter((s) => s.kind === 'image');

  it('makes an image snippet of a picture chosen, beside the snippet and not in its text, with the file as its source', async () => {
    const { notebook, id, editor, press, choose } = await setUp();
    api.notebookTakeWhole.mockResolvedValueOnce(taken('plate.png', HASH('a'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('plate.png')]);
    // Nothing in the text of the snippet it was chosen in.
    expect(blocks(editor()!)).toEqual(['paragraph:']);
    const [image] = images(notebook);
    expect(image.image).toMatchObject({ hash: HASH('a'), name: 'plate.png' });
    expect(image.about.way).toBe('file');
    expect(notebook.sources.get(image.sources[0]!)).toMatchObject({
      sort: 'file',
      name: 'plate.png',
      taken: '2026-11-15T14:03:22',
    });
    expect(notebook.files.get(HASH('a'))?.name).toBe('plate.png');
    expect(notebook.snippet(id)!.kind).toBe('text');
  });

  it('says it, with Show, which goes to the image snippet', async () => {
    const { notebook, press, choose } = await setUp();
    api.notebookTakeWhole.mockResolvedValueOnce(taken('plate.png', HASH('a'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('plate.png')]);
    const told = toasts.list.at(-1)!;
    expect(told.message).toBe('Picture added');
    expect(told.action!.label).toBe('Show');
    told.action!.run();
    expect(places.current).toEqual({ at: 'note', snippet: images(notebook)[0].id });
  });

  it('makes one stack of several pictures chosen, and Show goes to the stack', async () => {
    const { notebook, press, choose } = await setUp();
    api.notebookTakeWhole
      .mockResolvedValueOnce(taken('one.png', HASH('d'), true))
      .mockResolvedValueOnce(taken('two.png', HASH('e'), true))
      .mockResolvedValueOnce(taken('three.png', HASH('f'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('one.png'), file('two.png'), file('three.png')]);
    expect(notebook.stacks.size).toBe(1);
    const stack = [...notebook.stacks.values()][0];
    expect(stack.snippets.map((id) => notebook.snippet(id)!.image!.hash.slice(-1))).toEqual([
      'd',
      'e',
      'f',
    ]);
    expect(api.notebookTakeWhole.mock.calls.map(([, name]) => name)).toEqual([
      'one.png',
      'two.png',
      'three.png',
    ]);
    const told = toasts.list.at(-1)!;
    expect(told.message).toBe('3 pictures added');
    told.action!.run();
    expect(places.current).toEqual({ at: 'stack', stack: stack.id });
  });

  it('lies in the stack of the snippet, after it', async () => {
    const { notebook, id, press, choose } = await setUp();
    const second = notebook.addTextSnippet();
    const stack = notebook.stack([id, second])!;
    api.notebookTakeWhole.mockResolvedValueOnce(taken('plate.png', HASH('a'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('plate.png')]);
    const [image] = images(notebook);
    expect(notebook.stacks.get(stack)!.snippets).toEqual([id, image.id, second]);
  });

  it('tells the Android part after a photograph that was taken in, and not after a picture chosen', async () => {
    const { notebook, press, choose } = await setUp();
    api.notebookTakeWhole.mockResolvedValue(taken('JPEG_1.jpg', HASH('a'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('plate.png')]);
    expect(photographed).not.toHaveBeenCalled();
    await press('[data-phone-tool="photograph"]');
    await choose('photograph', [file('JPEG_1.jpg')]);
    expect(photographed).toHaveBeenCalledTimes(1);
    expect(images(notebook).map((s) => s.about.way)).toEqual(['file', 'camera']);
  });

  it('does not tell the Android part where the photograph could not be taken in, and says so', async () => {
    const { notebook, press, choose } = await setUp();
    api.notebookTakeWhole.mockRejectedValueOnce(new Error('JPEG_1.jpg is larger than 50 MB'));
    await press('[data-phone-tool="photograph"]');
    await choose('photograph', [file('JPEG_1.jpg')]);
    expect(photographed).not.toHaveBeenCalled();
    expect(images(notebook)).toEqual([]);
    const told = toasts.list.at(-1)!;
    expect(told.kind).toBe('error');
    expect(told.message).toBe('Some files could not be taken in');
    expect(told.detail).toBe('JPEG_1.jpg is larger than 50 MB');
  });

  it('refuses a file that is no picture in words, sends none of it, and takes in the rest', async () => {
    const { notebook, press, choose } = await setUp();
    api.notebookTakeWhole.mockResolvedValueOnce(taken('plate.png', HASH('a'), true));
    await press('[data-phone-tool="file"]');
    await choose('file', [file('paper.pdf'), file('plate.png'), file('nothing.txt')]);
    expect(images(notebook)).toHaveLength(1);
    // Only the picture was sent.
    expect(api.notebookTakeWhole).toHaveBeenCalledTimes(1);
    expect(api.notebookTakePiece).toHaveBeenCalledTimes(1);
    const errors = toasts.list.filter((m) => m.kind === 'error');
    expect(errors).toHaveLength(1);
    expect(errors[0].message).toBe('Some files could not be taken in');
    expect(errors[0].detail).toBe(
      [
        'paper.pdf is not a picture. Only pictures can be added here.',
        'nothing.txt is not a picture. Only pictures can be added here.',
      ].join('\n'),
    );
  });

  it('has the two buttons not there to be pressed while a file is taken in', async () => {
    const { find, press, choose } = await setUp();
    let free: (value: NotebookFile) => void = () => {};
    api.notebookTakeWhole.mockImplementationOnce(
      () => new Promise<NotebookFile>((resolve) => (free = resolve)),
    );
    await press('[data-phone-tool="file"]');
    const pending = choose('file', [file('plate.png')]);
    await vi.waitFor(() =>
      expect(find<HTMLButtonElement>('[data-phone-tool="file"]')!.disabled).toBe(true),
    );
    expect(find<HTMLButtonElement>('[data-phone-tool="photograph"]')!.disabled).toBe(true);
    await vi.waitFor(() => expect(api.notebookTakeWhole).toHaveBeenCalled());
    free(taken('plate.png', HASH('a'), true));
    await pending;
    await vi.waitFor(() =>
      expect(find<HTMLButtonElement>('[data-phone-tool="file"]')!.disabled).toBe(false),
    );
    expect(find<HTMLButtonElement>('[data-phone-tool="photograph"]')!.disabled).toBe(false);
  });

  it('keeps the photograph in the box that receives where the snippet is gone while it is taken in', async () => {
    const { notebook, id, press, choose } = await setUp();
    let free: (value: NotebookFile) => void = () => {};
    api.notebookTakeWhole.mockImplementationOnce(
      () => new Promise<NotebookFile>((resolve) => (free = resolve)),
    );
    await press('[data-phone-tool="photograph"]');
    const pending = choose('photograph', [file('JPEG_1.jpg')]);
    await vi.waitFor(() => expect(api.notebookTakeWhole).toHaveBeenCalled());
    notebook.deleteSnippets([id]);
    free(taken('JPEG_1.jpg', HASH('a'), true));
    await pending;
    await settle();
    // The photograph is taken, and what was taken is kept; the Android part may remove its file.
    expect(images(notebook)).toHaveLength(1);
    expect(photographed).toHaveBeenCalledTimes(1);
  });

  it('takes a picture in by the hook of the scripts, as the picker does', async () => {
    const { notebook } = await setUp();
    api.notebookTakeWhole.mockResolvedValueOnce(taken('plate.png', HASH('a'), true));
    const hooks = (
      window as unknown as {
        __glaukopisPhone: {
          file(name: string, content64: string): Promise<void>;
          picture(name: string, content64: string): Promise<void>;
        };
      }
    ).__glaukopisPhone;
    expect(hooks.picture).toBe(hooks.file);
    await hooks.file('plate.png', btoa('png bytes'));
    await settle();
    expect(api.notebookTakeWhole.mock.calls[0][1]).toBe('plate.png');
    expect(images(notebook)).toHaveLength(1);
  });
});

describe('a snippet arrived at from outside', () => {
  it('goes to the snippets by the arrow where it is deleted, and the app stays where it is', async () => {
    const leave = vi.fn();
    window.glaukopisAndroid = {
      ground: () => {},
      leave,
      asked: () => '{}',
      photographed: () => {},
    };
    const notebook = new Notebook();
    const id = notebook.addTextSnippet();
    notebook.undoManager.clear();
    places.begin();
    places.arrive({ at: 'note', snippet: id });
    const target = document.createElement('div');
    document.body.append(target);
    const view = mount(SnippetView, { target, props: { notebook, id } });
    done = () => {
      unmount(view);
      target.remove();
      delete window.glaukopisAndroid;
    };
    flushSync();
    await settle();
    expect(places.current).toMatchObject({ at: 'note', snippet: id });
    notebook.deleteSnippets([id]);
    flushSync();
    await settle();
    expect(places.current).toEqual({ at: 'notes' });
    expect(leave).not.toHaveBeenCalled();
  });
});

/** A snippet of a notebook, mounted as the page shows it, with the steps begun anew. */
async function showSnippet(notebook: InstanceType<typeof Notebook>, id: string) {
  notebook.undoManager.clear();
  places.begin();
  places.go({ at: 'note', snippet: id });
  const target = document.createElement('div');
  document.body.append(target);
  const view = mount(SnippetView, { target, props: { notebook, id } });
  done = () => {
    unmount(view);
    target.remove();
  };
  flushSync();
  await settle();
  const q = <E extends HTMLElement = HTMLElement>(selector: string) =>
    target.querySelector<E>(selector);
  return { target, q };
}

describe('an image snippet on the phone', () => {
  const image = { hash: HASH('a'), extension: 'png', name: 'plate.png' };

  beforeEach(() => {
    vi.spyOn(pictures, 'of').mockReturnValue({ url: 'blob:plate', state: 'shown' });
    api.notebookTakePiece.mockReset().mockResolvedValue(undefined);
    api.notebookTakeDropped.mockReset().mockResolvedValue(undefined);
    api.notebookTakeWhole.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows its picture as wide as the screen, under its name, and has no text to write in', async () => {
    const notebook = new Notebook();
    const id = notebook.addImageSnippet(image, { name: 'The plate' });
    const { q } = await showSnippet(notebook, id);
    expect(q<HTMLInputElement>('[data-phone-name]')!.value).toBe('The plate');
    const picture = q('[data-phone-picture]')!;
    expect(picture.querySelector('img')!.getAttribute('src')).toBe('blob:plate');
    expect(picture.querySelector('.thumb')!.classList.contains('whole')).toBe(true);
    expect(q('[data-phone-text]')).toBeNull();
    // Under the name, before the tags.
    const name = q('[data-phone-name]')!;
    const tags = q('[data-tag-field]')!;
    expect(name.compareDocumentPosition(picture) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(picture.compareDocumentPosition(tags) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has the tools of a picture only: Picture, Photograph and Undo', async () => {
    const notebook = new Notebook();
    const id = notebook.addImageSnippet(image);
    const { target } = await showSnippet(notebook, id);
    const tools = [...target.querySelectorAll<HTMLElement>('[data-phone-tool]')];
    expect(tools.map((b) => b.dataset.phoneTool)).toEqual(['file', 'photograph', 'undo']);
  });

  it('says the words read in its image under it where it has been read, and nothing where it has not', async () => {
    const notebook = new Notebook();
    const id = notebook.addImageSnippet(image);
    const { q } = await showSnippet(notebook, id);
    expect(q('[data-phone-read]')).toBeNull();
    notebook.holdFile(image, null);
    notebook.setFileText(HASH('a'), 'Grey-eyed Athena\nand her owl');
    flushSync();
    await settle();
    const words = q('[data-phone-read]')!;
    expect(words.textContent).toContain('Text read');
    expect(words.querySelector('.read-words')!.textContent).toBe('Grey-eyed Athena\nand her owl');
    // Between the picture and the tags.
    expect(q('[data-phone-picture]')!.nextElementSibling).toBe(words);
  });

  it('says where it came from and what else is known of it, plainly, each a name and a value', async () => {
    const notebook = new Notebook();
    const source = notebook.addSource({
      sort: 'file',
      name: 'IMG_0001.jpg',
      taken: '2026-11-15T14:03:22',
    });
    const id = notebook.addImageSnippet(image, {
      made: '2026-11-15T14:03:22.000Z',
      sources: [source],
      about: { way: 'camera', device: 'Pixel 8', writer: 'Ada Lovelace', caption: 'The plate' },
    });
    const { q } = await showSnippet(notebook, id);
    const from = q(`[data-phone-source="${source}"]`)!;
    expect(from.querySelector('.line-name')!.textContent).toBe('File');
    expect(from.querySelector('.line-value')!.textContent).toBe('IMG_0001.jpg');
    const line = (key: string) => q(`[data-phone-known-line="${key}"]`);
    expect(line('way')!.querySelector('.line-name')!.textContent).toBe('How');
    expect(line('way')!.querySelector('.line-value')!.textContent).toBe('Photographed');
    expect(line('device')!.querySelector('.line-value')!.textContent).toBe('Pixel 8');
    expect(line('writer')!.querySelector('.line-value')!.textContent).toBe('Ada Lovelace');
    expect(line('caption')!.querySelector('.line-value')!.textContent).toBe('The plate');
    expect(line('made')!.querySelector('.line-name')!.textContent).toBe('Collected');
    expect(line('made')!.querySelector('.line-value')!.textContent).toMatch(/2026/);
    expect(line('program')).toBeNull();
  });

  it('opens the sheet of a source where its line is pressed', async () => {
    const notebook = new Notebook();
    const source = notebook.addSource({ sort: 'file', name: 'IMG_0001.jpg' });
    const id = notebook.addImageSnippet(image, { sources: [source] });
    const { q } = await showSnippet(notebook, id);
    q<HTMLButtonElement>(`[data-phone-source="${source}"]`)!.click();
    flushSync();
    await settle();
    expect(document.querySelector('[data-phone-source-sheet]')).toBeTruthy();
  });

  it('has a picture chosen made an image snippet beside it, in its stack after it', async () => {
    const notebook = new Notebook();
    const id = notebook.addImageSnippet(image);
    const second = notebook.addTextSnippet();
    const stack = notebook.stack([id, second])!;
    const { target } = await showSnippet(notebook, id);
    api.notebookTakeWhole.mockResolvedValueOnce(taken('other.png', HASH('b'), true));
    const input = target.querySelector<HTMLInputElement>('[data-phone-input="file"]')!;
    Object.defineProperty(input, 'files', { configurable: true, value: [file('other.png')] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    await settle();
    const [, made] = notebook.stacks.get(stack)!.snippets;
    expect(notebook.snippet(made)!.image!.hash).toBe(HASH('b'));
    expect(notebook.stacks.get(stack)!.snippets).toEqual([id, made, second]);
  });

  it('keeps the keyboard down at Enter in its name, and keeps the name written', async () => {
    const notebook = new Notebook();
    const id = notebook.addImageSnippet(image);
    const { q } = await showSnippet(notebook, id);
    const field = q<HTMLInputElement>('[data-phone-name]')!;
    field.focus();
    field.value = 'A plate ';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    flushSync();
    expect(notebook.snippet(id)!.name).toBe('A plate');
    expect(document.activeElement).not.toBe(field);
  });
});

describe('what is known of a text snippet on the phone', () => {
  it('is said under its text as it is under a picture: From, then About', async () => {
    const notebook = new Notebook();
    const source = notebook.addSource({
      sort: 'web',
      url: 'https://owls.example/athena',
      title: 'The owl of Athena',
      read: '2026-11-15T14:03:22Z',
    });
    const id = notebook.addTextSnippet({ sources: [source], about: { way: 'selection' } });
    const { q } = await showSnippet(notebook, id);
    const from = q(`[data-phone-source="${source}"]`)!;
    expect(from.querySelector('.line-name')!.textContent).toBe('Web page');
    expect(from.querySelector('.line-value')!.textContent).toBe('The owl of Athena');
    expect(q('[data-phone-known-line="way"] .line-value')!.textContent).toBe(
      'A selection of a page',
    );
    const text = q('[data-phone-text]')!;
    expect(text.compareDocumentPosition(from) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has no line From where it has no source, and says no more than it knows', async () => {
    const notebook = new Notebook();
    const id = notebook.addTextSnippet();
    const { q } = await showSnippet(notebook, id);
    expect(q('[data-phone-sources]')).toBeNull();
    // Only when it was collected: nothing else is known of it.
    const keys = [...document.querySelectorAll<HTMLElement>('[data-phone-known-line]')].map(
      (l) => l.dataset.phoneKnownLine,
    );
    expect(keys).toEqual(['made']);
  });
});
