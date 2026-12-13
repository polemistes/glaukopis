import { describe, expect, it } from 'vitest';
import type { Spot } from '$lib/api/pages';
import { inWriting } from './going.svelte';

describe('from the pages to the text', () => {
  it('what the writer wrote is shown where it is, and what the program made at the name of its element', () => {
    const cell: Spot = {
      element: 'a',
      steps: [{ block: 1 }, { cell: [0, 2] }, { block: 0 }, { note: 4 }],
      at: 3,
    };
    expect(inWriting(cell)).toBe(cell);
    const entry: Spot = { element: 'a', steps: [{ block: 1 }, { made: 7 }], at: 12 };
    expect(inWriting(entry)).toEqual({ element: 'a', steps: ['name'], at: 0 });
  });
});
