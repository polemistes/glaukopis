import { afterEach, describe, expect, it, vi } from 'vitest';

// The row is mounted and pressed, so with the browser's Svelte: the tests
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

const { flushSync, mount, unmount } = await import('svelte');
const { SvelteMap } = await import('svelte/reactivity');
const { EditorState, TextSelection } = await import('prosemirror-state');
const { EditorView } = await import('prosemirror-view');
const { bodySchema } = await import('$lib/editor/schema');
const { editorUi } = await import('$lib/editor/ui.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { default: MenuHost } = await import('$lib/ui/MenuHost.svelte');
const { default: ToolRow } = await import('./ToolRow.svelte');

let done = () => {};
afterEach(() => {
  closeMenu();
  editorUi.selection = null;
  done();
  done = () => {};
});

type Live = 'canUndo' | 'canRedo' | 'taking';

/** The row mounted, with what it is given, and the menus' host; what changes while it stands is set by `set`. */
function setUp(given: Partial<Record<Live, boolean>> = {}) {
  const live = new SvelteMap<Live, boolean>([
    ['canUndo', false],
    ['canRedo', false],
    ['taking', false],
    ...(Object.entries(given) as [Live, boolean][]),
  ]);
  const onundo = vi.fn();
  const onredo = vi.fn();
  const ontake = vi.fn();
  const target = document.createElement('div');
  document.body.append(target);
  const row = mount(ToolRow, {
    target,
    props: {
      get canUndo() {
        return live.get('canUndo')!;
      },
      get canRedo() {
        return live.get('canRedo')!;
      },
      get taking() {
        return live.get('taking')!;
      },
      onundo,
      onredo,
      ontake,
    },
  });
  const host = mount(MenuHost, { target });
  flushSync();
  done = () => {
    unmount(host);
    unmount(row);
    target.remove();
  };
  const tool = (name: string) =>
    target.querySelector<HTMLButtonElement>(`[data-phone-tool="${name}"]`)!;
  const field = (name: string) =>
    target.querySelector<HTMLInputElement>(`[data-phone-input="${name}"]`)!;
  const set = (name: Live, value: boolean) => {
    live.set(name, value);
    flushSync();
  };
  /** The field is given files, as the system's picker or the camera gives them, and says so. */
  const choose = (name: string, files: File[]) => {
    const input = field(name);
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
  };
  return { target, tool, field, set, choose, onundo, onredo, ontake };
}

/** A text with these words in an editor of its own, the words selected, which has the cursor as the row knows it. */
function written(words: string) {
  const place = document.createElement('div');
  document.body.append(place);
  const doc = bodySchema.node('doc', null, [
    bodySchema.node('paragraph', null, [bodySchema.text(words)]),
  ]);
  const view = new EditorView(place, { state: EditorState.create({ schema: bodySchema, doc }) });
  view.dispatch(
    view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 1 + words.length)),
  );
  editorUi.selection = { view, empty: false, rect: new DOMRect(), marks: {}, kind: 'body' };
  flushSync();
  return view;
}

/** The words of the items of the menu that is open. */
const menuItems = () =>
  [...document.querySelectorAll<HTMLElement>('.menu [role="menuitem"]')].map((i) =>
    i.textContent!.trim(),
  );

const plate = () => new File([new Uint8Array([1, 2, 3])], 'plate.png', { type: 'image/png' });
const paper = () => new File([new Uint8Array([4, 5])], 'paper.pdf', { type: 'application/pdf' });

