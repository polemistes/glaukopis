import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const read = vi.hoisted(() => vi.fn());
vi.mock('./collected.svelte', () => ({ collected: { read } }));

const { answer, followAsked, readAsked, takeAsked } = await import('./asked');
const { places } = await import('./places.svelte');

const leave = vi.fn();
const asked = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  read.mockResolvedValue(undefined);
  window.glaukopisAndroid = { ground: () => {}, leave, asked, photographed: () => {} };
  places.begin();
});

afterEach(() => {
  delete window.glaukopisAndroid;
});

describe('what the Android part says was asked', () => {
  it('is read from a string of JSON', () => {
    expect(readAsked('{"kept":{"a":"Chrome","b":""},"note":true}')).toEqual({
      kept: { a: 'Chrome', b: '' },
      note: true,
    });
  });

  it('is read from the thing itself', () => {
    expect(readAsked({ kept: { a: '' }, note: false })).toEqual({ kept: { a: '' }, note: false });
  });

  it('leaves out what is not told', () => {
    expect(readAsked('{}')).toEqual({ kept: {}, note: false });
    expect(readAsked('{"kept":{"a":"Files"}}')).toEqual({ kept: { a: 'Files' }, note: false });
    expect(readAsked('{"note":true}')).toEqual({ kept: {}, note: true });
  });

  it('takes the things whose app is words, and a snippet only where it says true', () => {
    expect(readAsked({ kept: { a: 'Chrome', b: 1, c: null, d: '' }, note: 'true' })).toEqual({
      kept: { a: 'Chrome', d: '' },
      note: false,
    });
    expect(readAsked({ kept: ['a'], note: 1 })).toEqual({ kept: {}, note: false });
    expect(readAsked({ kept: 'a' })).toEqual({ kept: {}, note: false });
  });

  it('is nothing asked where it is anything else', () => {
    for (const said of ['not json', '', '[1]', '"text"', '3', 'null', [], 3, true, null, undefined])
      expect(readAsked(said), String(said)).toEqual({ kept: {}, note: false });
  });
});

describe('answering what was asked', () => {
  it('reads what was collected again where something was shared, and nothing else', async () => {
    await answer({ kept: {}, note: false });
    expect(read).not.toHaveBeenCalled();
    await answer({ kept: { a: 'Chrome' }, note: false });
    expect(read).toHaveBeenCalledTimes(1);
    expect(places.current).toEqual({ at: 'collected' });
  });

  it('begins a new snippet, from which Back leaves the app', async () => {
    await answer({ kept: {}, note: true });
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).not.toHaveBeenCalled();
    places.back();
    expect(places.current).toEqual({ at: 'collected' });
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('asks the Android part for the keyboard once a new snippet asked for is shown, since no touch brought it', async () => {
    vi.useFakeTimers();
    const keyboard = vi.fn();
    window.glaukopisAndroid = { ground: () => {}, leave, asked, photographed: () => {}, keyboard };
    try {
      await answer({ kept: {}, note: true });
      expect(keyboard).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1000);
      expect(keyboard).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks the Android part what was asked, and answers what it says while the page runs', async () => {
    asked.mockReturnValue('{"note":true}');
    await takeAsked();
    expect(places.current).toEqual({ at: 'write' });
    places.begin();
    const ends = followAsked();
    asked.mockReturnValue('{"kept":{"x":""}}');
    window.dispatchEvent(new Event('glaukopis-asked'));
    await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(1));
    ends();
  });
});
