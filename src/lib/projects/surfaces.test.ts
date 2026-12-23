import { beforeEach, describe, expect, it, vi } from 'vitest';

// The surfaces are kept on a disk in memory, in the place of the core.
vi.mock('$lib/api/surfaces', async () => {
  const { calls, theDisk } = await import('$lib/surfaces/fixtures');
  const answered = calls(theDisk);
  // The reading of the list can be held back by a test.
  return { ...answered, surfaceList: vi.fn(answered.surfaceList) };
});

const { theDisk: disk } = await import('$lib/surfaces/fixtures');
const { byName, surfaces } = await import('./surfaces.svelte');

beforeEach(async () => {
  disk.clear();
  await surfaces.load();
});

const names = () => surfaces.list.map((s) => s.name);

describe('the surfaces there are', () => {
  it('stand by name as the language sorts, whatever the case, numbers by what they count', () => {
    const named = (name: string, id = name) => ({ id, name, created: '', modified: '' });
    const list = [
      named('part 10'),
      named('Part 2'),
      named('ærlig'),
      named('Zebra'),
      named('apple'),
    ];
    const order = (language: string) => byName(list, language).map((s) => s.name);
    expect(order('en')).toEqual(['ærlig', 'apple', 'Part 2', 'part 10', 'Zebra']);
    // In Norwegian æ stands after z.
    expect(order('nb')).toEqual(['apple', 'Part 2', 'part 10', 'Zebra', 'ærlig']);
    // What was given is left as it was.
    expect(list[0].name).toBe('part 10');
    // Two of one name stand in one order always.
    const twins = [named('Same', 'b'), named('Same', 'a')];
    expect(byName(twins).map((s) => s.id)).toEqual(['a', 'b']);
    expect(byName([...twins].reverse()).map((s) => s.id)).toEqual(['a', 'b']);
  });

  it('are read from the core, and follow what is made, renamed, deleted and brought back', async () => {
    disk.put('a', 'Letters');
    await surfaces.load();
    expect(surfaces.loaded).toBe(true);
    expect(names()).toEqual(['Letters']);

    const made = await surfaces.create('An overview');
    expect(names()).toEqual(['An overview', 'Letters']);
    expect(surfaces.of(made.id)?.name).toBe('An overview');
    await surfaces.rename(made.id, 'The order of part two');
    expect(names()).toEqual(['Letters', 'The order of part two']);

    const before = surfaces.trashed;
    await surfaces.remove('a');
    expect(names()).toEqual(['The order of part two']);
    expect(surfaces.of('a')).toBeUndefined();
    expect(surfaces.trashed).toBe(before + 1);
    const [entry] = [...disk.trash.keys()];
    await surfaces.restore(entry);
    expect(names()).toEqual(['Letters', 'The order of part two']);
    expect(surfaces.trashed).toBe(before + 2);
  });

  it('are read again when they changed on disk, by another window or a round of the synchronization', async () => {
    disk.put('a', 'Letters');
    await surfaces.load();
    // Renamed and one more made elsewhere.
    disk.stored.get('a')!.name = 'Letters, sorted';
    disk.put('b', 'From the laptop');
    const before = surfaces.trashed;
    await surfaces.reload();
    expect(names()).toEqual(['From the laptop', 'Letters, sorted']);
    expect(surfaces.trashed).toBe(before + 1);
  });

  it('reads anew what was read while a surface was being made here, and does not lose it', async () => {
    disk.put('a', 'Letters');
    await surfaces.load();
    // A reading that is on its way when a surface is made answers without it.
    const { surfaceList } = await import('$lib/api/surfaces');
    const stale = await surfaceList();
    const slow = vi.mocked(surfaceList);
    let answer!: () => void;
    const held = new Promise<void>((resolve) => (answer = resolve));
    slow.mockImplementationOnce(async () => {
      await held;
      return stale;
    });
    const reading = surfaces.reload();
    const made = await surfaces.create('Made meanwhile');
    answer();
    await reading;
    expect(surfaces.of(made.id)?.name).toBe('Made meanwhile');
    expect(names()).toEqual(['Letters', 'Made meanwhile']);
  });

  it('counts each time a new surface is asked for from elsewhere', () => {
    const before = surfaces.newAsked;
    surfaces.askNew();
    surfaces.askNew();
    expect(surfaces.newAsked).toBe(before + 2);
  });
});
