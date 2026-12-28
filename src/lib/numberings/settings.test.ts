import { describe, expect, it } from 'vitest';
import { HEADINGS, TABLES, type Numbering } from '$lib/api/numberings';
import { countsKind } from '$lib/project/model/numberings';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { namesOf } from './names';
import {
  againChoices,
  againKey,
  againOf,
  beginChanged,
  canBeginAt,
  everyChanged,
  firstOf,
  formChanged,
  formChoices,
  heldDraft,
  isTicked,
  kindTicked,
  kindTicks,
  numbersChanged,
  positionChanged,
  positionsFor,
} from './settings';

const lines: Numbering = { id: 'l', numbers: 'lines' };
const places: Numbering = { id: 'p', name: 'Page', numbers: 'places' };

describe('the settings of a numbering', () => {
  it('say no more what holds without it', () => {
    expect(everyChanged(lines, 5)).toEqual({ every: undefined });
    expect(everyChanged(lines, 10)).toEqual({ every: 10 });
    expect(positionChanged(lines, 'left')).toEqual({ position: undefined });
    expect(positionChanged(places, 'left')).toEqual({ position: 'left' });
    expect(beginChanged(lines, ' 1 ')).toEqual({ begin: undefined });
    expect(beginChanged(lines, '1094a5')).toEqual({ begin: '1094a5' });
    expect(beginChanged(lines, 'first')).toBeNull();
  });

  it('go on to what else it numbers, but for what that cannot have', () => {
    const above: Numbering = { ...lines, position: 'above', again: 'passage', every: 1 };
    expect(numbersChanged(above, 'page-lines')).toEqual({
      numbers: 'page-lines',
      position: undefined,
    });
    expect(numbersChanged(above, 'passages')).toEqual({
      numbers: 'passages',
      again: undefined,
      every: undefined,
    });
    expect(positionsFor('page-lines')).not.toContain('text');
    // One that holds where it is turned on counts the same kinds there: text by itself is no passage.
    const chosen: Numbering = { ...lines, chosen: true, kinds: { line: false } };
    const kinds = { line: false, text: true };
    expect(numbersChanged(chosen, 'passages')).toEqual({ numbers: 'passages', kinds });
    expect(numbersChanged({ ...chosen, numbers: 'passages', kinds }, 'lines')).toEqual({
      ...{ numbers: 'lines', kinds: { line: false } },
    });
  });

  it('offer the forms by their first numbers, and begin with the first of the form', () => {
    expect(formChoices(lines).map(({ label }) => label)).toEqual([
      ...['1, 2, 3', 'a, b, c', 'A, B, C', 'i, ii, iii', 'I, II, III'],
    ]);
    expect(firstOf({ ...lines, form: 'i' })).toBe('i');
  });

  it('begin with the same number in another form, but where more than a number was said', () => {
    const changed = (begin: string, from: string, to: string, of = lines) =>
      formChanged({ ...of, begin, form: from }, to);
    expect(changed('c', 'a', '1')).toEqual({ form: undefined, begin: '3' });
    expect(changed('iv', 'i', 'a')).toEqual({ form: 'a', begin: 'd' });
    expect(changed('C', 'A', 'I')).toEqual({ form: 'I', begin: 'III' });
    expect(changed('3', 'a', 'i')).toEqual({ form: 'i', begin: 'iii' });
    // The first of its form is not said.
    expect(changed('1', 'a', 'i')).toEqual({ form: 'i', begin: undefined });
    expect(formChanged(lines, 'a')).toEqual({ form: 'a' });
    for (const more of ['v. 3', '2-3', '1094a'])
      expect(changed(more, '1', 'a')).toEqual({ form: 'a' });
    expect(changed('17c', '1', 'a', places)).toEqual({ form: 'a' });
  });

  it('begin again at another, but not at one that begins again at it', () => {
    const verse: Numbering = { id: 'v', numbers: 'places', again: { at: 'p' } };
    const page: Numbering = { id: 'x', numbers: 'page-lines' };
    const all = [lines, places, verse, page];
    expect(canBeginAt(all, 'p').map(({ id }) => id)).toEqual(['l']);
    expect(canBeginAt(all, 'v').map(({ id }) => id)).toEqual(['l', 'p']);
    const offered = againChoices(verse, [lines, places, page], namesOf(all));
    expect(offered.slice(3).map(({ label }) => label)).toEqual([
      ...['In each passage', 'At each “Lines”', 'At each “Page”'],
    ]);
    expect(againOf(againKey(verse.again))).toEqual({ at: 'p' });
    expect(againOf(againKey(undefined))).toBeUndefined();
    // Passages do not begin again in each passage; and one that is gone is shown until another is chosen.
    const gone: Numbering = { id: 'g', numbers: 'passages', again: { at: 'no' } };
    expect(againChoices(gone, [], new Map()).map(({ value }) => value)).toEqual([
      ...['never', 'page', 'element', 'at:no'],
    ]);
  });
});

describe('the kinds of paragraph of a numbering', () => {
  const own = [
    { id: 'song', basedOn: 'line' },
    { id: 'refrain', basedOn: 'song' },
  ];

  it('are ticked one by one, and as little is said as that takes', () => {
    const off = kindTicked(lines, 'line', false, own);
    // Those that are based on it stay as they were.
    expect(off).toEqual({ kinds: { line: false, song: true } });
    const next: Numbering = { ...lines, ...off };
    expect(['line', 'song', 'refrain'].map((id) => isTicked(next, id, own))).toEqual([
      ...[false, true, true],
    ]);
    expect(kindTicked(next, 'line', true, own)).toEqual({ kinds: undefined });
    expect(kindTicked(lines, TABLES, true, own)).toEqual({ kinds: { [TABLES]: true } });
    // What is said of a kind that is not known here stays.
    const elsewhere: Numbering = { ...lines, kinds: { other: false, [HEADINGS]: true } };
    expect(kindTicked(elsewhere, HEADINGS, false, own)).toEqual({ kinds: { other: false } });
  });

  it('are those of the paragraphs alone in one that is made for these', () => {
    const { kinds, ...rest } = heldDraft(['refrain'], own);
    expect(rest).toEqual({ numbers: 'lines', chosen: true, again: 'passage' });
    const of: Numbering = { ...lines, kinds };
    expect(countsKind(of, 'refrain', own)).toBe(true);
    for (const id of ['line', 'song', 'text', 'quote', 'speaker'])
      expect(countsKind(of, id, own), id).toBe(false);
  });

  it('are offered with those that the document uses first, and no draft note', () => {
    const p = new Project(null);
    p.begin('The sea');
    p.addChild(PROJECT, { title: 'One', body: 'Its text.' });
    const kind = p.createPassageKind({ name: 'Song', family: 'paragraph', basedOn: 'line' })!;
    const ids = kindTicks(p, lines).map(({ id }) => id);
    expect(ids[0]).toBe('text');
    expect(ids).toEqual(expect.arrayContaining(['line', 'code', kind]));
    expect(ids).not.toContain('draft');
    expect(ids.slice(-2)).toEqual([HEADINGS, TABLES]);
    expect(kindTicks(p, { ...lines, numbers: 'passages' }).map(({ id }) => id)).not.toContain(
      HEADINGS,
    );
  });
});
