import { afterEach, describe, expect, it, vi } from 'vitest';

// The fields are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { all, clear, key, one, press, settled, show, stubBrowser } = await import('./testing');
const { tabField, wordsRead, wordsWritten } = await import('./fields-text');
const { default: FieldsText } = await import('./FieldsText.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { editorUi } = await import('$lib/editor/base/ui.svelte');
stubBrowser();
// The editor asks where its letters are, which jsdom does not know.
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();
afterEach(clear);

const fields = [{ said: '{number}', name: 'Number' }, { said: '{page}', name: 'Page' }, tabField()];
const editor = () => one<HTMLDivElement>('.ProseMirror');
const pieces = () => all('.in-words').map((el) => el.textContent);
const put = (said: string) => press(all('[data-put]').find((el) => el.dataset.put === said)!);

describe('words with fields in them', () => {
  it('are read and written as they are', () => {
    for (const words of [
      ...['', '{number} {name}\t{page}', 'a {b', '{}', '  x  ', '{name-1}', '{number||.}{page}'],
    ])
      expect(wordsWritten(wordsRead(words, fields)), words).toBe(words);
  });

  it('show their fields by name, also one that is not offered', () => {
    show(FieldsText, { value: '{number} of {name-1}\t{ page }', fields });
    expect(pieces()).toEqual(['Number', 'name-1', 'Tab', 'Page']);
    expect(editor().textContent).toBe('Number of name-1TabPage');
    expect(editor().getAttribute('aria-label')).toBe('Field');
  });

  it('show with a field the words that go with it', () => {
    show(FieldsText, { value: '{number||.}{page|(|)}', fields });
    expect(pieces()).toEqual(['Number.', '(Page)']);
  });

  it('have a field put in by its button, which is told at once', async () => {
    const { told } = show(FieldsText, { value: 'p. ', fields });
    put('{page}');
    put('\t');
    await settled();
    expect(told).toEqual(['p. {page}', 'p. {page}\t']);
  });

  it('are told by Enter and by going from them, once, and Escape leaves them', async () => {
    const { told } = show(FieldsText, { value: '', fields });
    const type = async (words: string) => {
      editor().focus();
      const at = document.createRange();
      at.selectNodeContents(editor());
      editor().replaceChildren(document.createTextNode(words));
      // What was typed is seen by the editor as it changes.
      await settled();
      await settled();
    };
    await type('pp.');
    expect(told).toEqual([]);
    expect(key('Enter', editor())).toBe(false);
    expect(told).toEqual(['pp.']);
    await type('pages');
    expect(key('Escape', editor())).toBe(false);
    expect(editor().textContent).toBe('pp.');
    expect(key('Escape', editor())).toBe(true);
    await type('page');
    editor().dispatchEvent(new FocusEvent('blur'));
    expect(told).toEqual(['pp.', 'page']);
  });
});

describe('a count among the words', () => {
  const ofCaptions = [
    { said: '{count}', name: 'Count' },
    { said: '{number-1}', name: 'Chapter number' },
  ];
  /** What stands in the menu that is open, what is chosen now with a sign, and one of it chosen. */
  const items = () =>
    (menuState.current?.items ?? []).flatMap((one) =>
      'label' in one ? [`${'checked' in one && one.checked ? '✓ ' : ''}${one.label}`] : [],
    );
  const choose = async (label: string) => {
    const one = menuState.current!.items.find((item) => 'label' in item && item.label === label);
    if (one && 'action' in one) one.action?.();
    menuState.close();
    await settled();
  };
  const piece = (at = 0) => all('.in-words')[at];

  it('has the menu that it has in a text: how it is written, the words that go with it, and its going', async () => {
    const { told } = show(FieldsText, { value: 'Figure {count}. ', fields: ofCaptions });
    press(piece());
    const menu = ['1, 2, 3', 'i, ii, iii', 'I, II, III', 'a, b, c', 'A, B, C', 'Shows'];
    const last = ['Before and after…', 'Remove'];
    expect(items()).toEqual(['Written as', `✓ ${menu[0]}`, ...menu.slice(1), ...last]);
    // It is selected, and is opened by Enter then.
    menuState.close();
    key('Enter', editor());
    expect(items()[0]).toBe('Written as');
    await choose('i, ii, iii');
    expect(told).toEqual(['Figure {count-i}. ']);
    // It is seen in the words how it is written.
    expect(pieces()).toEqual(['Count i']);
    press(piece());
    expect(items().slice(1, 3)).toEqual(['1, 2, 3', '✓ i, ii, iii']);
    await choose('Before and after…');
    editorUi.wording!.onset({ before: '(', after: '|)' });
    editorUi.closeWording(false);
    expect(told.at(-1)).toBe('Figure {count-i|(|)}. ');
    expect(pieces()).toEqual(['(Count i)']);
    press(piece());
    await choose('1, 2, 3');
    expect(told.at(-1)).toBe('Figure {count|(|)}. ');
    press(piece());
    await choose('Remove');
    expect(told.at(-1)).toBe('Figure . ');
    expect(pieces()).toEqual([]);
  });

  it('can be another of those that are offered, and none of these has such a menu', async () => {
    const { told } = show(FieldsText, { value: '{count}', fields: ofCaptions });
    press(piece());
    const shows = menuState.current!.items.find((one) => 'items' in one);
    if (shows && 'items' in shows) shows.items.forEach((one) => 'action' in one && one.action?.());
    menuState.close();
    await settled();
    expect(told).toEqual(['{number-1}']);
    press(piece());
    expect(menuState.current).toBeNull();
  });
});
