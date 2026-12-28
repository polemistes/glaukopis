import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { ProjectInfo } from '$lib/api/projects';
import { branchText } from '$lib/org/of-project';
import { CAPTIONS } from '$lib/project/model/earlier/fixtures';
import {
  firstOf,
  shapedOf,
  shapedState,
  stateOf,
  strangeState,
} from '$lib/project/model/earlier/testing';
import { holdsOldShape } from '$lib/project/model/form';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

const there = vi.hoisted(() => ({
  synced: () => {},
  stop: vi.fn(),
  keep: vi.fn(async () => {}),
  close: vi.fn(),
  told: vi.fn(),
}));
vi.mock('./connection.svelte', () => ({
  colourOf: () => '#000000',
  Connection: class {
    stop = there.stop;
    constructor(_doc: unknown, _awareness: unknown, options: { onsynced: () => void }) {
      there.synced = options.onsynced;
    }
  },
}));
vi.mock('$lib/api/projects', async (original) => ({
  ...(await original<typeof import('$lib/api/projects')>()),
  projectKeepVersion: there.keep,
}));
vi.mock('$lib/projects/elsewhere', () => ({ closeHere: there.close }));
vi.mock('$lib/projects/projects.svelte', () => ({ projects: {} }));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: there.told }));

const { ProjectSharing } = await import('./sharing.svelte');

/** A project that was joined and opened, with nothing in it before what the others have arrives. */
function joined(): Project {
  const project = new Project();
  project.load(null, []);
  const info = { id: 'p', name: 'Joined', sharing: { server: 's', room: 'r', owner: false } };
  new ProjectSharing('p', project, info as ProjectInfo);
  return project;
}

describe('a project that arrives from the others', () => {
  beforeEach(() => vi.clearAllMocks());

  it('as an earlier version wrote it is brought into shape as it arrives, kept as it stood, and the others are given that', () => {
    const project = joined();
    const old = stateOf(CAPTIONS);
    Y.applyUpdate(project.doc, old, 'server');
    const sent: Uint8Array[] = [];
    project.doc.on('update', (update: Uint8Array) => sent.push(update));
    there.synced();
    expect(holdsOldShape(project.doc)).toBe(false);
    expect(branchText(project, firstOf(project))).toBe(
      branchText(shapedOf(CAPTIONS), firstOf(project)),
    );
    expect(there.keep).toHaveBeenCalledWith('p', old);
    expect(sent).toHaveLength(1);
    // The next time that they meet there is nothing to do.
    there.synced();
    expect(sent).toHaveLength(1);
  });

  it('is closed and not shown where it cannot be brought into shape, with nothing written in it', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const project = joined();
    const { state } = strangeState();
    Y.applyUpdate(project.doc, state, 'server');
    there.synced();
    said.mockRestore();
    expect(there.stop).toHaveBeenCalled();
    expect(there.close).toHaveBeenCalledWith('p');
    expect(there.told).toHaveBeenCalled();
    expect(Y.encodeStateAsUpdate(project.doc)).toEqual(state);
  });

  it('is left as it is where it is in shape, and begun where nothing is in it', () => {
    const project = joined();
    Y.applyUpdate(project.doc, shapedState(), 'server');
    const state = Y.encodeStateAsUpdate(project.doc);
    there.synced();
    expect(Y.encodeStateAsUpdate(project.doc)).toEqual(state);
    const empty = joined();
    there.synced();
    expect(empty.node(PROJECT)?.title).toBe('Joined');
    expect(there.keep).not.toHaveBeenCalled();
  });
});
