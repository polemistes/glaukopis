import { afterEach, expect, it, vi } from 'vitest';
import { pressOn } from './press-on';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, 'elementFromPoint');
  Reflect.deleteProperty(document, 'caretRangeFromPoint');
});

/** A press at a place where something lies, with the letter that is there. */
async function pressed(on: Element, node: Node, letter: number) {
  const at = new Range();
  at.setStart(node, letter);
  Object.assign(document, { elementFromPoint: () => on, caretRangeFromPoint: () => at });
  pressOn(new MouseEvent('pointerdown', { button: 0 }) as PointerEvent);
  await new Promise((done) => setTimeout(done));
}

it('puts the cursor in the text that lies where one pressed beside a menu or a popover, and nowhere else', async () => {
  document.body.innerHTML =
    '<div contenteditable="true" tabindex="0"><p>The wrath</p></div><p class="read">Read</p>';
  const text = document.querySelector<HTMLElement>('[contenteditable]')!;
  const words = text.querySelector('p')!.firstChild!;
  await pressed(text.querySelector('p')!, words, 4);
  expect(document.activeElement).toBe(text);
  expect([getSelection()?.focusNode, getSelection()?.focusOffset]).toEqual([words, 4]);

  text.blur();
  const read = document.querySelector('.read')!;
  await pressed(read, read.firstChild!, 2);
  expect(document.activeElement).toBe(document.body);
});
