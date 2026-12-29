import { describe, expect, it } from 'vitest';
import { blocksHtml } from '$lib/figures/html';
import { paragraph } from './text';
import type { Inline } from '$lib/api/text';
import { KINDS } from '$lib/document/typed';
import {
  NO_NOTES_BEFORE,
  numberNotes,
  type NotesBefore,
  type NotesCountedBy,
} from './note-numbers';

const t = (text: string, marks: Record<string, Record<string, unknown>> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});
const note = (content: Inline[], place?: 'foot' | 'end'): Inline => ({
  kind: 'footnote',
  content,
  ...(place ? { place } : {}),
});

/** A text drawn as the text view draws it, with its notes numbered. */
function drawn(inlines: Inline[], before: NotesBefore & NotesCountedBy = NO_NOTES_BEFORE) {
  const root = document.createElement('div');
  root.innerHTML = blocksHtml([paragraph(inlines)]);
  numberNotes(root, before);
  return [...root.querySelectorAll<HTMLElement>('.footnote')].map((n) => [
    n.querySelector('.note-mark')?.textContent,
    n.querySelector('.note-text')?.innerHTML,
  ]);
}

describe('the notes of a text, where it is shown', () => {
  it('say what they say after their number', () => {
    expect(
      drawn([t('Wrath.'), note([t('So the '), t('scholia', { em: {} }), t('.')]), t(' Sing.')]),
    ).toEqual([['1', 'So the <em>scholia</em>.']]);
  });

  it('are numbered on from the notes before the element, those of a place of their own lettered by themselves', () => {
    expect(
      drawn(
        [
          t('One'),
          note([t('a')]),
          t('two'),
          note([t('b')], 'end'),
          t('three'),
          note([t('c')]),
          note([t('d')], 'foot'),
        ],
        { notes: 4, placed: 26 },
      ).map(([n]) => n),
    ).toEqual(['5', 'aa', '6', 'bb']);
  });

  it('are as the others where they are set to stand where the design has its notes', () => {
    const line = [t('One'), note([t('a')], 'end'), note([t('b')]), note([t('c')], 'foot')];
    const at = (at: 'foot' | 'end') =>
      drawn(line, { ...NO_NOTES_BEFORE, at }).map(([number]) => number);
    expect(at('foot')).toEqual(['a', '1', '2']);
    expect(at('end')).toEqual(['1', '2', 'a']);
  });

  it('are counted after the citations that the reference style makes notes of', () => {
    const cite: Inline = { kind: 'citation', items: [{ id: 'r1' }], mode: 'normal' };
    const line = [t('One'), cite, note([t('See '), cite]), note([t('b')], 'end'), cite, note([])];
    const numbers = (cited: boolean) =>
      drawn(line, { ...NO_NOTES_BEFORE, at: 'foot', cited }).map(([number]) => number);
    expect(numbers(false)).toEqual(['1', 'a', '2']);
    expect(numbers(true)).toEqual(['2', 'a', '4']);
  });

  it('are drawn as one, empty or not', () => {
    const root = document.createElement('div');
    root.innerHTML = blocksHtml([paragraph([t('Wrath'), note([])])]);
    expect(root.querySelector('.footnote')?.classList.contains('blank')).toBe(true);
  });

  it('have no number in a draft note, which is not printed, and are not counted there', () => {
    const root = document.createElement('div');
    root.innerHTML = blocksHtml([
      paragraph([t('One'), note([t('a')])]),
      paragraph([t('To look up'), note([t('b')]), note([t('c')], 'end')], 'draft'),
      paragraph([t('Two'), note([t('d')])]),
      paragraph([t('To do'), note([t('e')])], 'k1'),
      paragraph([t('Three'), note([t('f')], 'end')]),
    ]);
    const own = [...KINDS, { id: 'k1', basedOn: 'draft' }];
    const numbers = () => {
      numberNotes(root, NO_NOTES_BEFORE, own);
      const marks = [...root.querySelectorAll<HTMLElement>('.footnote')];
      return marks.map((one) => [one.dataset.number, one.querySelector('.note-mark')?.textContent]);
    };
    const none = [undefined, ''];
    expect(numbers()).toEqual([['1', '1'], none, none, ['2', '2'], none, ['a', 'a']]);
    // One that has become a draft note has lost its number.
    root.querySelector<HTMLElement>('p')!.dataset.kind = 'draft';
    expect(numbers()).toEqual([none, none, none, ['1', '1'], none, ['a', 'a']]);
  });
});
