import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const read = vi.hoisted(() => vi.fn());
const takeInbox = vi.hoisted(() => vi.fn());
vi.mock('./inbox.svelte', () => ({ inbox: { read } }));
vi.mock('./making', () => ({ takeInbox }));

const { answer, followAsked, readAsked, takeAsked } = await import('./asked');
const { INBOX_PLACE, places } = await import('./places.svelte');

const leave = vi.fn();
const asked = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  read.mockResolvedValue(undefined);
  takeInbox.mockResolvedValue([]);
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
  it('makes documents of what lies in the inbox and reads the Inbox again where something was shared, and nothing else', async () => {
    await answer({ kept: {}, note: false });
    expect(read).not.toHaveBeenCalled();
    expect(takeInbox).not.toHaveBeenCalled();
    await answer({ kept: { a: 'Chrome' }, note: false });
    expect(takeInbox).toHaveBeenCalledTimes(1);
    expect(read).toHaveBeenCalledTimes(1);
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('begins a new snippet, from which Back leaves the app', async () => {
    await answer({ kept: {}, note: true });
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).not.toHaveBeenCalled();
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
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
