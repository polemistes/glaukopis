import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EditorView } from 'prosemirror-view';
import type { NoteText } from '$lib/api/notewindow';

// The window is mounted and written in, so with the browser's Svelte: the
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

// The window as the shell has it, which the page shows, names, closes and destroys.
const shell = vi.hoisted(() => ({
  show: vi.fn(async () => {}),
  setFocus: vi.fn(async () => {}),
  setTitle: vi.fn(async () => {}),
  close: vi.fn(async () => {}),
  destroy: vi.fn(async () => {}),
  onCloseRequested: vi.fn(async () => () => {}),
}));
vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => ({ label: 'note', ...shell }),
}));
vi.mock('@tauri-apps/api/webview', () => ({
  getCurrentWebview: () => ({ onDragDropEvent: async () => () => {} }),
}));
vi.mock('@tauri-apps/plugin-dialog', () => ({ open: vi.fn(async () => null) }));
vi.mock('$lib/api/backend', async (original) => ({
  ...(await original<typeof import('$lib/api/backend')>()),
  inTauri: true,
}));
const api = vi.hoisted(() => ({
  noteWindowKeep: vi.fn(async (_text: unknown) => {}),
  noteWindowSend: vi.fn(async (_text: unknown) => {}),
  noteWindowAddFiles: vi.fn(),
  noteWindowAddBytes: vi.fn(),
  noteWindowAddStored: vi.fn(async (_hashes: string[]) => [] as string[]),
  noteWindowFilePath: vi.fn(),
  noteWindowStart: vi.fn(),
}));
vi.mock('$lib/api/notewindow', () => api);

// What the editor measures as it scrolls to the cursor, which jsdom does not lay out.
const none = () => Object.assign([], { item: () => null }) as unknown as DOMRectList;
Range.prototype.getClientRects ??= none;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();

const { flushSync, mount, tick, unmount } = await import('svelte');
const { editorUi, viewsByDom } = await import('$lib/editor/base/ui.svelte');
const { default: SnippetWindow } = await import('./SnippetWindow.svelte');

const { closeMenu } = await import('$lib/ui/menu.svelte');
const { toasts } = await import('$lib/ui/toast.svelte');

let done = () => {};
afterEach(() => {
  // A menu left open, and the text that had the cursor, are the window's alone.
  closeMenu();
  editorUi.selection = null;
  done();
  done = () => {};
  vi.clearAllMocks();
});

const settle = async () => {
  await tick();
  await new Promise((resolve) => setTimeout(resolve, 30));
  flushSync();
};

async function setUp(unsent: NoteText | null = null) {
  const target = document.createElement('div');
  document.body.append(target);
  const window = mount(SnippetWindow, { target, props: { unsent } });
  flushSync();
  await settle();
  done = () => {
    unmount(window);
    target.remove();
  };
  const dom = target.querySelector<HTMLElement>('[data-note-window-field] .ProseMirror')!;
  const view = viewsByDom.get(dom) as EditorView;
  const button = () => target.querySelector<HTMLButtonElement>('[data-note-window-send]')!;
  const write = (text: string) => {
    view.dispatch(view.state.tr.insertText(text));
    flushSync();
  };
  const press = (key: string, mods: { ctrlKey?: boolean } = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...mods });
    dom.dispatchEvent(event);
    flushSync();
    return event;
  };
  const name = () => target.querySelector<HTMLInputElement>('[data-note-window-name]')!;
  /** Types a name into its field, as the writer would. */
  const typeName = (value: string) => {
    name().value = value;
    name().dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };
  /** The text has the cursor, as the row of tools knows it. */
  const focused = () => {
    editorUi.selection = { view, empty: false, rect: new DOMRect(), marks: {}, kind: 'body' };
    flushSync();
  };
  /** Opens a menu of the row and chooses an item of it by its words. */
  const choose = (button: string, item: string) => {
    target.querySelector<HTMLButtonElement>(button)!.click();
    flushSync();
    const items = [...document.querySelectorAll<HTMLElement>('.menu [role^="menuitem"]')];
    const found = items.find((i) => i.textContent?.trim().startsWith(item));
    if (!found) throw new Error(`no ${item} in ${items.map((i) => i.textContent).join(' | ')}`);
    found.click();
    flushSync();
  };
  /** Pastes HTML into the text, as what is copied in a document of Glaukopis is pasted. */
  const paste = async (html: string) => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    const getData = (type: string) => (type === 'text/html' ? html : '');
    Object.assign(event, { clipboardData: { files: [], types: ['text/html'], getData } });
    dom.dispatchEvent(event);
    await settle();
  };
  return { target, dom, view, button, write, press, name, typeName, focused, choose, paste };
}

