import { expect, it, vi } from 'vitest';

const known = vi.hoisted(() => ({
  surfaces: { loaded: true, list: [] as { id: string; name: string }[], load: vi.fn() },
}));
vi.mock('$lib/projects/surfaces.svelte', () => known);

const { copyToSurface, laysOnSurfaces } = await import('./onto-surface');

it('Copy to surface has the surfaces by name, and lays on the one that is chosen what the menu is of', () => {
  const brought = { kind: 'documents' as const, ids: ['book'] };
  // A window without surfaces has no such item.
  expect(copyToSurface(brought)).toEqual([]);
  const lay = vi.fn(async () => []);
  laysOnSurfaces(lay);
  expect(copyToSurface(brought)[0]).toMatchObject({ label: 'Copy to surface', disabled: true });
  known.surfaces.list = [
    { id: 'a', name: 'Birds' },
    { id: 'b', name: '' },
  ];
  const [item] = copyToSurface(brought);
  if (item.kind !== 'submenu') throw new Error('no submenu');
  const under = item.items as { label: string; action: () => void }[];
  expect([item.disabled, under.map(({ label }) => label)]).toEqual([false, ['Birds', 'Untitled']]);
  under[1].action();
  expect(lay).toHaveBeenCalledWith('b', brought);
});
