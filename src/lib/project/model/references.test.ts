import { expect, it } from 'vitest';
import { Project } from './project.svelte';
import type { RefRecord } from './types';

it('a reference that does not say when it was changed is kept as it is, and in place of the one that was there', () => {
  const project = new Project(null);
  project.begin('The sea');
  const { modified, ...record }: RefRecord = {
    ...{ id: 'r1', key: 'nagy1979', type: 'book', fields: {}, names: {}, modified: '2026-12-28' },
    ...{ authors: 'Nagy', year: '1979', title: 'The Best of the Achaeans', container: '' },
  };
  const put = (key: string, said = {}) => {
    project.putReference({ ...record, key, ...said } as RefRecord);
    return project.refs.get('r1')!.key;
  };
  expect(['nagy1979', 'nagy1979a'].map((key) => put(key))).toEqual(['nagy1979', 'nagy1979a']);
  expect(put('nagy1979b', { modified })).toBe('nagy1979b');
  expect(put('nagy1979c', { modified: '2026-12-27' })).toBe('nagy1979b');
  expect(put('nagy1979d')).toBe('nagy1979d');
});
