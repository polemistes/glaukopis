import { afterEach, describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import { savedNumberingsOf, settings } from '$lib/state/settings.svelte';
import { deleteSet, numberingsOfSet, renameSet, savedSets, saveSet, setNamed } from './sets';

afterEach(() => settings.set('savedNumberings', []));

const verses: Numbering[] = [
  { id: 'c', name: 'Chapter', numbers: 'places' },
  { id: 'v', numbers: 'places', again: { at: 'c' }, first: 'never', refers: '%{c}:%n%%{c}' },
  { id: 'l', numbers: 'lines', again: { at: 'elsewhere' }, text: '%{elsewhere}, %n' },
];

describe('saved numberings', () => {
  it('are kept under a name, called something else, replaced and deleted', () => {
    saveSet('  Chapter   and verse ', verses);
    saveSet('Code', [verses[0]]);
    expect(savedSets().map(({ name }) => name)).toEqual(['Chapter and verse', 'Code']);
    const { id } = setNamed('chapter and VERSE')!;
    expect(setNamed('Chapter and verse')!.numberings).toEqual(verses);
    expect(renameSet(id, 'Code')).toBe(false);
    expect(renameSet(id, 'Verse')).toBe(true);
    saveSet('Verse', [verses[2]], id);
    expect(savedSets().map((one) => [one.name, one.numberings.length])).toEqual([
      ['Code', 1],
      ['Verse', 1],
    ]);
    deleteSet(id);
    expect(savedSets().map(({ name }) => name)).toEqual(['Code']);
  });

  it('are given to an element with ids of their own, and name each other by these', () => {
    const [chapter, verse, line] = numberingsOfSet({ numberings: verses });
    const ids = [chapter, verse, line].map(({ id }) => id);
    expect(new Set([...ids, 'c', 'v', 'l']).size).toBe(6);
    expect(verse).toEqual({
      ...{ id: verse.id, numbers: 'places', first: 'never' },
      again: { at: chapter.id },
      // `%%` is the sign itself, and names nothing.
      refers: `%{${chapter.id}}:%n%%{c}`,
    });
    // One that was not saved with it is named as before.
    expect([line.again, line.text]).toEqual([{ at: 'elsewhere' }, '%{elsewhere}, %n']);
    expect(numberingsOfSet({ numberings: verses })[0].id).not.toBe(chapter.id);
  });

  it('are read with care', () => {
    const one = { id: 'a', name: 'A', numberings: [] };
    expect(savedNumberingsOf([one, { id: 'b' }, null, 'x'])).toEqual([one]);
    expect(savedNumberingsOf(undefined)).toEqual([]);
    expect(numberingsOfSet({ numberings: [{ id: 'x' } as never] })).toEqual([]);
  });
});
