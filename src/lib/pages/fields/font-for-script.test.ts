import { beforeEach, expect, it, vi } from 'vitest';

vi.mock('$lib/api/documents', () => ({
  fontsList: vi.fn(async () => [
    { name: 'Literata', whose: 'glaukopis' },
    { name: 'Andika', whose: 'glaukopis' },
    { name: 'Öland', whose: 'computer' },
    { name: 'Brill', whose: 'computer' },
  ]),
}));
const { fonts } = await import('$lib/fonts/fonts.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { chooseFontFor } = await import('./font-for-script');

beforeEach(() => {
  fonts.forget();
  menuState.close();
  document.body.replaceChildren(document.createElement('button'));
});

/** The menu for Greek, where these fonts have all its letters. */
async function opened(found: string[] | null) {
  const asked = {
    carried: [{ hash: 'a', family: 'Brill' }],
    fontsFor: vi.fn(async () => found),
    sayFontFor: vi.fn(),
  };
  await chooseFontFor('Andika', 'Grek', document.querySelector('button')!, asked);
  return { items: menuState.current?.items, asked };
}
const told = (items: object[] = []) =>
  items.map((item) => ('kind' in item ? '# ' : '') + ('label' in item ? item.label : ''));

it('a font for a script is chosen among those that have all its letters, under whose they are', async () => {
  const { items, asked } = await opened(['brill', 'Literata', 'Öland']);
  expect(asked.fontsFor).toHaveBeenCalledWith('Grek');
  expect(told(items)).toEqual([
    '# Glaukopis',
    'Literata',
    '# This document',
    'Brill',
    '# This computer',
    'Öland',
  ]);
  (items![3] as { action: () => void }).action();
  expect(asked.sayFontFor.mock.calls).toEqual([['Andika', 'Grek', 'Brill']]);
});

it('no font is offered where none has them all, and no menu where that is not known', async () => {
  expect((await opened([])).items).toMatchObject([{ label: 'No such font', disabled: true }]);
  menuState.close();
  expect((await opened(null)).items).toBeUndefined();
});