describe('what is pasted from a document of Glaukopis', () => {
  const OWL = 'a'.repeat(64);
  const COIN = 'b'.repeat(64);
  const figure = (hash: string, name: string) =>
    `<figure data-picture="${hash}.png" data-name="${name}" class="figure"></figure>`;
  const sent = () => (api.noteWindowSend.mock.calls[0][0] as NoteText).files.map((f) => f.hash);

  it('has the tools and the text come to from each other by F6, since Tab sets a line in', async () => {
    const w = await setUp();
    w.view.focus();
    w.press('F6');
    expect(document.activeElement!.closest('[data-note-window-tools]')).not.toBeNull();
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'F6', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(w.view.dom);
  });

  it('has its images copied beside the snippet, so that it can be sent', async () => {
    const { button, paste, view } = await setUp();
    api.noteWindowAddStored.mockImplementationOnce(async (hashes) => hashes);
    await paste(`<p>Words</p>${figure(OWL, 'owl.png')}<p>after</p>`);
    expect(api.noteWindowAddStored).toHaveBeenCalledWith([OWL]);
    expect(view.state.doc.textContent).toBe('Wordsafter');
    button().click();
    await settle();
    expect(sent()).toEqual([OWL]);
  });

  it('is pasted without an image that is not to be had here, also in a cell of a table', async () => {
    const { button, paste, view } = await setUp();
    api.noteWindowAddStored.mockImplementationOnce(async () => [OWL]);
    const cell = (html: string) => `<td>${html}</td>`;
    const table = `<table><tbody><tr>${cell('<p>Owl</p>')}${cell(figure(COIN, 'coin.png'))}</tr></tbody></table>`;
    await paste(
      `<p>Words</p>${figure(OWL, 'owl.png')}${figure(COIN, 'coin.png')}` +
        `<div data-row="">${figure(COIN, 'coin.png')}</div>` +
        `<figure data-table="" class="tabular">${table}</figure><p>after</p>`,
    );
    view.state.doc.check();
    expect(view.state.doc.textContent).toBe('WordsOwlafter');
    // What was left out is said by its name.
    expect(toasts.list.at(-1)?.detail).toBe('coin.png');
    button().click();
    await settle();
    expect(sent()).toEqual([OWL]);
  });
});

