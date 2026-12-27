import { expect, it, vi } from 'vitest';

const kept = vi.hoisted(() => ({ opened: [] as string[], remembered: [] as string[], views: 0 }));
vi.mock('$lib/projects/projects.svelte', async (original) => ({
  ...(await original<object>()),
  openProject: async (id: string) => void kept.opened.push(id),
  rememberOpened: (id: string) => void kept.remembered.push(id),
}));
vi.mock('$lib/api/projects', async (original) => ({
  ...(await original<object>()),
  projectSaveView: async () => void kept.views++,
}));

const { opener } = await import('$lib/opened/open-projects.svelte');
const { pagesOpener } = await import('./opener');

it('a document whose pages are shown in their own window is opened, but not as something the writer opened', async () => {
  await pagesOpener.open('a');
  await pagesOpener.saveView('a', {}, []);
  expect(kept).toEqual({ opened: ['a'], remembered: [], views: 0 });
  // As a side opens one, it is.
  await opener.open('a');
  await opener.saveView('a', {}, []);
  expect(kept).toEqual({ opened: ['a', 'a'], remembered: ['a'], views: 1 });
});
