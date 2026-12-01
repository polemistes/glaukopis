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
// The row's own rules, as they are written.
const { default: writingTools } = (await import('$lib/editor/WritingTools.svelte?raw')) as {
  default: string;
};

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

/** The menus open, the first opened first: a submenu is a menu of its own. */
const menus = () => [...document.querySelectorAll<HTMLElement>('.menu')];
/** The words of the items of a menu. */
const itemsOf = (menu: HTMLElement) =>
  [...menu.querySelectorAll<HTMLElement>(':scope > [role="menuitem"]')].map((i) =>
    i.textContent!.trim(),
  );
/** Presses the item of a menu that begins with these words. */
function pressItem(menu: HTMLElement, words: string) {
  const item = [...menu.querySelectorAll<HTMLElement>(':scope > [role="menuitem"]')].find((i) =>
    i.textContent?.trim().startsWith(words),
  );
  if (!item) throw new Error(`no ${words} in ${itemsOf(menu).join(' | ')}`);
  item.click();
  flushSync();
}

/** The marks on the words of a text, by the words they are on. */
function marked(view: InstanceType<typeof EditorView>, mark: string): string {
  let words = '';
  view.state.doc.descendants((n) => {
    if (n.marks.some((m) => m.type.name === mark)) words += n.text!;
  });
  return words;
}

describe('the row of tools over the keyboard', () => {
  it('is the one row of every text, for a finger in little room: the kinds, Bold, Italic, Undo, Redo, More, and the two of the phone at its end', () => {
    const { target } = setUp();
    const row = target.querySelector<HTMLElement>('[role="toolbar"]')!;
    expect(row.classList.contains('finger')).toBe(true);
    expect(row.classList.contains('narrow')).toBe(true);
    // Every control of the row, in its order: nothing else stands in it.
    const controls = [...row.querySelectorAll<HTMLElement>('button, input, select')].map(
      (b) =>
        b.dataset.phoneTool ??
        b.dataset.mark ??
        (b.hasAttribute('data-paragraph-kind') ? 'kinds' : null) ??
        (b.hasAttribute('data-more') ? 'more' : null) ??
        b.outerHTML,
    );
    expect(controls).toEqual([
      'kinds',
      'strong',
      'em',
      'undo',
      'redo',
      'more',
      'file',
      'photograph',
    ]);
    const tools = [...row.querySelectorAll<HTMLElement>('[data-phone-tool]')];
    expect(tools[2].getAttribute('aria-label')).toBe('Picture');
    expect(tools[3].getAttribute('aria-label')).toBe('Photograph');
    expect(row.querySelector('[data-more]')!.getAttribute('aria-label')).toBe('More');
    // The phone writes no settings of writing and checks no spelling; the other menus are under More.
    for (const not of [
      '[data-whitespace]',
      '[data-words-kind]',
      '[data-marks]',
      '[data-highlight]',
      '[data-insert]',
    ])
      expect(row.querySelector(not), not).toBeNull();
  });

  it('never scrolls sideways, nor anything of the row', () => {
    // The rules of the row as written: nothing in them scrolls, and the row for a finger is one line.
    expect(writingTools).not.toMatch(/overflow-x/);
    expect(writingTools).toMatch(/\.finger \{\s*flex-wrap: nowrap;\s*\}/);
  });

  it('has the tools of the text there to be pressed only while the text has the cursor', () => {
    const { target } = setUp();
    const bold = () => target.querySelector<HTMLButtonElement>('[data-mark="strong"]')!;
    const more = () => target.querySelector<HTMLButtonElement>('[data-more]')!;
    expect(bold().disabled).toBe(true);
    expect(more().disabled).toBe(true);
    const view = written('Bold');
    expect(bold().disabled).toBe(false);
    expect(more().disabled).toBe(false);
    view.destroy();
  });

  it('makes words bold and italic at one press each, keeping the cursor, and shows that they are', () => {
    const { target } = setUp();
    const view = written('Bold');
    const bold = target.querySelector<HTMLButtonElement>('[data-mark="strong"]')!;
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    bold.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    bold.click();
    flushSync();
    expect(marked(view, 'strong')).toBe('Bold');
    expect(menuState.current).toBeNull();
    // The row knows the marks as the editor tells them.
    editorUi.selection = { ...editorUi.selection!, marks: { strong: true } };
    flushSync();
    expect(bold.classList.contains('on')).toBe(true);
    expect(bold.getAttribute('aria-pressed')).toBe('true');
    target.querySelector<HTMLButtonElement>('[data-mark="em"]')!.click();
    flushSync();
    expect(marked(view, 'em')).toBe('Bold');
    view.destroy();
  });

  it('has under More the words kind, the marks, the colours of the highlight and Insert, each opened by a press, leaving the focus where it is', () => {
    const { target } = setUp();
    const view = written('Under');
    target.querySelector<HTMLButtonElement>('[data-more]')!.click();
    flushSync();
    expect(menuState.current?.keepFocus).toBe(true);
    const [more] = menus();
    expect(itemsOf(more)).toEqual(['Words kind', 'Marks', 'Highlight colour', 'Insert']);
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    more.querySelector('[role="menuitem"]')!.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    // A press opens the submenu at once, not only a pointer resting on it.
    pressItem(more, 'Marks');
    expect(menus()).toHaveLength(2);
    const marks = menus()[1];
    const words = itemsOf(marks);
    expect(words.some((i) => i.startsWith('Underlined'))).toBe(true);
    expect(words.some((i) => i.startsWith('Highlight'))).toBe(true);
    for (const not of ['Bold', 'Italic'])
      expect(
        words.some((i) => i.startsWith(not)),
        not,
      ).toBe(false);
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    marks.querySelector('[role="menuitem"]')!.dispatchEvent(press);
    expect(press.defaultPrevented).toBe(true);
    pressItem(marks, 'Underlined');
    expect(marked(view, 'underline')).toBe('Under');
    expect(menuState.current).toBeNull();
    // The others, each with what its own menu holds elsewhere.
    for (const [submenu, holds] of [
      ['Words kind', 'Foreign words'],
      ['Highlight colour', 'None'],
      ['Insert', 'Rich text'],
    ]) {
      target.querySelector<HTMLButtonElement>('[data-more]')!.click();
      flushSync();
      pressItem(menus()[0], submenu);
      expect(menus(), submenu).toHaveLength(2);
      expect(
        itemsOf(menus()[1]).some((i) => i.startsWith(holds)),
        `${submenu}: ${holds}`,
      ).toBe(true);
      closeMenu();
      flushSync();
    }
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
    target.querySelector<HTMLButtonElement>('[data-more]')!.click();
    flushSync();
    pressItem(menus()[0], 'Insert');
    const insert = menus()[1];
    const items = itemsOf(insert);
    expect(items.some((i) => i.startsWith('Image'))).toBe(false);
    expect(items.some((i) => i.startsWith('Rich text'))).toBe(true);
    // What leads a submenu is an item, not a line.
    expect(insert.firstElementChild?.getAttribute('role')).toBe('menuitem');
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
