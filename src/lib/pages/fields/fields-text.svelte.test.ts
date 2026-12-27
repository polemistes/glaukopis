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
