import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProfileFile } from '$lib/api/pages';

const api = vi.hoisted(() => ({ takeIn: vi.fn() }));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pressProfileTakeIn: api.takeIn,
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { addProfile, chosenProfiles, letGoProfiles } = await import('./profiles');

const hash = (n: string) => n.repeat(64);
const profile = (n: string): ProfileFile => ({
  hash: hash(n),
  name: `Press ${n}.icc`,
  extension: 'icc',
  said: `Press ${n} of the printer`,
});

/** The same read from disk, where nothing can be undone. */
async function again(p: InstanceType<typeof Project>) {
  const { encodeStateAsUpdate } = await import('yjs');
  const q = new Project(null);
  q.load(encodeStateAsUpdate(p.doc), []);
  return q;
}

beforeEach(() => {
  api.takeIn.mockReset().mockImplementation(async (path: string) => profile(path.slice(-5, -4)));
});

describe('a profile of a press of the writer’s own', () => {
  it('is taken in and carried by the project, which is no step to undo, and goes with it to others', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const added = await addProfile(p, '/from/the/printer/b.icc');
    expect(api.takeIn.mock.calls).toEqual([['/from/the/printer/b.icc']]);
    expect(added).toEqual(profile('b'));
    expect(p.profiles).toEqual([profile('b')]);
    expect(p.canUndo).toBe(false);
    expect(p.usedFiles()).toContainEqual({
      hash: hash('b'),
      extension: 'icc',
      name: 'Press b.icc',
    });
    // Carried once, and as it was.
    p.keepProfile({ ...profile('b'), said: 'Another' });
    expect(p.profiles).toEqual([profile('b')]);
    // Read where it goes, it is there.
    expect((await again(p)).profiles).toEqual([profile('b')]);
  });

  it('is not carried where it is no profile of a press', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    api.takeIn.mockRejectedValueOnce({ kind: 'invalid', message: '“screen.icc” is no profile' });
    await expect(addProfile(p, '/screen.icc')).rejects.toBeTruthy();
    expect(p.profiles).toEqual([]);
  });

  it('is let go where no document chooses it, once nothing can be undone', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    await addProfile(p, '/b.icc');
    await addProfile(p, '/c.icc');
    p.keepPrint(PROJECT, { for: 'print', press: { own: hash('c') } });
    expect(chosenProfiles(p)).toEqual(new Set([hash('c')]));
    // Something can be undone: nothing is let go.
    p.setTitle(PROJECT, 'The sea');
    letGoProfiles(p);
    expect(p.profiles.map((one) => one.hash)).toEqual([hash('b'), hash('c')]);
    const q = await again(p);
    letGoProfiles(q);
    expect(q.profiles.map((one) => one.hash)).toEqual([hash('c')]);
    expect(q.canUndo).toBe(false);
  });
});
