import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { over } from '$lib/ui/over';
import { INBOX_PLACE, places } from './places.svelte';

/** A thing that lies over a place, as a sheet does: open while it has its step. */
function opened() {
  const thing = { open: true, closed: () => {} };
  thing.closed = places.step(() => {
    thing.open = false;
    thing.closed();
  });
  return thing;
}

const leave = vi.fn();

beforeEach(() => {
  leave.mockReset();
  window.glaukopisAndroid = { ground: () => {}, leave, asked: () => '{}', photographed: () => {} };
  places.begin();
});

afterEach(() => {
  delete window.glaukopisAndroid;
});

describe('the places of the phone', () => {
  it('begin at the Inbox, and tell dialogs to make steps', () => {
    expect(places.current).toEqual(INBOX_PLACE);
    expect(places.depth).toBe(1);
    expect(over.opened).toBeTypeOf('function');
  });

  it('go, and Back goes back', () => {
    places.go({ at: 'write' });
    expect(places.current).toEqual({ at: 'write' });
    places.go({ at: 'settings' });
    expect(places.current).toEqual({ at: 'settings' });
    places.back();
    expect(places.current).toEqual({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).not.toHaveBeenCalled();
  });

  it('make no second step where the place shown is gone to again', () => {
    places.go({ at: 'settings' });
    places.go({ at: 'settings' });
    expect(places.depth).toBe(2);
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('close a sheet at Back, and the place stays', () => {
    places.go({ at: 'write' });
    const sheet = opened();
    places.back();
    expect(sheet.open).toBe(false);
    expect(places.current).toEqual({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('have one step fewer when a sheet closed by itself', () => {
    const before = places.depth;
    const sheet = opened();
    expect(places.depth).toBe(before + 1);
    sheet.open = false;
    sheet.closed();
    expect(places.depth).toBe(before);
    // Told twice, it takes nothing more away.
    sheet.closed();
    expect(places.depth).toBe(before);
  });

  it('end at the place gone to when a sheet is closed and a place gone to at once', () => {
    const sheet = opened();
    sheet.closed();
    places.go({ at: 'write' });
    expect(places.current).toEqual({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    // The other way round: the place first, the sheet's step taken out after.
    const other = opened();
    places.go({ at: 'write' });
    other.closed();
    expect(places.current).toEqual({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(places.depth).toBe(1);
  });

  it('close two sheets, one over the other, one at a time', () => {
    const under = opened();
    const upper = opened();
    places.back();
    expect(upper.open).toBe(false);
    expect(under.open).toBe(true);
    places.back();
    expect(under.open).toBe(false);
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).not.toHaveBeenCalled();
  });

  it('ask to leave at Back at the Inbox, and change nothing else', () => {
    places.back();
    expect(leave).toHaveBeenCalledTimes(1);
    expect(places.current).toEqual(INBOX_PLACE);
    expect(places.depth).toBe(1);
  });

  it('show a place arrived at', () => {
    places.arrive({ at: 'write' });
    expect(places.current).toEqual({ at: 'write' });
    expect(places.depth).toBe(2);
  });

  it('show the place under one arrived at, and ask to leave once, at Back from it', () => {
    places.arrive({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).toHaveBeenCalledTimes(1);
    // The snippets are the place now, and Back from them leaves as it always did.
    places.back();
    expect(leave).toHaveBeenCalledTimes(2);
  });

  it('show the place under one arrived at at the arrow, and not ask to leave', () => {
    places.go({ at: 'write' });
    places.arrive({ at: 'write' });
    places.up();
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).not.toHaveBeenCalled();
    places.up();
    expect(places.current).toEqual(INBOX_PLACE);
    // At the snippets the arrow does nothing, and never leaves the app.
    places.up();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(places.depth).toBe(1);
    expect(leave).not.toHaveBeenCalled();
  });

  it('go on from a place gone to by hand, which Back shows before it leaves the app', () => {
    places.go({ at: 'write' });
    places.arrive({ at: 'write' });
    places.back();
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).toHaveBeenCalledTimes(1);
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('close a sheet that lies over the place when a place is arrived at', () => {
    places.go({ at: 'write' });
    const first = opened();
    const second = opened();
    places.arrive({ at: 'write' });
    expect(first.open).toBe(false);
    expect(second.open).toBe(false);
    expect(places.current).toEqual({ at: 'write' });
    expect(places.depth).toBe(3);
    places.up();
    expect(places.current).toEqual({ at: 'write' });
  });

  it('leave one step where a place is arrived at twice, and Back then shows the place from before', () => {
    places.arrive({ at: 'write' });
    places.arrive({ at: 'write' });
    expect(places.current).toEqual({ at: 'write' });
    expect(places.depth).toBe(2);
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('leave a place arrived at with leaves false as any place is left', () => {
    places.arrive({ at: 'write' }, false);
    expect(places.current).toEqual({ at: 'write' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).not.toHaveBeenCalled();
  });

  it('close a sheet opened over a place arrived at at Back, and the place stays', () => {
    places.arrive({ at: 'write' });
    const sheet = opened();
    places.back();
    expect(sheet.open).toBe(false);
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).not.toHaveBeenCalled();
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
    expect(leave).toHaveBeenCalledTimes(1);
  });

  it('close a sheet at the arrow, as Back does, and the place stays', () => {
    places.arrive({ at: 'write' });
    const sheet = opened();
    places.up();
    expect(sheet.open).toBe(false);
    expect(places.current).toEqual({ at: 'write' });
    expect(leave).not.toHaveBeenCalled();
  });

  it('let a dialog make a step through what lies over the window', () => {
    let open = true;
    const closed = over.opened!(() => (open = false));
    places.back();
    expect(open).toBe(false);
    closed();
    expect(places.depth).toBe(1);
  });

  it('go into folders of the Inbox, and Back goes up a folder at a time', () => {
    places.go({ at: 'inbox', folder: 'letters' });
    places.go({ at: 'inbox', folder: 'old' });
    expect(places.current).toEqual({ at: 'inbox', folder: 'old' });
    places.back();
    expect(places.current).toEqual({ at: 'inbox', folder: 'letters' });
    places.back();
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('go back to a folder of the path at once, what lies over the place closed', () => {
    places.go({ at: 'inbox', folder: 'letters' });
    places.go({ at: 'inbox', folder: 'old' });
    const sheet = opened();
    places.upTo(INBOX_PLACE);
    expect(sheet.open).toBe(false);
    expect(places.current).toEqual(INBOX_PLACE);
    expect(places.depth).toBe(1);
    // A place not among the steps is not gone to.
    places.upTo({ at: 'inbox', folder: 'nowhere' });
    expect(places.current).toEqual(INBOX_PLACE);
  });

  it('tell documents and folders apart, and put the folder in the place of a document deleted', () => {
    places.go({ at: 'inbox', folder: 'letters' });
    places.go({ at: 'document', id: 'a' });
    places.go({ at: 'document', id: 'b' });
    expect(places.depth).toBe(4);
    places.back();
    expect(places.current).toEqual({ at: 'document', id: 'a' });
    places.replace({ at: 'inbox', folder: 'letters' });
    expect(places.current).toEqual({ at: 'inbox', folder: 'letters' });
    expect(places.depth).toBe(2);
    places.go({ at: 'document', id: 'c' });
    places.replace({ at: 'inbox', folder: 'other' });
    expect(places.current).toEqual({ at: 'inbox', folder: 'other' });
    places.back();
    expect(places.current).toEqual({ at: 'inbox', folder: 'letters' });
  });
});
