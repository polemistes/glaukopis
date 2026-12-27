import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';

// The surfaces are kept on a disk in memory, in the place of the core.
vi.mock('$lib/api/surfaces', async () => {
  const { calls, theDisk } = await import('./fixtures');
  return calls(theDisk);
});

const { theDisk: disk } = await import('./fixtures');
const { isUnlisted, openProjectId, TRY_AGAIN } = await import('$lib/projects/elsewhere');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { surfaces } = await import('$lib/projects/surfaces.svelte');
const { closeSurface, holdSurface, LET_GO_AFTER, nameSurface, openedSurface, surfaceProject } =
  await import('./open.svelte');

beforeEach(() => {
  vi.useFakeTimers();
  disk.clear();
});

afterEach(async () => {
  // Whatever a test left open is closed, so that the next reads from its own disk.
  for (const id of [...disk.stored.keys()]) await closeSurface(id);
  vi.useRealTimers();
});

/** The moment after which a surface that nothing holds is closed, passed. */
const aMomentLater = () => vi.advanceTimersByTimeAsync(LET_GO_AFTER + 10);

describe('a surface open in the window', () => {
  it('is read once however many hold it, begins with its top named after it, and is no project of the list', async () => {
    disk.put('s1', 'Letters to sort');
    const [first, second] = await Promise.all([holdSurface('s1'), holdSurface('s1')]);
    expect(disk.loads).toBe(1);
    expect(second.project).toBe(first.project);
    const project = first.project;
    expect(project.name).toBe('Letters to sort');
    expect(project.node(PROJECT)?.title).toBe('Letters to sort');
    expect(project.tree().children.get(PROJECT) ?? []).toEqual([]);
    expect(isUnlisted(project)).toBe(true);
    expect(openProjectId(project)).toBeNull();
    expect(openedSurface('s1')).toBe(project);
    // Its beginning is nothing to undo.
    expect(project.canUndo).toBe(false);
    first.release();
    second.release();
  });

  it('writes what is laid on it to its log, and saves the whole with its name when the last lets it go', async () => {
    disk.put('s1', 'Letters');
    const held = await holdSurface('s1');
    const other = await holdSurface('s1');
    held.project.addChild(PROJECT, { title: 'A letter' });
    await held.project.flush();
    expect(disk.stored.get('s1')!.updates.length).toBeGreaterThan(0);
    expect(disk.saved).toEqual([]);

    held.release();
    // Released twice by the same holder, it is still held by the other.
    held.release();
    await aMomentLater();
    expect(other.project.closed).toBe(false);
    other.release();
    await aMomentLater();
    expect(other.project.closed).toBe(true);
    expect(openedSurface('s1')).toBeUndefined();
    expect(disk.saved).toEqual([{ id: 's1', name: 'Letters' }]);
    expect(disk.stored.get('s1')!.updates).toEqual([]);

    // Opened again, it is read from disk with what lay on it.
    const again = await holdSurface('s1');
    expect(disk.loads).toBe(2);
    expect(again.project).not.toBe(held.project);
    const lying = again.project.tree().children.get(PROJECT) ?? [];
    expect(lying.map((id) => again.project.node(id)?.title)).toEqual(['A letter']);
    again.release();
  });

  it('is the one still open where it is asked for again within the moment', async () => {
    disk.put('s1', 'Letters');
    const first = await holdSurface('s1');
    first.release();
    await vi.advanceTimersByTimeAsync(LET_GO_AFTER / 2);
    const second = await holdSurface('s1');
    expect(second.project).toBe(first.project);
    await aMomentLater();
    expect(second.project.closed).toBe(false);
    expect(disk.loads).toBe(1);
    second.release();
  });

  it('is given by its id for a drop on one that is not shown, and closed by itself a moment after', async () => {
    disk.put('s1', 'Letters');
    const project = await surfaceProject('s1');
    project.addChild(PROJECT, { title: 'Dropped' });
    // Asked for again meanwhile, it is the same, and the moment begins anew.
    await vi.advanceTimersByTimeAsync(LET_GO_AFTER / 2);
    expect(await surfaceProject('s1')).toBe(project);
    await vi.advanceTimersByTimeAsync(LET_GO_AFTER / 2 + 20);
    expect(project.closed).toBe(false);
    await aMomentLater();
    expect(project.closed).toBe(true);
    // What was dropped is on disk, though nothing released it.
    const again = await holdSurface('s1');
    expect(again.project.tree().children.get(PROJECT)).toHaveLength(1);
    again.release();
  });

  it('is not closed under a view that holds it by a drop that came and went', async () => {
    disk.put('s1', 'Letters');
    const held = await holdSurface('s1');
    expect(await surfaceProject('s1')).toBe(held.project);
    await aMomentLater();
    expect(held.project.closed).toBe(false);
    held.release();
  });

  it('takes in what another window wrote into it, and what a round of the synchronization brought', async () => {
    disk.put('s1', 'Letters');
    const held = await holdSurface('s1');
    const here = held.project;
    // The same surface, open elsewhere.
    const there = new Project(null);
    there.load(Y.encodeStateAsUpdate(here.doc), []);
    const written: Uint8Array[] = [];
    there.doc.on('update', (update: Uint8Array) => written.push(update));
    const laid = there.addChild(PROJECT, { title: 'From the other window' })!;
    for (const update of written) disk.heard!('s1', update);
    expect(here.node(laid)?.title).toBe('From the other window');
    // What is of another surface, or of one that is not open, goes nowhere.
    disk.heard!('s2', written[0]);
    held.release();
  });

  it('is closed at once, whoever holds it, before it goes to the trash', async () => {
    disk.put('s1', 'Letters');
    const held = await holdSurface('s1');
    held.project.addChild(PROJECT, { title: 'A letter' });
    await closeSurface('s1');
    expect(held.project.closed).toBe(true);
    expect(openedSurface('s1')).toBeUndefined();
    expect(disk.saved).toHaveLength(1);
    // Letting go of what was closed under one does nothing.
    held.release();
    await aMomentLater();
    expect(disk.loads).toBe(1);
    // One that is not open is closed already.
    await closeSurface('s1');
    await closeSurface('never-there');
  });

  it('stays open while what was laid on it cannot be written, and is written once it can', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    disk.put('s1', 'Letters');
    const held = await holdSurface('s1');
    await held.project.flush();
    disk.full = true;
    held.project.addChild(PROJECT, { title: 'A letter' });
    held.release();
    await aMomentLater();
    expect(held.project.closed).toBe(false);
    expect(await surfaceProject('s1')).toBe(held.project);
    // Nor is it closed for the trash.
    await expect(closeSurface('s1')).rejects.toThrow('disk full');
    expect(openedSurface('s1')).toBe(held.project);
    disk.full = false;
    await vi.advanceTimersByTimeAsync(TRY_AGAIN + LET_GO_AFTER);
    expect(held.project.closed).toBe(true);
    const again = await holdSurface('s1');
    expect(again.project.tree().children.get(PROJECT)).toHaveLength(1);
    again.release();
    error.mockRestore();
  });

  it('is named in the list and in its top element, open or not', async () => {
    disk.put('s1', 'Letters');
    await surfaces.load();
    // Not open: it is opened for it, named, written and let go.
    await nameSurface('s1', 'Letters to sort');
    expect(surfaces.of('s1')?.name).toBe('Letters to sort');
    await aMomentLater();
    expect(openedSurface('s1')).toBeUndefined();
    const held = await holdSurface('s1');
    expect(held.project.name).toBe('Letters to sort');
    // Open: named in the one that is open.
    await nameSurface('s1', 'Letters, sorted');
    expect(held.project.name).toBe('Letters, sorted');
    expect(disk.stored.get('s1')!.name).toBe('Letters, sorted');
    held.release();
  });

  it('says why where a surface cannot be read, and reads it when asked again', async () => {
    await expect(holdSurface('gone')).rejects.toMatchObject({ kind: 'not-found' });
    expect(openedSurface('gone')).toBeUndefined();
    disk.put('gone', 'Back');
    const held = await holdSurface('gone');
    expect(held.project.name).toBe('Back');
    held.release();
  });
});