describe('the window of a snippet', () => {
  it('is shown with its title, the field and the row, and sends nothing while empty', async () => {
    const { target, button, name } = await setUp();
    expect(shell.show).toHaveBeenCalled();
    expect(shell.setTitle).toHaveBeenCalledWith('Quick document');
    expect(target.querySelector('[data-note-window-add]')).toBeTruthy();
    expect(button().textContent).toContain('To the Inbox');
    expect(button().disabled).toBe(true);
    expect(name().value).toBe('');
    expect(name().placeholder).toBe('Name');
  });

  it('has the one row of tools, with what the window adds at its end and nothing that writes the settings', async () => {
    const { target } = await setUp();
    const row = target.querySelector('[data-note-window-tools] [role="toolbar"]')!;
    for (const tool of [
      '[data-paragraph-kind]',
      '[data-words-kind]',
      '[data-mark="strong"]',
      '[data-mark="em"]',
      '[data-marks]',
      '[data-highlight]',
      '[data-insert]',
    ])
      expect(row.querySelector(tool), tool).toBeTruthy();
    // Bold and Italic stand after the menus of kinds and before Marks.
    const order = [...row.querySelectorAll<HTMLElement>('button')].map(
      (b) => b.dataset.mark ?? (b.hasAttribute('data-marks') ? 'marks' : null),
    );
    expect(order.filter(Boolean)).toEqual(['strong', 'em', 'marks']);
    expect(order.indexOf('strong')).toBe(2);
    // A pointer's row, which wraps where it must and is no finger's.
    expect(row.querySelector('[data-more]')).toBeNull();
    expect(row.querySelector('[data-note-window-undo]')).toBeTruthy();
    expect(row.querySelector('[data-note-window-add]')).toBeTruthy();
    expect(row.querySelector('[data-note-window-send]')).toBeTruthy();
    // Spelling and the breaks change the settings, which this window reads and never writes.
    expect(row.querySelector('[data-whitespace]')).toBeNull();
    expect(row.querySelector('[aria-label="Check spelling"]')).toBeNull();
    // In the little room of the window, the menus of kinds are their icon.
    expect(row.querySelector('[data-paragraph-kind] svg')).toBeTruthy();
    expect(row.querySelector('[data-paragraph-kind] .truncate')).toBeNull();
  });

  it('offers in Insert what a snippet of the window holds, and no table, formula or citation', async () => {
    const { target, focused } = await setUp();
    focused();
    target.querySelector<HTMLButtonElement>('[data-insert]')!.click();
    flushSync();
    const items = [...document.querySelectorAll('.menu [role^="menuitem"]')].map((i) =>
      i.textContent!.trim(),
    );
    expect(items.some((i) => i.startsWith('Image'))).toBe(true);
    for (const not of ['Citation', 'Table', 'Formula', 'Equation'])
      expect(
        items.some((i) => i.startsWith(not)),
        not,
      ).toBe(false);
  });

  it('sends the name written over the text, and Enter in the name goes to the text', async () => {
    const { target, write, button, typeName, name } = await setUp();
    typeName('A walk by the sea');
    // A name alone is nothing to send.
    expect(button().disabled).toBe(true);
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    name().dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    write('Waves');
    button().click();
    await settle();
    const sent = api.noteWindowSend.mock.calls[0][0] as NoteText;
    expect(sent.title).toBe('A walk by the sea');
    expect(sent.words).toBe('Waves');
    expect(target).toBeTruthy();
  });

  it('keeps the name with the text, and opens with it', async () => {
    const { typeName, write } = await setUp();
    write('Words');
    typeName('Kept by name');
    await new Promise((resolve) => setTimeout(resolve, 500));
    const kept = api.noteWindowKeep.mock.calls.at(-1)![0] as NoteText;
    expect(kept.title).toBe('Kept by name');
    done();
    const again = await setUp(kept);
    expect(again.name().value).toBe('Kept by name');
  });

  it('clears the name with the text, and undo brings both back', async () => {
    const { target, view, write, typeName, name } = await setUp();
    write('Words');
    typeName('A name');
    target.querySelector<HTMLButtonElement>('[data-note-window-clear]')!.click();
    flushSync();
    expect(view.state.doc.textContent).toBe('');
    expect(name().value).toBe('');
    target.querySelector<HTMLButtonElement>('[data-note-window-undo]')!.click();
    flushSync();
    expect(view.state.doc.textContent).toBe('Words');
    expect(name().value).toBe('A name');
  });

  it('has Undo grey once it found nothing to take back, as where a letter was written and deleted at once', async () => {
    const doc = {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'The owl' }] }],
    };
    const { target, view } = await setUp({ doc, words: 'The owl', files: [], title: '' });
    const undo = () => target.querySelector<HTMLButtonElement>('[data-note-window-undo]')!;
    const does = (change: (tr: EditorView['state']['tr']) => EditorView['state']['tr']) => {
      view.dispatch(change(view.state.tr));
      flushSync();
    };
    expect(undo().disabled).toBe(true);
    does((tr) => tr.insertText('s', 8));
    does((tr) => tr.delete(8, 9));
    expect(undo().disabled).toBe(false);
    undo().click();
    flushSync();
    expect([view.state.doc.textContent, undo().disabled]).toEqual(['The owl', true]);
    // What is written then can be taken back as before.
    does((tr) => tr.insertText('s', 8));
    undo().click();
    flushSync();
    expect([view.state.doc.textContent, undo().disabled]).toEqual(['The owl', true]);
  });

  it('closes with Escape where the snippet is empty, and does nothing where it is not', async () => {
    const { press, write } = await setUp();
    press('Escape');
    expect(shell.close).toHaveBeenCalledTimes(1);
    write('A thought');
    press('Escape');
    expect(shell.close).toHaveBeenCalledTimes(1);
  });

  it('sends with Ctrl+S, the text with its words, and goes', async () => {
    const { press, write, button } = await setUp();
    write('A thought');
    expect(button().disabled).toBe(false);
    const event = press('s', { ctrlKey: true });
    expect(event.defaultPrevented).toBe(true);
    await settle();
    expect(api.noteWindowSend).toHaveBeenCalledTimes(1);
    const sent = api.noteWindowSend.mock.calls[0][0] as NoteText;
    expect(sent.words).toBe('A thought');
    expect(sent.files).toEqual([]);
    expect(JSON.stringify(sent.doc)).toContain('A thought');
    expect(shell.destroy).toHaveBeenCalled();
  });

  it('stays, with its snippet, and says so where the snippet cannot be written', async () => {
    api.noteWindowSend.mockRejectedValueOnce({ kind: 'io', message: 'the disk is full' });
    const { target, write, button } = await setUp();
    write('Not lost');
    button().click();
    await settle();
    expect(shell.destroy).not.toHaveBeenCalled();
    const said = target.querySelector('[data-note-window-problem]')!.textContent!;
    expect(said).toContain('It could not be put in the Inbox');
    expect(said).toContain('the disk is full');
  });

  it('begins a new snippet where it cannot go, as the one window of a phone: empty, saying the snippet is sent, and keeping what is written next', async () => {
    shell.destroy.mockRejectedValueOnce(new Error('a window that cannot go'));
    const { target, view, write, button } = await setUp();
    write('Sent away');
    button().click();
    await settle();
    expect(api.noteWindowSend).toHaveBeenCalledTimes(1);
    expect(target.querySelector('[data-note-window-problem]')).toBeNull();
    expect(target.querySelector('[data-note-window-told]')!.textContent).toContain(
      'Sent to the Inbox',
    );
    expect(view.state.doc.textContent).toBe('');
    api.noteWindowKeep.mockClear();
    write('The next');
    expect(target.querySelector('[data-note-window-told]')).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 500));
    const kept = api.noteWindowKeep.mock.calls.at(-1)![0] as NoteText;
    expect(kept.words).toBe('The next');
  });

  it('keeps what is written a moment after it is written', async () => {
    const { write } = await setUp();
    write('Kept');
    expect(api.noteWindowKeep).not.toHaveBeenCalled();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(api.noteWindowKeep).toHaveBeenCalled();
    const kept = api.noteWindowKeep.mock.calls.at(-1)![0] as NoteText;
    expect(kept.words).toBe('Kept');
  });

  it('opens with the snippet not sent before', async () => {
    const unsent: NoteText = {
      doc: {
        type: 'doc',
        content: [
          { type: 'paragraph', attrs: { kind: 'item' }, content: [{ type: 'text', text: 'Kept' }] },
        ],
      },
      words: 'Kept',
      files: [],
      title: '',
    };
    const { view, button } = await setUp(unsent);
    expect(view.state.doc.textContent).toBe('Kept');
    expect(view.state.doc.firstChild!.attrs.kind).toBe('item');
    expect(button().disabled).toBe(false);
  });

  it('marks words bold at one press, the other marks from Marks, and makes lists and points to tick by the menus of the row', async () => {
    const { target, view, write, focused, choose } = await setUp();
    write('Bold words');
    view.dispatch(view.state.tr.setSelection(textSelection(view, 1, 5)));
    focused();
    const marked = (mark: string) => {
      let words = '';
      view.state.doc.descendants((n) => {
        if (n.marks.some((m) => m.type.name === mark)) words += n.text!;
      });
      return words;
    };
    target.querySelector<HTMLButtonElement>('[data-mark="strong"]')!.click();
    flushSync();
    expect(marked('strong')).toBe('Bold');
    target.querySelector<HTMLButtonElement>('[data-mark="em"]')!.click();
    flushSync();
    expect(marked('em')).toBe('Bold');
    // Marks holds the other marks, and not bold and italic, which are buttons.
    target.querySelector<HTMLButtonElement>('[data-marks]')!.click();
    flushSync();
    const marks = [...document.querySelectorAll('.menu [role^="menuitem"]')].map((i) =>
      i.textContent!.trim(),
    );
    for (const not of ['Bold', 'Italic'])
      expect(
        marks.some((i) => i.startsWith(not)),
        not,
      ).toBe(false);
    closeMenu();
    focused();
    choose('[data-marks]', 'Underlined');
    expect(marked('underline')).toBe('Bold');
    focused();
    choose('[data-paragraph-kind]', 'Numbered');
    expect(view.state.doc.firstChild!.attrs.kind).toBe('numbered');
    focused();
    choose('[data-paragraph-kind]', 'To do');
    expect(view.state.doc.firstChild!.attrs.kind).toBe('todo');
  });
});

const { TextSelection } = await import('prosemirror-state');
const textSelection = (view: EditorView, from: number, to: number) =>
  TextSelection.create(view.state.doc, from, to);
