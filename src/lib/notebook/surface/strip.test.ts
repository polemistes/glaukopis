import { describe, expect, it } from 'vitest';
import { FIRST_BOX } from '../model/boxes';
import { treeKeptNowhere } from '../tree/snippets.svelte';
import { partSnippets } from './strip';

describe('the snippets of a box on its surface', () => {
  it('are parted into the cards put, the oldest first, and the strip, the newest first, leaving those in a stack to it', () => {
    const nb = treeKeptNowhere();
    const day = (d: number) => `2026-01-0${d}T00:00:00.000Z`;
    const old = nb.addSnippet({ at: { x: 0, y: 0 }, made: day(1) });
    const newer = nb.addSnippet({ at: { x: 10, y: 0 }, made: day(2) });
    const a = nb.addSnippet({ made: day(3) });
    const b = nb.addSnippet({ made: day(4) });
    nb.addSnippet({ box: nb.addBox('Other'), made: day(5) });
    const inStack = nb.addSnippet({ made: day(6) });
    nb.stack([inStack]);
    const { placed, unplaced } = partSnippets(nb.list, FIRST_BOX);
    expect(placed.map((n) => n.id)).toEqual([old, newer]);
    expect(unplaced.map((n) => n.id)).toEqual([b, a]);
  });
});
