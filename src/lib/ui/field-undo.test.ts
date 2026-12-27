import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { followFields, writeAnew } from './field-undo';

let done = () => {};
const behind = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  done = followFields();
  document.body.innerHTML = '<input id="a" /><textarea id="b"></textarea>';
  window.addEventListener('keydown', behind);
});
afterEach(() => {
  done();
  window.removeEventListener('keydown', behind);
  behind.mockReset();
  vi.useRealTimers();
});

const field = (id: string) => document.getElementById(id) as HTMLInputElement;
/** Writes as one does, a letter at a time without a pause, or so much at once. */
function type(at: HTMLInputElement, words: string, how = 'insertText') {
  at.focus();
  for (const part of how === 'insertText' ? [...words] : [words]) {
    const told = { bubbles: true, inputType: how };
    at.dispatchEvent(new InputEvent('beforeinput', told));
    at.value += part;
    at.dispatchEvent(new InputEvent('input', told));
    vi.advanceTimersByTime(20);
  }
}
const press = (at: HTMLElement, key: string, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', {
    key,
    ctrlKey: true,
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  at.dispatchEvent(event);
  vi.advanceTimersByTime(20);
  return event;
};

it('takes back what was written since the last pause, and writes it again', () => {
  const a = field('a');
  type(a, 'Iliad');
  vi.advanceTimersByTime(900);
  type(a, ', book 1');
  type(a, ' (Homer)', 'insertFromPaste');
  press(a, 'z');
  expect(a.value).toBe('Iliad, book 1');
  press(a, 'z');
  expect(a.value).toBe('Iliad');
  press(a, 'Z', true);
  press(a, 'y');
  expect(a.value).toBe('Iliad, book 1 (Homer)');
  press(a, 'z');
  type(a, '!');
  press(a, 'y');
  expect(a.value).toBe('Iliad, book 1!');
});

it('is of the field that has the cursor, and the key goes to nothing behind it', () => {
  const [a, b] = [field('a'), field('b')];
  type(a, 'Nagy');
  type(b, 'A note');
  press(b, 'z');
  // Nothing is left there: the key is taken all the same.
  expect(press(b, 'z').defaultPrevented).toBe(true);
  expect([a.value, b.value]).toEqual(['Nagy', '']);
  expect(behind).not.toHaveBeenCalled();
});

it('leaves the key to a panel that undoes what was said in its fields, but while one is written in', () => {
  document.body.innerHTML = '<div data-undoes><input id="a" data-being-written /></div>';
  const a = field('a');
  type(a, '12');
  press(a, 'z');
  expect(a.value).toBe('');
  a.removeAttribute('data-being-written');
  expect(press(a, 'z').defaultPrevented).toBe(false);
  expect(behind).toHaveBeenCalledOnce();
});

it('forgets what the field held before the program gave it other words', () => {
  const a = field('a');
  type(a, 'Lord 1960');
  a.value = 'Parry 1971';
  press(a, 'z');
  expect(a.value).toBe('Parry 1971');
  type(a, ', 12');
  press(a, 'z');
  expect(a.value).toBe('Parry 1971');
});

it('has what a button wrote for one as a step, whoever keeps the field hearing of it', () => {
  const a = field('a');
  const heard = vi.fn();
  a.addEventListener('input', () => heard(a.value));
  type(a, 'The Singer of Tales');
  writeAnew(a, 'The singer of tales');
  press(a, 'z');
  expect(heard.mock.calls.slice(-2).flat()).toEqual(['The singer of tales', 'The Singer of Tales']);
});
