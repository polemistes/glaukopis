import { describe, expect, it } from 'vitest';
import type { Choices, Offered } from '$lib/api/documents';
import {
  AT_FIRST,
  asSet,
  asksPages,
  choicesOf,
  isSame,
  ofSet,
  setOf,
  withNumbering,
  withSet,
} from './choices';

const offered = (...numberings: Offered['numberings']): Offered => ({
  edges: true,
  breaks: true,
  columns: false,
  fields: true,
  notes: false,
  boxes: false,
  annotations: true,
  numberings,
  byPages: false,
});
const verses = {
  key: 'a/l',
  name: 'Verses',
  numbers: 'lines',
  position: 'left',
} as const satisfies Offered['numberings'][number];
const lines = {
  key: 'b/m',
  numbers: 'page-lines',
  position: 'right',
} as const satisfies Offered['numberings'][number];

describe('the pages', () => {
  it('are asked where something is chosen that they alone know, and for no other file', () => {
    const has = offered(verses, lines);
    const of = (more: Partial<Choices>) => asksPages({ ...AT_FIRST, ...more }, has);
    expect(of({})).toBe(false);
    expect(of({ boxes: 'near' })).toBe(true);
    expect(of({ fields: 'words' })).toBe(true);
    // Lines as they are written are counted without them, and those of the page are not.
    expect(of({ numberings: { 'a/l': { way: 'line' } } })).toBe(false);
    expect(of({ numberings: { 'b/m': { way: 'frames' } } })).toBe(true);
    expect(of({ numberings: { 'b/m': { way: 'counted' } } })).toBe(false);
    expect(asksPages(AT_FIRST, { ...has, byPages: true })).toBe(true);
  });
});

describe('what is chosen of a file for Word or Writer', () => {
  it('is as at first where it was not kept, or cannot be read', () => {
    expect(choicesOf(undefined)).toEqual(AT_FIRST);
    const odd = { look: 'pretty', columns: 'pages', annotations: 3, numberings: { a: { way: 7 } } };
    expect(choicesOf(odd)).toEqual({
      ...AT_FIRST,
      columns: 'pages',
      numberings: { a: { way: 'out' } },
    });
    const kept = { annotations: { way: 'line', place: 'before', spaces: 3 } };
    expect(choicesOf(kept).annotations).toEqual({ way: 'line', place: 'before', spaces: 3 });
  });

  it('is saved in a set that knows a numbering by what it is called, and goes for every document', () => {
    const chosen: Choices = {
      ...AT_FIRST,
      look: 'plain',
      numberings: { 'a/l': { way: 'frames' }, 'b/m': { way: 'line', spaces: 2 } },
    };
    const set = asSet(chosen, offered(verses, lines));
    expect(set.numberings).toEqual({
      Verses: { way: 'frames' },
      'Lines on the page': { way: 'line', spaces: 2 },
    });
    // In another document they have other keys, and one that the set has nothing of is as at first.
    const other = offered({ ...verses, key: 'z/9' }, { ...lines, key: 'z/8', name: 'Rows' });
    expect(ofSet(set, other)).toEqual({ ...chosen, numberings: { 'z/9': { way: 'frames' } } });
  });

  it('is found among the sets by what it says, whatever the order', () => {
    const here = offered(verses);
    const sets = [
      { name: 'Journal', choices: { look: 'plain' } },
      { name: 'Press', choices: { numberings: { Verses: { spaces: 2, way: 'line' } } } },
    ];
    const chosen = { ...AT_FIRST, numberings: { 'a/l': { way: 'line', spaces: 2 } } } as Choices;
    expect(setOf(sets, chosen, here)).toBe('Press');
    expect(setOf(sets, AT_FIRST, here)).toBeUndefined();
    // One that is left out is as one of which nothing is said.
    expect(isSame(AT_FIRST, { ...AT_FIRST, numberings: { 'a/l': { way: 'out' } } }, here)).toBe(
      true,
    );
    const names = withSet(sets, { name: 'Journal', choices: AT_FIRST }).map(({ name }) => name);
    expect(names).toEqual(['Journal', 'Press']);
  });

  it('has one numbering alone counted by Word or Writer', () => {
    const one = withNumbering(AT_FIRST, 'a/l', { way: 'counted' });
    expect(withNumbering(one, 'b/m', { way: 'counted' }).numberings).toEqual({
      'a/l': { way: 'out' },
      'b/m': { way: 'counted' },
    });
  });
});
