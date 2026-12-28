import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';
import { blocksHtml } from '$lib/figures/html';
import { linemark, paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { lines, projectOf, verse, words } from './testing';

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
const { flushSync } = await import('svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { numbersOfTexts } = await import('./counted.svelte');
const { numbersDrawn, takePressed } = await import('./drawn.svelte');
const { numberDrag } = await import('./dragging.svelte');
const { numberField } = await import('./field.svelte');

const L: Numbering = { id: 'L', numbers: 'lines', every: 2 };

let stops: (() => void)[] = [];
afterEach(() => {
  for (const stop of stops.splice(0)) stop();
  Reflect.deleteProperty(document, 'caretRangeFromPoint');
  menuState.close();
  numberField.asked = null;
  document.body.replaceChildren();
});

/** The texts of a project drawn without editors, one after the other. */
function draw(numberings: Numbering[], ...texts: Block[][]) {
  const { p, ids } = projectOf(...texts);
  p.addNumberings(PROJECT, numberings);
  const roots = ids.map((element, n) => {
    const section = document.body.appendChild(document.createElement('section'));
    section.dataset.section = element;
    const root = section.appendChild(document.createElement('div'));
    // Each text stands under the one before, a line ten high.
    root.getBoundingClientRect = () => new DOMRect(100, n * 100, 200, 90);
    const given = () => {
      const blocks = p.blocksOf(element);
      const numbered = numbersOfTexts(p, PROJECT).texts.get(element);
      return { html: blocksHtml(blocks), blocks, numbered, project: p, at: PROJECT, element };
    };
    const first = given();
    root.innerHTML = first.html;
    const { update, destroy } = numbersDrawn(root, first);
    stops.push(destroy);
    flushSync();
    const again = () => {
      const next = given();
      if (next.html !== root.dataset.html) root.innerHTML = root.dataset.html = next.html;
      update(next);
      flushSync();
    };
    root.dataset.html = first.html;
    return { root, section, again };
  });
  return { p, ids, roots };
}

const numbersIn = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>('.line-number')].map(
    ({ dataset: { n, unshown, side } }) =>
      `${unshown === undefined ? n : `(${n})`}${side === 'left' ? '' : ` ${side}`}`,
  );
const point = (at: Element) => at.dispatchEvent(new Event('pointermove', { bubbles: true }));

describe('the numbers of a text that is drawn without an editor', () => {
  it('are put before their lines, and those that are not printed when the pointer first comes', () => {
    const { roots } = draw([L], [verse('a', 'b', 'c'), verse('d')]);
    const [{ root }] = roots;
    expect(numbersIn(root)).toEqual(['2', '4']);
    const [first, second] = root.querySelectorAll('p');
    // The words of the text are as they were, and the number stands where its line begins.
    expect(root.textContent).toBe('abcd');
    expect(first.querySelector('.line-number')!.nextSibling?.textContent).toBe('b');
    expect(second.firstElementChild!.className).toBe('line-number');
    point(roots[0].section);
    expect(numbersIn(root)).toEqual(['(1)', '2', '(3)', '4']);
  });

  it('are others where they are counted anew, and the text that stands there is the same', () => {
    const { p, ids, roots } = draw([L], [verse('a')], [verse('b', 'c')]);
    const [p1] = roots[1].root.querySelectorAll('p');
    expect(numbersIn(roots[1].root)).toEqual(['2']);
    p.sayNumber({ element: ids[0], steps: [{ block: 0 }], at: 0 }, L, { number: '7' });
    for (const one of roots) one.again();
    expect(roots.map(({ root }) => numbersIn(root))).toEqual([['7'], ['8']]);
    expect(roots[1].root.querySelector('p')).toBe(p1);
  });

  it('stand in the text after how far the line is set in, over it, and at a place in a margin', () => {
    const line = [linemark({ margin: 'x', indent: 2 }), words('b')];
    const place = { kind: 'place' as const, numbering: 'P' };
    const { roots } = draw(
      [
        { id: 'T', numbers: 'lines', every: 1, position: 'text' },
        { id: 'A', numbers: 'paragraphs', position: 'above' },
        { id: 'P', numbers: 'places', position: 'right' },
      ],
      [verse(line), paragraph([words('c '), place, words('d')])],
    );
    const [first, second] = roots[0].root.querySelectorAll('p');
    const order = (el: Element) =>
      [...el.childNodes].map((node) =>
        node instanceof HTMLElement ? (node.dataset.side ?? node.className) : node.textContent,
      );
    expect(order(first)).toEqual(['above', 'line-margin', 'linemark', 'text', 'b']);
    expect(order(second)).toEqual(['above', 'text', 'c ', 'place-number', 'right', 'd']);
  });

  it('are pressed as in an editor, and the press gives the text none', () => {
    const { ids, roots } = draw([L], [verse('a', 'b')]);
    const [{ root, section }] = roots;
    const pressed = vi.fn();
    section.addEventListener('mousedown', pressed);
    const number = root.querySelector<HTMLElement>('.line-number')!;
    number.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    expect(pressed).not.toHaveBeenCalled();
    number.click();
    expect(numberField.asked).toMatchObject({ element: ids[0], number: { label: '2' } });
    number.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(menuState.current?.items.length).toBeGreaterThan(5);
  });

  it('are dragged from one text to another, and what is between them has none', () => {
    const { p, roots } = draw([{ ...L, every: 1 }], [verse('a', 'b')], [verse('c', 'd')]);
    for (const [n, { root, section }] of roots.entries()) {
      point(section);
      const all = root.querySelectorAll<HTMLElement>('.line-number');
      all.forEach((el, line) => {
        el.getBoundingClientRect = () => new DOMRect(80, n * 100 + line * 20, 10, 20);
      });
      root.querySelector('p')!.getBoundingClientRect = () => new DOMRect(100, n * 100, 200, 40);
    }
    const number = roots[0].root.querySelectorAll<HTMLElement>('.line-number')[1];
    const at = (type: string, y: number, on: EventTarget = window) =>
      on.dispatchEvent(new MouseEvent(type, { clientX: 85, clientY: y, bubbles: true }));
    at('pointerdown', 25, number);
    // Over its own line it lands nowhere, and beside another it is shown there.
    at('pointermove', 32);
    expect(numberDrag.now).toMatchObject({ label: '2', on: null });
    at('pointermove', 8);
    expect(numberDrag.now?.on?.line).toEqual({ left: 100, right: 300, top: 0, bottom: 20 });
    at('pointermove', 90);
    at('pointermove', 125);
    at('pointerup', 125);
    expect(lines(p)).toEqual(['1', '-', '-', '2']);
  });

  it('tell which line was pressed for the menu, before the text has its editor', () => {
    const S: Numbering = { id: 'S', numbers: 'paragraphs' };
    const { ids, roots } = draw([L, S], [verse('a', 'b', 'c')]);
    const [{ root }] = roots;
    const p = root.querySelector('p')!;
    const range = document.createRange();
    const b = [...p.childNodes].find((node) => node.textContent === 'b')!;
    range.setStart(b, 1);
    Object.assign(document, { caretRangeFromPoint: () => range });
    p.dispatchEvent(new MouseEvent('mousedown', { button: 2, bubbles: true }));
    const pressed = takePressed(ids[0])!;
    expect(pressed).toMatchObject({ steps: [{ block: 0 }], kind: 'line' });
    expect(pressed.numbers.map(({ number }) => `${number.n}:${number.label}`)).toEqual([
      '1:1',
      '0:2',
    ]);
    // Told once, and of that element alone.
    expect(takePressed(ids[0])).toBeNull();
  });
});
