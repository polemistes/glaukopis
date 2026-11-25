import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';

const HASH = 'a'.repeat(64);

const api = vi.hoisted(() => ({
  loaded: { state: null as Uint8Array | null, updates: [] as Uint8Array[] },
  heard: null as ((update: Uint8Array) => void) | null,
  notebookLoad: vi.fn(),
  notebookAppend: vi.fn(async (_update: Uint8Array, _time?: number) => {}),
  notebookSaveState: vi.fn(async () => {}),
  notebookHold: vi.fn(async () => {}),
  notebookSweep: vi.fn(async (_held: string[]) => 0),
  notebookSayHeld: vi.fn(async (_files: string[]) => {}),
  notebookReadableWrite: vi.fn(async () => {}),
  notebookKeepBefore: vi.fn(async () => true),
  notebookToLibrary: vi.fn(async (_hash: string, _origin: string | null) => ({})),
}));

vi.mock('$lib/api/notebook', () => ({
  notebookLoad: api.notebookLoad,
  notebookAppend: api.notebookAppend,
  notebookSaveState: api.notebookSaveState,
  notebookHold: api.notebookHold,
  notebookSweep: api.notebookSweep,
  notebookSayHeld: api.notebookSayHeld,
  notebookReadableWrite: api.notebookReadableWrite,
  notebookKeepBefore: api.notebookKeepBefore,
  notebookToLibrary: api.notebookToLibrary,
  notebookTakeFiles: vi.fn(),
  notebookTakeImage: vi.fn(),
  onNotebookUpdate: vi.fn(async (heard: (update: Uint8Array) => void) => {
    api.heard = heard;
    return () => {};
  }),
}));

/** The synchronization as the notebook asks it: in no home, unless a test says otherwise. */
const round = vi.hoisted(() => ({
  reached: true,
  go: null as (() => void) | null,
}));

vi.mock('$lib/sync/sync.svelte', () => ({
  sync: {
    follow: async () => {},
    get roundReached() {
      return round.reached;
    },
    untilRoundReached: () =>
      new Promise<void>((resolve) => {
        round.go = () => {
          round.reached = true;
          resolve();
        };
      }),
  },
}));

/** The module as a new window has it. */
async function fresh() {
  vi.resetModules();
  const { theNotebook } = await import('./open.svelte');
  const { Notebook } = await import('./model/notebook.svelte');
  const { finishBeforeClose } = await import('$lib/state/closing');
  return { theNotebook, Notebook, finishBeforeClose };
}

beforeEach(() => {
  round.reached = true;
  round.go = null;
  vi.clearAllMocks();
  api.loaded = { state: null, updates: [] };
  api.notebookLoad.mockImplementation(async () => api.loaded);
  api.heard = null;
});

afterEach(() => {
  vi.useRealTimers();
});

/** A picture as a snippet holds it. */
const OWL = { hash: HASH, name: 'owl.png', extension: 'png' };

