import { afterEach, describe, expect, it, vi } from 'vitest';

// The fields are mounted and written in, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { clear, key, leave, named, one, press, say, show, stubBrowser, write } =
  await import('./testing');
const { default: CountField } = await import('./CountField.svelte');
const { default: ShareField } = await import('./ShareField.svelte');
const { default: LengthStep } = await import('./LengthStep.svelte');
stubBrowser();
afterEach(clear);

const less = () => one('[data-less]');
const more = () => one('[data-more]');

describe('a count', () => {
  it('is one more or less, and no less than it can be', () => {
    const { told } = show(CountField, { value: 3, least: 2 });
    press(less());
    press(less());
    press(more());
    press(more());
    expect(told).toEqual([2, 3, 4]);
    expect(named('Field').value).toBe('4');
  });

  it('goes by the arrows of the keyboard, and Tab goes past its buttons', () => {
    const { told } = show(CountField, { value: 3 });
    named('Field').focus();
    key('ArrowUp');
    key('ArrowDown');
    expect(told).toEqual([4, 3]);
    expect(less().tabIndex).toBe(-1);
  });

  it('is told once, when one is done writing it, and not letter by letter', () => {
    const { told } = show(CountField, { value: 3 });
    const field = named('Field');
    write(field, '1');
    write(field, '12');
    expect(told).toEqual([]);
    key('Enter', field);
    leave(field);
    expect(told).toEqual([12]);
  });

  it('is told too when one goes from it, and left as it was by Escape', () => {
    const { told } = show(CountField, { value: 3 });
    const field = named('Field');
    write(field, '5');
    leave(field);
    expect(told).toEqual([5]);
    write(field, '9');
    // The first Escape is for what was written, the next for what the field stands in.
    expect(key('Escape', field)).toBe(false);
    expect(field.value).toBe('5');
    expect(key('Escape', field)).toBe(true);
    leave(field);
    expect(told).toEqual([5]);
  });

  it('is not told where nothing else was written', () => {
    const { told } = show(CountField, { value: 3 });
    say(named('Field'), '3');
    expect(told).toEqual([]);
  });

  it('marks what it cannot read, and lets go of it when one goes away', () => {
    const { told } = show(CountField, { value: 3, least: 2, most: 8 });
    const field = named('Field');
    for (const none of ['x', '1', '9', '2.5', '']) {
      say(field, none);
      expect(field.getAttribute('aria-invalid'), none).toBe('true');
    }
    leave(field);
    expect(told).toEqual([]);
    expect(field.value).toBe('3');
  });

  it('has words for nought and for what it is a number of', () => {
    const { told } = show(CountField, {
      value: 0,
      zero: 'Any number',
      told: (n: number) => `${n} letters`,
    });
    const field = named('Field');
    expect(field.value).toBe('Any number');
    field.focus();
    say(field, '5 letters');
    say(field, 'any number');
    expect(told).toEqual([5, 0]);
  });

  it('may be nothing where there is a word for that', () => {
    const { told } = show(CountField, { value: null, none: '', from: 4 });
    const field = named('Field');
    expect(field.value).toBe('–');
    press(more());
    say(field, '');
    expect(told).toEqual([4, null]);
  });

  it('keeps its letters from the keys of the window, but not those given with Ctrl', () => {
    show(CountField, { value: 3 });
    const field = named('Field');
    field.focus();
    expect(key('p', field)).toBe(false);
    const seen = vi.fn();
    window.addEventListener('keydown', seen, { once: true });
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));
    expect(seen).toHaveBeenCalledOnce();
  });
});

describe('a share', () => {
  it('is kept as a part of one and told in per cent', () => {
    const { told } = show(ShareField, { value: 1.45 });
    const field = named('Field');
    expect(field.value).toBe('145 %');
    say(field, '67,5');
    press(more());
    press(less());
    press(less());
    // To the nearest whole step, and on from there.
    expect(told).toEqual([0.675, 0.7, 0.65, 0.6]);
  });

  it('is less than nought only where that is said', () => {
    const first = show(ShareField, { value: 0.02, step: 0.01 });
    say(named('Field'), '-2');
    expect(first.told).toEqual([]);
    clear();
    const { told } = show(ShareField, { value: 0, least: -0.1, step: 0.01, zero: 'None' });
    expect(named('Field').value).toBe('None');
    press(less());
    say(named('Field'), '-2 %');
    expect(told).toEqual([-0.01, -0.02]);
  });

  it('begins from what it usually is where there is nothing', () => {
    const { told } = show(ShareField, { value: null, none: '', from: 0.5 });
    press(more());
    say(named('Field'), '');
    expect(told).toEqual([0.5, null]);
  });
});

describe('a length', () => {
  const setUp = (props: Record<string, unknown>) => {
    const asked: number[] = [];
    const fixed: (number | null)[] = [];
    show(LengthStep, {
      unit: 'mm',
      onask: (way: number) => asked.push(way),
      onfix: (points: number | null) => void fixed.push(points),
      ...props,
    });
    return { asked, fixed };
  };

  it('is asked to be more by its buttons, and fixed by what is written', () => {
    const { asked, fixed } = setUp({ value: 72 });
    expect(named('Field').value).toBe('25.4 mm');
    press(more());
    key('ArrowDown', named('Field'));
    say(named('Field'), '10 pt');
    expect(asked).toEqual([1, -1]);
    expect(fixed).toEqual([10]);
  });

  it('has a word for nought and for nothing, and cannot be less than it can', () => {
    const { asked, fixed } = setUp({ value: 0, zero: 'None', none: 'As it follows' });
    expect(named('Field').value).toBe('None');
    expect(less().disabled).toBe(true);
    key('ArrowDown', named('Field'));
    say(named('Field'), '-3');
    expect(asked).toEqual([]);
    key('Escape', named('Field'));
    say(named('Field'), '');
    expect(fixed).toEqual([null]);
  });

  it('is marked where the pages cannot have it', () => {
    setUp({ value: 10, onfix: () => false });
    say(named('Field'), '500');
    expect(named('Field').getAttribute('aria-invalid')).toBe('true');
  });

  it('may be less than nought where that is said', () => {
    const { fixed } = setUp({ value: -10, unit: 'pt', least: -Infinity });
    expect(named('Field').value).toBe('-10 pt');
    say(named('Field'), '-118');
    expect(fixed).toEqual([-118]);
  });
});
