import { afterEach, describe, expect, it, vi } from 'vitest';

// Mounted and written in, so with the browser's Svelte (see `steps.svelte.test.ts`).
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { clear, key, one, press, show, stubBrowser, write, named } = await import('./testing');
const { default: EdgeField } = await import('./EdgeField.svelte');
stubBrowser();
afterEach(clear);

describe('the line at one side', () => {
  it('is made thicker by a step or by what is written, and keeps its colour', () => {
    const value = { width: 0.5, colour: '#8a1c1c', named: '@accent' };
    const { told } = show(EdgeField, { value, colours: {}, step: 0.25, least: 0.05 });
    press(one('[data-more]'));
    expect(told).toEqual([{ ...value, width: 0.75 }]);
    press(one('[data-less]'));
    press(one('[data-less]'));
    press(one('[data-less]'));
    expect(told.at(-1)).toEqual({ ...value, width: 0.05 });
    const field = named('Field: Thickness');
    write(field, '4');
    key('Enter', field);
    expect(told.at(-1)).toEqual({ ...value, width: 4 });
  });
});