describe('the one notebook of the window', () => {
  it('is read once, and is the same whenever asked for', async () => {
    const { theNotebook } = await fresh();
    const first = theNotebook.open();
    expect(theNotebook.open()).toBe(first);
    const notebook = await first;
    expect(await theNotebook.open()).toBe(notebook);
    expect(theNotebook.current).toBe(notebook);
    expect(api.notebookLoad).toHaveBeenCalledTimes(1);
    expect(theNotebook.holder()!.undoManager).toBe(notebook.undoManager);
  });

  it('puts the files of old notes that wait in Files once it is open and the sweep has answered', async () => {
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    before.load(null, []);
    before.doc.transact(() => before.yToFiles.set(HASH, { name: 'thesis.pdf', extension: 'pdf' }));
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    const notebook = await theNotebook.open();
    await vi.waitFor(() => expect(notebook.toFiles).toEqual([]));
    expect(api.notebookToLibrary).toHaveBeenCalledWith(HASH, 'thesis.pdf');
    expect(api.notebookSweep.mock.invocationCallOrder[0]).toBeLessThan(
      api.notebookToLibrary.mock.invocationCallOrder[0],
    );
    // Taken off the list, which is kept: written to the log.
    await notebook.flush();
    expect(api.notebookAppend).toHaveBeenCalled();
  });

  it('says why it could not be read, and is read again when asked again', async () => {
    const { theNotebook } = await fresh();
    api.notebookLoad.mockRejectedValueOnce(new Error('no disk'));
    await expect(theNotebook.open()).rejects.toThrow('no disk');
    expect(theNotebook.failure).toBe('no disk');
    await theNotebook.open();
    expect(theNotebook.failure).toBeNull();
  });

  it('what is written is appended to its log', async () => {
    const { theNotebook } = await fresh();
    const notebook = await theNotebook.open();
    notebook.addSnippet({ name: 'Kept' });
    await notebook.flush();
    expect(api.notebookAppend).toHaveBeenCalledTimes(1);
    const [update, time] = api.notebookAppend.mock.calls[0];
    expect(update).toBeInstanceOf(Uint8Array);
    expect(typeof time).toBe('number');
  });

  it('what another window wrote is applied, and not appended again', async () => {
    const { theNotebook, Notebook } = await fresh();
    const notebook = await theNotebook.open();
    const other = new Notebook();
    // A window of this version writes snippets of the new shape.
    const id = other.addTextSnippet({ name: 'Elsewhere' });
    api.heard!(Y.encodeStateAsUpdate(other.doc));
    expect(notebook.snippet(id)!.name).toBe('Elsewhere');
    await notebook.flush();
    expect(api.notebookAppend).not.toHaveBeenCalled();
  });

  it('what is heard while the notebook is being read is in it once it is read', async () => {
    const { theNotebook, Notebook } = await fresh();
    let give: ((loaded: typeof api.loaded) => void) | null = null;
    api.notebookLoad.mockImplementationOnce(
      () => new Promise<typeof api.loaded>((resolve) => (give = resolve)),
    );
    const opening = theNotebook.open();
    await vi.waitFor(() => expect(give).not.toBeNull());
    // It listens before it reads: a round of the synchronization writes a snippet meanwhile.
    expect(api.heard).not.toBeNull();
    const other = new Notebook();
    const during = other.addTextSnippet({ name: 'Written while it was read' });
    api.heard!(Y.encodeStateAsUpdate(other.doc));
    expect(theNotebook.current).toBeNull();
    give!({ state: null, updates: [] });
    const notebook = await opening;
    expect(notebook.snippet(during)!.name).toBe('Written while it was read');
    // And from then on every change at once.
    const after = other.addTextSnippet({ name: 'Written after' });
    api.heard!(Y.encodeStateAsUpdate(other.doc));
    expect(notebook.snippet(after)!.name).toBe('Written after');
    await notebook.flush();
    expect(api.notebookAppend).not.toHaveBeenCalled();
  });

  it('a notebook that could not be read listens no more, and is listened to anew when read again', async () => {
    const { theNotebook, Notebook } = await fresh();
    api.notebookLoad.mockRejectedValueOnce(new Error('no disk'));
    await expect(theNotebook.open()).rejects.toThrow('no disk');
    const notebook = await theNotebook.open();
    const other = new Notebook();
    const id = other.addTextSnippet({ name: 'Elsewhere' });
    api.heard!(Y.encodeStateAsUpdate(other.doc));
    expect(notebook.snippet(id)!.name).toBe('Elsewhere');
  });

  it('keeps its folder as it was before notes of the old shape are brought to the shape of snippets', async () => {
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    const id = before.addSnippet();
    before.addText(id, 'Old words.');
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    let kept: ((done: boolean) => void) | null = null;
    api.notebookKeepBefore.mockImplementationOnce(
      () => new Promise<boolean>((resolve) => (kept = resolve)),
    );
    const opening = theNotebook.open();
    await vi.waitFor(() => expect(kept).not.toBeNull());
    // Not given to anyone, and nothing written, before the folder is kept.
    expect(theNotebook.current).toBeNull();
    expect(api.notebookAppend).not.toHaveBeenCalled();
    kept!(true);
    const notebook = await opening;
    expect(notebook.snippet(id)!.kind).toBe('text');
    expect(notebook.ySnippets.get(id)!.get('kind')).toBe('text');
    await notebook.flush();
    expect(api.notebookAppend).toHaveBeenCalled();
    expect(api.notebookKeepBefore).toHaveBeenCalledTimes(1);
  });

  it('opens the notebook as it is where its folder could not be kept, and reshapes nothing', async () => {
    const { theNotebook, Notebook } = await fresh();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const before = new Notebook();
    const id = before.addSnippet({ name: 'Old' });
    before.addText(id, 'Old words.');
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    api.notebookKeepBefore.mockRejectedValueOnce(new Error('disk full'));
    const notebook = await theNotebook.open();
    expect(notebook.ySnippets.get(id)!.has('kind')).toBe(false);
    expect(notebook.snippet(id)!.words).toContain('old words.');
    expect(error).toHaveBeenCalled();
    await notebook.flush();
    expect(api.notebookAppend).not.toHaveBeenCalled();
    error.mockRestore();
  });

  it('in a home, opens the notebook as it is and reshapes only once a round has reached the server', async () => {
    const { theNotebook, Notebook } = await fresh();
    round.reached = false;
    const before = new Notebook();
    const id = before.addSnippet();
    before.addText(id, 'Old words.');
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    const notebook = await theNotebook.open();
    expect(theNotebook.current).toBe(notebook);
    expect(notebook.ySnippets.get(id)!.has('kind')).toBe(false);
    expect(notebook.snippet(id)!.words).toContain('old words.');
    expect(api.notebookKeepBefore).not.toHaveBeenCalled();
    expect(round.go).not.toBeNull();
    round.go!();
    await notebook.afterRound;
    expect(api.notebookKeepBefore).toHaveBeenCalledTimes(1);
    expect(notebook.ySnippets.get(id)!.get('kind')).toBe('text');
    // Written as every change is, which tells the engine to send it.
    await notebook.flush();
    expect(api.notebookAppend).toHaveBeenCalled();
  });

  it('asks for nothing to be kept where there is nothing of the old shape', async () => {
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    before.addTextSnippet({ name: 'New' });
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    await theNotebook.open();
    expect(api.notebookKeepBefore).not.toHaveBeenCalled();
  });

  it('the store is asked once to sweep, with the files the snippets hold', async () => {
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    const id = before.addSnippet();
    before.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    before.addFigure(id, { hash: HASH, name: 'owl.png', extension: 'png' });
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    await theNotebook.open();
    await theNotebook.open();
    expect(api.notebookSweep).toHaveBeenCalledTimes(1);
    expect(api.notebookSweep).toHaveBeenCalledWith([HASH]);
  });

  it('the sweep is not asked for where the window does not sweep', async () => {
    vi.useFakeTimers();
    const { theNotebook } = await fresh();
    theNotebook.sweeps = false;
    const notebook = await theNotebook.open();
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSweep).not.toHaveBeenCalled();
    // What its snippets hold is said all the same: when it has been read, and as it changes.
    // (How many times it is said before is not held to: under load a second saying of
    // the same, which does no harm, can come before the change.)
    expect(api.notebookSayHeld).toHaveBeenCalled();
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([]);
    const before = api.notebookSayHeld.mock.calls.length;
    notebook.addFigure(notebook.addSnippet(), OWL);
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.notebookSayHeld.mock.calls.length).toBeGreaterThan(before);
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([HASH]);
  });

  it('nothing is said of what the snippets hold before the sweep has answered', async () => {
    vi.useFakeTimers();
    const { theNotebook } = await fresh();
    let answer: ((swept: number) => void) | null = null;
    api.notebookSweep.mockImplementationOnce(
      () => new Promise<number>((resolve) => (answer = resolve)),
    );
    const notebook = await theNotebook.open();
    expect(answer).not.toBeNull();
    notebook.addFigure(notebook.addSnippet(), OWL);
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).not.toHaveBeenCalled();
    // Once it has, at once, and as the snippets are by then.
    answer!(0);
    await vi.advanceTimersByTimeAsync(0);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    expect(api.notebookSayHeld).toHaveBeenCalledWith([HASH]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
  });

  it('what the snippets hold as they were read is said once, when the sweep has answered', async () => {
    vi.useFakeTimers();
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    const id = before.addSnippet();
    before.holdFile(OWL, null);
    before.addFigure(id, OWL);
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    const notebook = await theNotebook.open();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.notebookSweep).toHaveBeenCalledWith([HASH]);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    expect(api.notebookSayHeld).toHaveBeenCalledWith([HASH]);
    // And not again while the snippets hold the same.
    await vi.advanceTimersByTimeAsync(5000);
    notebook.setName(id, 'Named');
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
  });

  it('where the sweep failed, what was said before is left until the snippets hold other files', async () => {
    vi.useFakeTimers();
    const { theNotebook, Notebook } = await fresh();
    const before = new Notebook();
    const id = before.addSnippet();
    before.holdFile(OWL, null);
    before.addFigure(id, OWL);
    api.loaded = { state: Y.encodeStateAsUpdate(before.doc), updates: [] };
    api.notebookSweep.mockRejectedValueOnce(new Error('no disk'));
    const notebook = await theNotebook.open();
    await vi.advanceTimersByTimeAsync(5000);
    notebook.setName(id, 'Named');
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).not.toHaveBeenCalled();
    notebook.deleteSnippets([id]);
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    expect(api.notebookSayHeld).toHaveBeenCalledWith([]);
  });

  it('a picture put into a snippet is said within the second, and not again while the snippets hold the same', async () => {
    vi.useFakeTimers();
    const { theNotebook, Notebook } = await fresh();
    const notebook = await theNotebook.open();
    await vi.advanceTimersByTimeAsync(0);
    // As it was read: holding nothing.
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([]);
    const id = notebook.addSnippet();
    notebook.addFigure(id, OWL);
    await vi.advanceTimersByTimeAsync(999);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(2);
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([HASH]);
    // A second change that leaves the list as it was.
    notebook.setName(id, 'Named');
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(2);
    // What another window, or a round of the synchronization, wrote is said as what is written here.
    const other = new Notebook();
    const theirs = other.addSnippet();
    const plate = { hash: 'b'.repeat(64), name: 'plate.png', extension: 'png' };
    other.holdFile(plate, null);
    other.addFigure(theirs, plate);
    api.heard!(Y.encodeStateAsUpdate(other.doc));
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(3);
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([HASH, plate.hash]);
    // What was saved with the whole notebook is said already.
    notebook.deleteSnippets([id]);
    await notebook.snapshot(true);
    expect(api.notebookSaveState).toHaveBeenLastCalledWith(expect.any(Uint8Array), {
      notes: 1,
      files: [plate.hash],
    });
    await vi.advanceTimersByTimeAsync(5000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(3);
  });

  it('what could not be said of the files is said with the next change', async () => {
    vi.useFakeTimers();
    const { theNotebook } = await fresh();
    api.notebookSayHeld.mockRejectedValueOnce(new Error('no disk'));
    const notebook = await theNotebook.open();
    await vi.advanceTimersByTimeAsync(0);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(1);
    // A change that leaves the snippets holding what they held: said all the same, since it was not said.
    notebook.addSnippet({ name: 'Named' });
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(2);
    expect(api.notebookSayHeld).toHaveBeenLastCalledWith([]);
    notebook.addSnippet({ name: 'Another' });
    await vi.advanceTimersByTimeAsync(1000);
    expect(api.notebookSayHeld).toHaveBeenCalledTimes(2);
  });

  it('a file a snippet comes to hold is told to the store', async () => {
    const { theNotebook } = await fresh();
    const notebook = await theNotebook.open();
    const id = notebook.addSnippet();
    notebook.addFigure(id, { hash: HASH, name: 'lib.png', extension: 'png' });
    expect(api.notebookHold).toHaveBeenCalledWith([HASH]);
  });

  it('before the window closes, what is not yet written is written, and then the whole', async () => {
    const { theNotebook, finishBeforeClose } = await fresh();
    const notebook = await theNotebook.open();
    notebook.addSnippet();
    expect(await finishBeforeClose()).toEqual([]);
    expect(api.notebookAppend).toHaveBeenCalledTimes(1);
    expect(api.notebookSaveState).toHaveBeenCalledTimes(1);
    expect(api.notebookSaveState).toHaveBeenCalledWith(expect.any(Uint8Array), {
      notes: 1,
      files: [],
    });
    expect(api.notebookReadableWrite).toHaveBeenCalledTimes(1);
  });

  it('no readable copy is written where the window keeps none', async () => {
    const { theNotebook, finishBeforeClose } = await fresh();
    theNotebook.readable = false;
    const notebook = await theNotebook.open();
    notebook.addSnippet();
    expect(await finishBeforeClose()).toEqual([]);
    expect(api.notebookSaveState).toHaveBeenCalledTimes(1);
    expect(api.notebookReadableWrite).not.toHaveBeenCalled();
  });

  it('a log that could not be written keeps the window open', async () => {
    const { theNotebook, finishBeforeClose } = await fresh();
    const notebook = await theNotebook.open();
    api.notebookAppend.mockRejectedValue(new Error('disk full'));
    notebook.addSnippet();
    const failures = await finishBeforeClose();
    expect(failures.length).toBe(1);
    expect(api.notebookSaveState).not.toHaveBeenCalled();
    api.notebookAppend.mockReset();
  });
});
