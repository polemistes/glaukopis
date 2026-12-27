import { afterEach, describe, expect, it, vi } from 'vitest';

// The row is mounted and written in, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const { clear, named, say, show, stubBrowser } = await import('../fields/testing');
const { default: Row } = await import('./Row.svelte');
stubBrowser();
afterEach(clear);

/** A row of a setting that is words, and what is fixed by it. */
function words(id: string, value: string) {
  const fix = vi.fn(() => true);
  const adjusting = { fix, stands: () => ({ said: false, fixed: false, canFix: false }) };
  show(Row, { adjusting, dial: { id, name: 'Words', of: 'words', value } });
  return { fix, field: named('Words') };
}

describe('a setting that is a few words', () => {
  it('is told without the spaces at its ends', () => {
    const { fix, field } = words('notesTitle', 'Notes');
    say(field, ' Endnotes ');
    expect(fix).toHaveBeenCalledWith('Endnotes', expect.anything());
  });

  it('keeps them where it is printed between two others, also where nothing else is changed', () => {
    const { fix, field } = words('contentsBetween', ',');
    say(field, ' – ');
    expect(fix).toHaveBeenLastCalledWith(' – ', expect.anything());
    say(field, ', ');
    expect(fix).toHaveBeenLastCalledWith(', ', expect.anything());
    expect(fix).toHaveBeenCalledTimes(2);
  });
});

describe('a setting that is a whole number', () => {
  it('goes by its own step, the pages of a book by the two of a leaf', () => {
    const fix = vi.fn(() => true);
    const adjusting = { fix, stands: () => ({ said: false, fixed: false, canFix: false }) };
    const dial = { id: 'spinePages', name: 'Pages', of: 'count', value: 200, step: 2, least: 0 };
    show(Row, { adjusting, dial });
    document.querySelector<HTMLButtonElement>('[data-more]')!.click();
    expect(fix).toHaveBeenLastCalledWith(202, expect.anything());
  });
});
