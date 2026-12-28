import { expect, it, vi } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { CAPTIONS } from '$lib/project/model/earlier/fixtures';
import { firstOf, shapedOf, stateOf } from '$lib/project/model/earlier/testing';
import { Project } from '$lib/project/model/project.svelte';
import { blocksText } from '$lib/project/model/text';

const made = vi.hoisted(() => ({ project: null as unknown }));

vi.mock('$lib/api/projects', () => ({
  projectLoad: async () => ({ state: stateOf(CAPTIONS), updates: [] }),
}));
vi.mock('$lib/projects/projects.svelte', () => ({
  projects: { closed: async () => {}, create: async (name: string) => ({ id: 'map', name }) },
}));
vi.mock('$lib/projects/elsewhere', () => ({
  writeElsewhere: (_id: string, what: (project: unknown) => Promise<void>) => what(made.project),
}));
vi.mock('$lib/projects/changes/changes', () => ({ projectMade: () => {} }));

import { makeProjectsMap } from './projects-map';

it('a map of everything has the texts of a project of an earlier version as this one has them', async () => {
  const map = new Project();
  map.begin('Map');
  made.project = map;
  const list = [{ id: 'old', name: 'Captions', description: '' } as ProjectInfo];
  await makeProjectsMap({ name: 'Map', everything: true, folders: [], list });
  const things = map.tree().sequence.find((id) => map.node(id)!.title === 'Things')!;
  const now = shapedOf(CAPTIONS);
  expect(blocksText(map.blocksOf(things))).toBe(blocksText(now.blocksOf(firstOf(now))));
});