describe('the row of tools over the keyboard', () => {
  it('is the one row of every text, for a finger in little room, with the two of the phone at its end', () => {
    const { target } = setUp();
    const row = target.querySelector<HTMLElement>('[role="toolbar"]')!;
    expect(row.classList.contains('finger')).toBe(true);
    expect(row.classList.contains('narrow')).toBe(true);
    for (const tool of [
      '[data-paragraph-kind]',
      '[data-words-kind]',
      '[data-marks]',
      '[data-highlight]',
      '[data-insert]',
    ])
      expect(row.querySelector(tool), tool).toBeTruthy();
    const tools = [...row.querySelectorAll<HTMLElement>('[data-phone-tool]')];
    expect(tools.map((b) => b.dataset.phoneTool)).toEqual(['undo', 'redo', 'file', 'photograph']);
    expect(tools[2].getAttribute('aria-label')).toBe('Picture');
    expect(tools[3].getAttribute('aria-label')).toBe('Photograph');
    // The phone writes no settings of writing and checks no spelling.
    expect(row.querySelector('[data-whitespace]')).toBeNull();
  });

  it('has the tools of the text there to be pressed only while the text has the cursor', () => {
    const { target } = setUp();
    const marks = () => target.querySelector<HTMLButtonElement>('[data-marks]')!;
    expect(marks().disabled).toBe(true);
    const view = written('Bold');
    expect(marks().disabled).toBe(false);
    view.destroy();
  });

  it('makes words bold from its menu, which leaves the focus where it is', () => {
    const { target } = setUp();
    const view = written('Bold');
    target.querySelector<HTMLButtonElement>('[data-marks]')!.click();
    flushSync();
    expect(menuState.current?.keepFocus).toBe(true);
    const menu = document.querySelector<HTMLElement>('.menu')!;
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    menu.querySelector('[role="menuitem"]')!.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
      .find((item) => item.textContent?.trim().startsWith('Bold'))!
      .click();
    flushSync();
    let bold = '';
    view.state.doc.descendants((n) => {
      if (n.marks.some((m) => m.type.name === 'strong')) bold = n.text!;
    });
    expect(bold).toBe('Bold');
    view.destroy();
  });

  it('makes a point to tick from the menu of kinds', () => {
    const { target } = setUp();
    const view = written('Milk');
    target.querySelector<HTMLButtonElement>('[data-paragraph-kind]')!.click();
    flushSync();
    expect(menuItems().some((i) => i.startsWith('List'))).toBe(true);
    [...document.querySelectorAll<HTMLElement>('.menu [role="menuitem"]')]
      .find((item) => item.textContent?.trim().startsWith('To do'))!
      .click();
    flushSync();
    expect(view.state.doc.firstChild!.attrs.kind).toBe('todo');
    view.destroy();
  });

  it('offers no picture in Insert, the phone having its own at the end', () => {
    const { target } = setUp();
    const view = written('Words');
    target.querySelector<HTMLButtonElement>('[data-insert]')!.click();
    flushSync();
    const items = menuItems();
    expect(items.some((i) => i.startsWith('Image'))).toBe(false);
    expect(items.some((i) => i.startsWith('Rich text'))).toBe(true);
    view.destroy();
  });

  it('has the two buttons there to be pressed whether the text has the cursor or not, and not while a file is taken in', () => {
    const { tool, set } = setUp();
    expect(tool('file').disabled).toBe(false);
    expect(tool('photograph').disabled).toBe(false);
    set('taking', true);
    expect(tool('file').disabled).toBe(true);
    expect(tool('photograph').disabled).toBe(true);
    set('taking', false);
    expect(tool('file').disabled).toBe(false);
  });

  it('keeps the cursor and the keyboard at a press of either, and presses its own field', () => {
    const { tool, field } = setUp();
    const pressed: string[] = [];
    for (const name of ['file', 'photograph'])
      field(name).addEventListener('click', () => pressed.push(name));
    for (const name of ['file', 'photograph']) {
      const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
      tool(name).dispatchEvent(down);
      expect(down.defaultPrevented).toBe(true);
      tool(name).click();
    }
    expect(pressed).toEqual(['file', 'photograph']);
  });

  it('has a field for the picker that takes several pictures, and one for the camera', () => {
    const { field } = setUp();
    const picker = field('file');
    expect(picker.type).toBe('file');
    expect(picker.multiple).toBe(true);
    expect(picker.getAttribute('accept')).toBe('image/*');
    expect(picker.hidden).toBe(true);
    const camera = field('photograph');
    expect(camera.type).toBe('file');
    expect(camera.multiple).toBe(false);
    expect(camera.getAttribute('accept')).toBe('image/*');
    expect(camera.getAttribute('capture')).toBe('environment');
    expect(camera.hidden).toBe(true);
  });

  it('hands on the files chosen, with the tool they came by, and empties the field', () => {
    const { tool, choose, field, ontake } = setUp();
    const files = [plate(), paper()];
    tool('file').click();
    choose('file', files);
    expect(ontake).toHaveBeenCalledTimes(1);
    expect(ontake).toHaveBeenCalledWith(files, 'file');
    expect(field('file').value).toBe('');
    const photograph = plate();
    tool('photograph').click();
    choose('photograph', [photograph]);
    expect(ontake).toHaveBeenLastCalledWith([photograph], 'photograph');
  });

  it('hands on nothing where no file was chosen', () => {
    const { choose, ontake } = setUp();
    choose('file', []);
    choose('photograph', []);
    expect(ontake).not.toHaveBeenCalled();
  });

  it('has Undo and Redo there to be pressed while there is something to undo and to redo', () => {
    const { tool, set, onundo, onredo } = setUp();
    expect(tool('undo').disabled).toBe(true);
    expect(tool('redo').disabled).toBe(true);
    set('canUndo', true);
    tool('undo').click();
    expect(onundo).toHaveBeenCalledTimes(1);
    set('canRedo', true);
    tool('redo').click();
    expect(onredo).toHaveBeenCalledTimes(1);
  });
});
