import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import { PROJECT } from '$lib/project/model/types';
import { linemark } from '$lib/project/model/text';
import { lines, projectOf, shown, verse, words } from './testing';

// The field is mounted, so with the browser's Svelte.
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
const { numberField, typeNumber } = await import('./field.svelte');
const { numberDrag } = await import('./dragging.svelte');
const { default: NumberField } = await import('./NumberField.svelte');

const L: Numbering = { id: 'L', numbers: 'lines', every: 1 };
const said = (s: object, text: string) => [linemark({ numbers: { L: s } }), words(text)];

let host: ReturnType<typeof mount> | undefined;
afterEach(() => {
  if (host) unmount(host);
  host = undefined;
  numberField.asked = null;
  document.body.replaceChildren();
});

/** A project with one text, and the field opened over the number of one of its lines. */
function open(block: ReturnType<typeof verse>, n: number) {
  const { p, ids } = projectOf([block]);
  p.addNumberings(PROJECT, [L]);
  host ??= mount(NumberField, { target: document.body });
  const text = document.body.appendChild(document.createElement('input'));
  text.focus();
  const number = shown(p, ids[0])[n];
  typeNumber({ project: p, at: PROJECT, element: ids[0], number, rect: new DOMRect(10, 10, 9, 9) });
  flushSync();
  const input = document.querySelector<HTMLInputElement>('[data-number-field]')!;
  const type = (value: string, key: string) => {
    input.value = value;
    input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    flushSync();
  };
  return { p, input, text, type };
}
const isOpen = () => !!document.querySelector('[data-number-field]');

describe('the field over a number', () => {
  it('holds the number, and Enter says what is typed there, from which the count goes on', () => {
    const { p, input, text, type } = open(verse('a', 'b', 'c'), 1);
    expect([input.value, document.activeElement]).toEqual(['2', input]);
    type(' 45a ', 'Enter');
    expect(lines(p)).toEqual(['1', '45a!', '46']);
    // What had the focus has it again.
    expect([isOpen(), document.activeElement]).toEqual([false, text]);
    p.undo();
    expect(lines(p)).toEqual(['1', '2', '3']);
  });

  it('lets go of what was typed where nothing is left in it', () => {
    const { p, type } = open(verse(said({ number: '7', position: 'right' }, 'a'), 'b'), 0);
    type('', 'Enter');
    expect(lines(p)).toEqual(['1!', '2']);
  });

  it('says nothing by Escape, where the number is as it was, or where it is left for something else', () => {
    const { p, input, text, type } = open(verse('a', 'b'), 1);
    type('9', 'Escape');
    expect([isOpen(), document.activeElement]).toEqual([false, text]);
    open(verse('a'), 0).type('1', 'Enter');
    expect(lines(p)).toEqual(['1', '2']);
    const other = open(verse('a', 'b'), 1);
    other.input.value = '9';
    other.text.focus();
    flushSync();
    expect([isOpen(), lines(other.p)]).toEqual([false, ['1', '2']]);
    expect(input.isConnected).toBe(false);
  });

  it('gives a line of its own a number that was counted with the one before, or by none', () => {
    const joined = open(verse('a', said({ joined: true }, 'b'), 'c'), 1);
    expect(joined.input.value).toBe('1');
    joined.type('5', 'Enter');
    expect(lines(joined.p)).toEqual(['1', '5!', '6']);
    const blank = open(verse('a', '', 'c'), 1);
    expect(blank.input.value).toBe('');
    blank.type('5', 'Enter');
    expect(lines(blank.p)).toEqual(['1', '5!', '6']);
    const none = open(verse(said({ counted: false, shown: false }, 'a'), 'b'), 0);
    none.type('5', 'Enter');
    expect(shown(none.p, none.p.tree().sequence[1])[0].printed).toBe('5');
  });

  it('is not made anew by what the text reads as it loses the cursor, so that what is typed stays', () => {
    const text = document.body.appendChild(document.createElement('input'));
    // The editor lets go of what was selected a moment after it has lost the cursor.
    text.addEventListener('focusout', () => void numberDrag.now);
    host = mount(NumberField, { target: document.body });
    const { p, ids } = projectOf([verse('a', 'b')]);
    p.addNumberings(PROJECT, [L]);
    text.focus();
    const number = shown(p, ids[0])[1];
    typeNumber({
      project: p,
      at: PROJECT,
      element: ids[0],
      number,
      rect: new DOMRect(10, 10, 9, 9),
    });
    flushSync();
    const input = document.querySelector<HTMLInputElement>('[data-number-field]')!;
    const selected = vi.spyOn(input, 'select');
    numberDrag.now = null;
    numberDrag.now = { label: '1', x: 0, y: 0, on: null };
    flushSync();
    expect(selected).not.toHaveBeenCalled();
    numberDrag.now = null;
  });

  it('goes along with what it is over where that is told, and is left once it is seen no more', () => {
    const { p, text, type } = open(verse('a', 'b'), 1);
    type('2', 'Escape');
    let at = $state<number | null>(10);
    const number = shown(p, p.tree().sequence[1])[1];
    const rect = () => (at === null ? null : new DOMRect(at, 0, 10, 10));
    typeNumber({ project: p, at: PROJECT, element: p.tree().sequence[1], number, rect });
    flushSync();
    const left = () => document.querySelector<HTMLElement>('.over')?.style.left;
    expect(left()).toBe('15px');
    at = 40;
    window.dispatchEvent(new Event('scroll'));
    flushSync();
    expect([left(), isOpen()]).toEqual(['45px', true]);
    at = null;
    flushSync();
    expect([isOpen(), document.activeElement]).toEqual([false, text]);
    expect(lines(p)).toEqual(['1', '2']);
  });
});
