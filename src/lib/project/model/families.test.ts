import { describe, expect, it } from 'vitest';
import {
  baseOf,
  factsOf,
  groupingOf,
  isAsWritten,
  isDraft,
  PARAGRAPH_KINDS,
  pointOf,
  renamed,
  WORD_KINDS,
  type BasedKind,
} from './families';

const own = [
  { id: 'chorus', basedOn: 'speaker' },
  { id: 'aside', basedOn: 'draft' },
  { id: 'verse2', basedOn: 'verse' },
  { id: 'letter', basedOn: 'text' },
  { id: 'odd', basedOn: 'nothing-known' },
  { id: 'c1', basedOn: 'c2' },
  { id: 'c2', basedOn: 'c1' },
];

// The same cases as the test of `facts` in `crates/document/src/kinds.rs`: the two must agree.
describe('the facts of kinds', () => {
  it('follow the catalogue', () => {
    expect(groupingOf('line')).toBe('lines');
    expect(groupingOf('quote')).toBe('quote');
    expect(groupingOf('item')).toBe('list');
    expect(groupingOf('headword')).toBe('glossary');
    expect(groupingOf('dialogue')).toBe('none');
  });

  it('let a speaker and a direction stand on words as well', () => {
    expect(WORD_KINDS).toEqual([
      'foreign',
      'title',
      'term',
      'mention',
      'caption-number',
      'highlight',
      'speaker',
      'direction',
    ]);
    expect(PARAGRAPH_KINDS).toContain('speaker');
    expect(PARAGRAPH_KINDS).not.toContain('foreign');
  });

  it('read the old ids', () => {
    expect(renamed('verse')).toBe('line');
    expect(groupingOf('verse')).toBe('lines');
    expect(groupingOf('list')).toBe('list');
  });

  it('give a kind of the writer’s own the facts of what it is based on', () => {
    expect(factsOf('chorus', own)).toEqual({ grouping: 'none', words: true });
    expect([isDraft('aside', own), isDraft('chorus', own)]).toEqual([true, false]);
    expect(groupingOf('verse2', own)).toBe('lines');
  });

  it('tell which point of a list one is, by itself or by what it is based on', () => {
    const points = ['item', 'numbered', 'todo', 'list', 'step', 'line'];
    const step = [{ id: 'step', basedOn: 'numbered' }];
    expect(points.map((id) => pointOf(id, step))).toEqual([
      ...['sign', 'number', 'tick', 'sign', 'number'],
      null,
    ]);
  });

  it('give one based on text, on nothing known, or in a circle, the facts of text', () => {
    expect(factsOf('letter', own)).toEqual(factsOf('text'));
    expect(factsOf('odd', own)).toEqual(factsOf('text'));
    expect(factsOf('c1', own)).toEqual(factsOf('text'));
    expect(factsOf('nothing')).toBe(factsOf('text'));
  });

  it('are what the list says of a kind before the catalogue, and go on to what is based on it', () => {
    const list: BasedKind[] = [
      { id: 'text', printed: false },
      { id: 'aside', printed: false },
      { id: 'listing', basedOn: 'code', asWritten: false },
      { id: 'song', basedOn: 'quote', asWritten: true },
      { id: 'refrain', basedOn: 'song' },
      { id: 'draft', printed: true },
      { id: 'quote' },
      { id: 'epigraph', basedOn: 'quote' },
      { id: 'odd', basedOn: 'gone' },
    ];
    // One that says it is not printed, and is based on nothing.
    expect(isDraft('aside', list)).toBe(true);
    // One based on code that says it is not kept as written, and is as code in all else.
    expect([isAsWritten('listing', list), groupingOf('listing', list)]).toEqual([false, 'code']);
    // One based on another of the list that says it is kept as written, and rests on what that one does.
    expect([isAsWritten('refrain', list), baseOf('refrain', list)]).toEqual([true, 'quote']);
    // What is said of a kind that the catalogue has too.
    expect([isDraft('draft', list), baseOf('draft', list)]).toEqual([false, 'draft']);
    // One that says nothing is as the catalogue has it, whatever is said of the ordinary kind.
    for (const id of ['quote', 'epigraph', 'code']) expect(factsOf(id, list)).toBe(factsOf(id));
    // One that is known nowhere, or is based on such a one, is as the ordinary kind.
    for (const id of ['nothing', 'odd']) expect(factsOf(id, list)).toEqual(factsOf('text', list));
    expect(isDraft('nothing', list)).toBe(true);
  });
});
