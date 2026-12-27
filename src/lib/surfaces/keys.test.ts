import { describe, expect, it, vi } from 'vitest';
import { cardKey, type CardKeys } from './keys';

function keys(): CardKeys {
  return {
    arrow: vi.fn(),
    all: vi.fn(),
    toggle: vi.fn(() => true),
    escape: vi.fn(() => true),
    copy: vi.fn(() => true),
    gather: vi.fn(),
    rename: vi.fn(),
    shift: vi.fn(),
    menu: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
    fit: vi.fn(),
    zoom: vi.fn(),
  };
}

const press = (key: string, more: KeyboardEventInit = {}) =>
  new KeyboardEvent('keydown', { key, ...more });

describe('the keys of a surface of cards', () => {
  it('gathers by Ctrl+G, names by F2, expands by Enter, and chooses all by Ctrl+A', () => {
    const to = keys();
    expect(cardKey(press('g', { ctrlKey: true }), to)).toBe(true);
    expect(cardKey(press('F2'), to)).toBe(true);
    expect(cardKey(press('Enter'), to)).toBe(true);
    expect(cardKey(press('a', { ctrlKey: true }), to)).toBe(true);
    expect(to.gather).toHaveBeenCalledTimes(1);
    expect(to.rename).toHaveBeenCalledTimes(1);
    expect(to.toggle).toHaveBeenCalledTimes(1);
    expect(to.all).toHaveBeenCalledTimes(1);
  });

  it('copies by Ctrl+C where something is chosen, and else leaves the key to others', () => {
    const to = keys();
    expect(cardKey(press('c', { ctrlKey: true }), to)).toBe(true);
    expect(cardKey(press('c', { ctrlKey: true }), { ...to, copy: () => false })).toBe(false);
  });

  it('opens the menu of what is chosen by Shift+F10 and by the menu key', () => {
    const to = keys();
    expect(cardKey(press('F10', { shiftKey: true }), to)).toBe(true);
    expect(cardKey(press('ContextMenu'), to)).toBe(true);
    expect(cardKey(press('F10'), to)).toBe(false);
    expect(to.menu).toHaveBeenCalledTimes(2);
  });

  it('takes back and does again by the keys of undo', () => {
    const to = keys();
    cardKey(press('z', { ctrlKey: true }), to);
    cardKey(press('z', { ctrlKey: true, shiftKey: true }), to);
    cardKey(press('y', { ctrlKey: true }), to);
    expect(to.undo).toHaveBeenCalledTimes(1);
    expect(to.redo).toHaveBeenCalledTimes(2);
  });

  it('goes to the nearest card by the arrows, and orders a card inside by Alt with them', () => {
    const to = keys();
    cardKey(press('ArrowLeft'), to);
    cardKey(press('ArrowDown', { altKey: true }), to);
    cardKey(press('ArrowUp', { altKey: true }), to);
    expect(to.arrow).toHaveBeenCalledWith('left');
    expect(to.shift).toHaveBeenNthCalledWith(1, 1);
    expect(to.shift).toHaveBeenNthCalledWith(2, -1);
  });

  it('has no key that takes a thing off the surface, joins or takes apart', () => {
    const to = keys();
    for (const event of [
      press('Delete'),
      press('Backspace'),
      press('j', { ctrlKey: true }),
      press('g', { ctrlKey: true, shiftKey: true }),
    ])
      expect(cardKey(event, to)).toBe(false);
    for (const called of Object.values(to)) expect(called).not.toHaveBeenCalled();
  });
});
