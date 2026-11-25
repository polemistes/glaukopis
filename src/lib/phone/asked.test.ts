import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const inbox = vi.hoisted(() => ({ takeInbox: vi.fn(), snippetOfThing: vi.fn() }));
vi.mock('./inbox', async (original) => ({ ...(await original<object>()), ...inbox }));

const opened = vi.hoisted(() => ({ open: vi.fn(), current: null as unknown }));
vi.mock('$lib/notebook/open.svelte', () => ({ theNotebook: opened }));

const { answer, followAsked, readAsked, takeAsked } = await import('./asked');
const { phoneHooks } = await import('./hooks');
const { places } = await import('./places.svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');

const leave = vi.fn();
const asked = vi.fn();

let notebook: InstanceType<typeof Notebook>;

/** What the inbox does as it is taken in: a snippet made of each thing, by the name of the thing. */
function takesIn(things: Record<string, string>) {
  inbox.snippetOfThing.mockImplementation((thing: string) => things[thing]);
}

beforeEach(() => {
  vi.clearAllMocks();
  notebook = new Notebook();
  opened.open.mockResolvedValue(notebook);
  opened.current = notebook;
  inbox.takeInbox.mockResolvedValue(undefined);
  inbox.snippetOfThing.mockReturnValue(undefined);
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
  it('takes the inbox in whatever was asked', async () => {
    await answer({ kept: {}, note: false });
    expect(inbox.takeInbox).toHaveBeenCalledTimes(1);
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('makes a new snippet in the box that receives, with no tag, from which Back leaves the app', async () => {
    const box = notebook.addBox('Ideas');
    notebook.receiveIn(box);
    const before = notebook.list.length;
    await answer({ kept: {}, note: true });
    expect(notebook.list).toHaveLength(before + 1);
    const here = places.current;
    expect(here).toMatchObject({ at: 'note', fresh: true });
    if (here.at !== 'note') throw new Error('not a snippet');
    expect(notebook.snippet(here.snippet)).toMatchObject({ box, tags: [], kind: 'text' });
    // Named as names are, by the time; and it says it was written here.
    expect(notebook.snippet(here.snippet)!.name).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    expect(notebook.snippet(here.snippet)!.about.way).toBe('written');
    expect(leave).not.toHaveBeenCalled();
    places.back();
    expect(places.current).toEqual({ at: 'notes' });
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

  it('makes the new snippet after the inbox was taken in, between two steps of undo', async () => {
    const order: string[] = [];
    inbox.takeInbox.mockImplementation(async () => order.push('taken'));
    const before = notebook.list.length;
    notebook.undoManager.clear();
    await answer({ kept: {}, note: true });
    expect(order).toEqual(['taken']);
    expect(notebook.list).toHaveLength(before + 1);
    // One step of its own: a change after it is not undone with it.
    notebook.addSnippet();
    notebook.undo();
    expect(notebook.list).toHaveLength(before + 1);
    notebook.undo();
    expect(notebook.list).toHaveLength(before);
  });

  it('makes no snippet where the notebook cannot be read', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    opened.open.mockRejectedValue(new Error('unreadable'));
    await answer({ kept: {}, note: true });
    expect(places.current).toEqual({ at: 'notes' });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('shows nothing of what was shared, and says the app it came from of what was made of it once the inbox was taken in', async () => {
    const snippet = notebook.addTextSnippet({ seen: false });
    const order: string[] = [];
    inbox.takeInbox.mockImplementation(async () => {
      order.push('taken');
      takesIn({ 'thing-a': snippet });
    });
    await answer({ kept: { 'thing-a': 'Chrome' }, note: false });
    expect(order).toEqual(['taken']);
    expect(places.current).toEqual({ at: 'notes' });
    expect(places.depth).toBe(1);
    expect(leave).not.toHaveBeenCalled();
    expect(notebook.snippet(snippet)!.about.app).toBe('Chrome');
    // It is no step of undo.
    expect(notebook.canUndo).toBe(true);
    notebook.undo();
    expect(notebook.snippet(snippet)).toBeUndefined();
  });

  it('says the app of each snippet in the stack a thing shared became', async () => {
    const a = notebook.addTextSnippet();
    const b = notebook.addTextSnippet();
    const stack = notebook.stack([a, b])!;
    takesIn({ 'thing-a': stack });
    await answer({ kept: { 'thing-a': 'Files' }, note: false });
    expect(notebook.snippet(a)!.about.app).toBe('Files');
    expect(notebook.snippet(b)!.about.app).toBe('Files');
  });

  it('says no app where none was said, or no snippet was made of the thing', async () => {
    const snippet = notebook.addTextSnippet();
    takesIn({ 'thing-a': snippet });
    await answer({ kept: { 'thing-a': '', 'thing-none': 'Chrome' }, note: false });
    expect(notebook.snippet(snippet)!.about.app).toBeUndefined();
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('answers two things asked at once one after the other', async () => {
    let free: () => void = () => {};
    const snippet = notebook.addTextSnippet();
    inbox.takeInbox
      .mockImplementationOnce(() => new Promise<void>((resolve) => (free = resolve)))
      .mockResolvedValueOnce(undefined);
    takesIn({ 'thing-a': snippet });
    const first = answer({ kept: {}, note: true });
    const second = answer({ kept: { 'thing-a': 'Chrome' }, note: false });
    await vi.waitFor(() => expect(inbox.takeInbox).toHaveBeenCalledTimes(1));
    // The second waits for the first.
    expect(places.current).toEqual({ at: 'notes' });
    expect(notebook.snippet(snippet)!.about.app).toBeUndefined();
    free();
    await Promise.all([first, second]);
    expect(inbox.takeInbox).toHaveBeenCalledTimes(2);
    expect(places.current).toMatchObject({ at: 'note', fresh: true });
    expect(notebook.snippet(snippet)!.about.app).toBe('Chrome');
  });

  it('is answered by a hook of the scripts as the Android part would ask it', async () => {
    const snippet = notebook.addTextSnippet();
    takesIn({ 'thing-a': snippet });
    await phoneHooks.asked({ kept: { 'thing-a': 'Chrome' } });
    expect(notebook.snippet(snippet)!.about.app).toBe('Chrome');
    await phoneHooks.asked({});
    expect(inbox.takeInbox).toHaveBeenCalledTimes(2);
  });
});

describe('asking the Android part', () => {
  it('answers what it says, which it forgets once told', async () => {
    asked.mockReturnValueOnce('{"note":true}').mockReturnValue('{}');
    await takeAsked();
    expect(places.current).toMatchObject({ at: 'note', fresh: true });
    const size = notebook.list.length;
    await takeAsked();
    expect(inbox.takeInbox).toHaveBeenCalledTimes(2);
    expect(notebook.list).toHaveLength(size);
  });

  it('takes the inbox in all the same where the Android part cannot be asked', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    asked.mockImplementation(() => {
      throw new Error('no answer');
    });
    await takeAsked();
    expect(inbox.takeInbox).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('answers nothing asked, and takes the inbox in, where there is no Android part', async () => {
    delete window.glaukopisAndroid;
    await takeAsked();
    expect(inbox.takeInbox).toHaveBeenCalledTimes(1);
    expect(places.current).toEqual({ at: 'notes' });
  });

  it('is asked when the Android part says something was asked, until the listening ends', async () => {
    asked.mockReturnValue('{}');
    const ends = followAsked();
    window.dispatchEvent(new Event('glaukopis-asked'));
    await vi.waitFor(() => expect(asked).toHaveBeenCalledTimes(1));
    ends();
    window.dispatchEvent(new Event('glaukopis-asked'));
    expect(asked).toHaveBeenCalledTimes(1);
  });
});
