import { describe, expect, it } from 'vitest';
import { HEADINGS, TABLES, type Numbering } from '$lib/api/numberings';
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
  isTicked,
  kindTicked,
  kindTicks,
  numbersChanged,
  positionChanged,
  positionsFor,
  startedDraft,
} from './settings';
import { giveKinds, KINDS } from '$lib/document/typed';
import { kindsAt } from '$lib/project/model/document-kinds';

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
    const above: Numbering = { ...lines, position: 'above', again: 'start', every: 1 };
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
    // The same kinds are counted, whatever it numbers.
    const kinds = { line: false };
    expect(numbersChanged({ ...lines, kinds }, 'passages')).toEqual({ numbers: 'passages' });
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
      ...['At each start', 'At each “Lines”', 'At each “Page”'],
    ]);
    expect(againOf(againKey(verse.again))).toEqual({ at: 'p' });
    expect(againOf(againKey(undefined))).toBeUndefined();
    // Of a numbering of the stretches themselves each start is one of them; and one that is gone is shown until another is chosen.
    const gone: Numbering = { id: 'g', numbers: 'passages', again: { at: 'no' } };
    expect(againChoices(gone, [], new Map()).map(({ value }) => value)).toEqual([
      ...['never', 'page', 'element', 'at:no'],
    ]);
  });
});

describe('the kinds of paragraph of a numbering', () => {
  const own = [...KINDS, { id: 'song', basedOn: 'line' }, { id: 'refrain', basedOn: 'song' }];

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
    // Of a kind that is not printed, and so never counted, nothing is said, also where one of the writer's own is based on it.
    const aside = [...own, { id: 'aside', basedOn: 'draft' }];
    expect(kindTicked(lines, 'aside', true, aside)).toEqual({ kinds: undefined });
  });

  it('have nothing said of them in one that is started in the text, but of what is in a table where that is', () => {
    const started = { numbers: 'lines', chosen: true, again: 'start' };
    expect(startedDraft(false)).toEqual(started);
    expect(startedDraft(true)).toEqual({ ...started, kinds: { [TABLES]: true } });
  });

  it('are offered with those that the document uses first, and no draft note', () => {
    const p = new Project(null);
    p.begin('The sea');
    giveKinds(p);
    p.addChild(PROJECT, { title: 'One', body: 'Its text.' });
    const kind = p.createPassageKind({ name: 'Song', family: 'paragraph', basedOn: 'line' })!;
    const own = kindsAt(p, PROJECT);
    const ids = kindTicks(p, lines, own).map(({ id }) => id);
    expect(ids[0]).toBe('text');
    expect(ids).toEqual(expect.arrayContaining(['line', 'code', kind]));
    expect(ids).not.toContain('draft');
    expect(ids.slice(-2)).toEqual([HEADINGS, TABLES]);
    const ofPassages = kindTicks(p, { ...lines, numbers: 'passages' }, own);
    expect(ofPassages.map(({ id }) => id)).not.toContain(HEADINGS);
  });
});
