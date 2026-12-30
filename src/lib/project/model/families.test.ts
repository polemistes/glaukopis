import { describe, expect, it } from 'vitest';
import {
  captionSide,
  hasSign,
  isAsWritten,
  isDraft,
  isOfWords,
  isThere,
  kindHere,
  ordinaryIn,
  pointOf,
  wayOf,
  type BasedKind,
} from './families';

const own: BasedKind[] = [
  { id: 'text' },
  { id: 'quote' },
  { id: 'epigraph', basedOn: 'quote' },
  { id: 'code', asWritten: true },
  { id: 'listing', basedOn: 'code', asWritten: false },
  { id: 'more', basedOn: 'code' },
  { id: 'draft', printed: false },
  { id: 'aside', basedOn: 'draft' },
  { id: 'said', basedOn: 'aside', printed: true },
  { id: 'break', sign: '* * *' },
  { id: 'step', basedOn: 'numbered' },
  { id: 'legend', basedOn: 'table-caption' },
  { id: 'title', family: 'words' },
  { id: 'odd', basedOn: 'gone' },
  { id: 'c1', basedOn: 'c2' },
  { id: 'c2', basedOn: 'c1' },
];

// The same cases as the tests of `crates/document/src/kinds.rs`: the two must agree.
describe('what is asked of a kind', () => {
  it('is there where the document says it, or where every text can have it, and is else as the ordinary one', () => {
    for (const id of ['quote', 'text', 'item', 'todo', 'caption', 'caption-number'])
      expect([isThere(id, own), kindHere(id, own)], id).toEqual([true, id]);
    // The ids that some kinds had once are those of no kind any more.
    for (const id of ['speaker', 'verse', 'list', 'gone'])
      expect([isThere(id, own), kindHere(id, own)], id).toEqual([false, 'text']);
    expect([isThere('quote'), isThere('text'), isThere('numbered')]).toEqual([false, true, true]);
  });

  it('goes from a kind through what each is based on, and ends where one comes back to itself', () => {
    expect(wayOf('said', own)).toEqual(['said', 'aside', 'draft']);
    expect(wayOf('c1', own)).toEqual(['c1', 'c2']);
    expect([wayOf('odd', own), wayOf('gone', own)]).toEqual([['odd', 'text'], ['text']]);
  });

  it('is what the nearest on that way says, and else that it is printed, and not kept as written', () => {
    const drafts = ['draft', 'aside', 'said', 'quote', 'odd', 'gone'];
    expect(drafts.map((id) => isDraft(id, own))).toEqual([true, true, false, false, false, false]);
    expect(['code', 'more', 'listing', 'quote'].map((id) => isAsWritten(id, own))).toEqual([
      ...[true, true],
      ...[false, false],
    ]);
    // Nothing is known of a kind where no document says it.
    expect([isDraft('draft'), isAsWritten('code')]).toEqual([false, false]);
  });

  it('is what the ordinary kind says for one that the document has not, and not for one that is based on nothing', () => {
    const list: BasedKind[] = [
      { id: 'text', printed: false },
      { id: 'quote' },
      { id: 'odd', basedOn: 'gone' },
    ];
    expect(['gone', 'odd', 'quote'].map((id) => isDraft(id, list))).toEqual([true, true, false]);
  });

  it('is as the ordinary kind that the list says, where it is said, and `text` is there only where the list has it', () => {
    const list: BasedKind[] = [{ id: 'speech', ordinary: true }, { id: 'quote' }];
    expect([ordinaryIn(list), ordinaryIn(own), ordinaryIn([])]).toEqual(['speech', 'text', 'text']);
    expect(['gone', 'text', 'quote', 'item'].map((id) => kindHere(id, list))).toEqual([
      ...['speech', 'speech'],
      ...['quote', 'item'],
    ]);
    expect(kindHere('text', [...list, { id: 'text' }])).toBe('text');
  });

  it('is a point of a list or a caption by itself, or by what it is based on', () => {
    const points = ['item', 'numbered', 'todo', 'step', 'quote', 'gone'];
    expect(points.map((id) => pointOf(id, own))).toEqual([
      ...['sign', 'number', 'tick', 'number'],
      ...[null, null],
    ]);
    const captions = ['caption', 'table-caption', 'legend', 'text'];
    expect(captions.map((id) => captionSide(id, own))).toEqual(['after', 'before', 'before', null]);
  });

  it('is of words where the document says so, and has a sign where its look has one', () => {
    expect(['title', 'caption-number', 'quote', 'gone'].map((id) => isOfWords(id, own))).toEqual([
      ...[true, true],
      ...[false, false],
    ]);
    expect(['break', 'quote', 'gone'].map((id) => hasSign(id, own))).toEqual([true, false, false]);
  });
});
