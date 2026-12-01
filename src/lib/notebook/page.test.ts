import { describe, expect, it } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { FIRST_BOX } from './model/boxes';
import { treeKeptNowhere, type SnippetTree } from './tree/snippets.svelte';
import {
  aboutLines,
  boxInView,
  chipsOf,
  dropBefore,
  givesAnything,
  inListOrder,
  neighbourOf,
  SnippetSelection,
  offeredTags,
  readingOrder,
  renamedTag,
  rowOf,
  saveSource,
  selectionAfter,
  selectionHow,
  takenFrom,
  tagsInView,
  toggledTag,
} from './page.svelte';

const HASH = 'a'.repeat(64);
const SHOWN = 'b'.repeat(64);

const none = { shiftKey: false, ctrlKey: false, metaKey: false };
const shift = { ...none, shiftKey: true };
const ctrl = { ...none, ctrlKey: true };

describe('a row of the list of snippets', () => {
  it('says a snippet by its name, else by how it begins, else as empty, with the day and what it holds', () => {
    const nb = treeKeptNowhere();
    const named = nb.addSnippet({ name: 'Owls', made: '2026-11-15T10:00:00Z' });
    const words = nb.addSnippet({ made: '2026-11-14T10:00:00Z' });
    nb.addText(words, 'Athena is grey-eyed.');
    const empty = nb.addSnippet();
    const pictured = nb.addSnippet();
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    nb.addFigure(pictured, { hash: HASH, name: 'owl.png', extension: 'png' });

    expect(rowOf(nb.snippet(named)!)).toMatchObject({ title: 'Owls', empty: false });
    expect(rowOf(nb.snippet(named)!).day).toMatch(/2026/);
    expect(rowOf(nb.snippet(words)!).title).toBe('Athena is grey-eyed.');
    expect(rowOf(nb.snippet(empty)!)).toMatchObject({ title: '', empty: true });
    expect(rowOf(nb.snippet(pictured)!)).toMatchObject({
      // Nothing but a picture: said by its name.
      title: 'owl.png',
      empty: false,
      pictures: true,
      files: false,
      passages: false,
      picture: { hash: HASH, extension: 'png' },
    });
  });
});

describe('what is selected once one is pressed', () => {
  const order = ['a', 'b', 'c', 'd', 'e', 'f'];

  it('is the one pressed alone, whatever was selected', () => {
    expect(selectionAfter(['a', 'c'], order, 'e', 'c', 'one')).toEqual(['e']);
    expect(selectionAfter([], order, 'e', null, 'one')).toEqual(['e']);
  });

  it('adds the one pressed, or takes it away where it is selected, and keeps the order they were selected in', () => {
    expect(selectionAfter(['d', 'a'], order, 'c', 'a', 'toggle')).toEqual(['d', 'a', 'c']);
    expect(selectionAfter(['d', 'a', 'c'], order, 'a', 'c', 'toggle')).toEqual(['d', 'c']);
    expect(selectionAfter(['b'], order, 'b', 'b', 'toggle')).toEqual([]);
  });

  it('is every one from the one pressed last to this, in the order they stand, ending with this', () => {
    expect(selectionAfter(['b'], order, 'e', 'b', 'range')).toEqual(['b', 'c', 'd', 'e']);
    expect(selectionAfter(['e'], order, 'b', 'e', 'range')).toEqual(['e', 'd', 'c', 'b']);
    expect(selectionAfter(['c'], order, 'c', 'c', 'range')).toEqual(['c']);
  });

  it('takes a range in place of what was selected, whether it was one or many', () => {
    expect(selectionAfter(['a', 'f'], order, 'd', 'c', 'range')).toEqual(['c', 'd']);
  });

  it('takes among stacks and snippets alike, in the order given, and by the order of a list that is only part of it', () => {
    const mixed = ['stack1', 'x', 'stack2', 'y'];
    expect(selectionAfter(['stack1'], mixed, 'stack2', 'stack1', 'range')).toEqual([
      'stack1',
      'x',
      'stack2',
    ]);
    // A snippet that stands in no list that is shown is not in a range.
    expect(selectionAfter(['b'], ['a', 'c', 'd'], 'd', 'b', 'range')).toEqual(['d']);
  });

  it('is the one pressed alone where a range cannot be taken: nothing pressed last, or not in the order', () => {
    expect(selectionAfter([], order, 'd', null, 'range')).toEqual(['d']);
    expect(selectionAfter(['z'], order, 'd', 'z', 'range')).toEqual(['d']);
    expect(selectionAfter(['a'], order, 'zz', 'a', 'range')).toEqual(['zz']);
  });

  it('is told by the keys held: Shift a range, Ctrl or Cmd one added or taken away, none one alone', () => {
    expect(selectionHow(none)).toBe('one');
    expect(selectionHow(shift)).toBe('range');
    expect(selectionHow(ctrl)).toBe('toggle');
    expect(selectionHow({ ...none, metaKey: true })).toBe('toggle');
    expect(selectionHow({ ...shift, ctrlKey: true })).toBe('range');
  });

  it('is what the selection of a page does, among stacks too, and a range goes on from where it began', () => {
    const mixed = ['s1', 'a', 'b', 's2', 'c'];
    const s = new SnippetSelection();
    s.press('a', none, mixed);
    s.press('s2', shift, mixed);
    expect(s.ids).toEqual(['a', 'b', 's2']);
    s.press('s1', shift, mixed);
    expect(s.ids).toEqual(['a', 's1']);
    s.press('c', ctrl, mixed);
    expect(s.ids).toEqual(['a', 's1', 'c']);
    s.press('b', shift, mixed);
    expect(s.ids).toEqual(['c', 's2', 'b']);
  });
});

describe('the selection of snippets', () => {
  const order = ['a', 'b', 'c', 'd', 'e'];

  it('chooses one by a press, adds with Ctrl and takes a range with Shift', () => {
    const s = new SnippetSelection();
    s.press('b', none, order);
    expect(s.ids).toEqual(['b']);
    expect(s.single).toBe('b');
    s.press('d', shift, order);
    expect(s.ids).toEqual(['b', 'c', 'd']);
    expect(s.single).toBeNull();
    s.press('c', ctrl, order);
    expect(s.ids).toEqual(['b', 'd']);
    s.press('a', ctrl, order);
    expect(s.ids).toEqual(['b', 'd', 'a']);
    s.press('e', none, order);
    expect(s.ids).toEqual(['e']);
  });

  it('moves by the arrows, Home and End, and takes a range with Shift', () => {
    const s = new SnippetSelection();
    expect(s.key('ArrowDown', false, order)).toBe('a');
    expect(s.key('ArrowDown', false, order)).toBe('b');
    expect(s.key('ArrowDown', true, order)).toBe('c');
    expect(s.ids).toEqual(['b', 'c']);
    expect(s.key('End', false, order)).toBe('e');
    expect(s.ids).toEqual(['e']);
    expect(s.key('Home', false, order)).toBe('a');
    expect(s.key('ArrowUp', false, order)).toBe('a');
    expect(s.key('x', false, order)).toBeNull();
    expect(new SnippetSelection().key('ArrowDown', false, [])).toBeNull();
  });

  it('keeps only what is there', () => {
    const s = new SnippetSelection();
    s.set(['a', 'b', 'c']);
    s.keep((id) => id !== 'c');
    expect(s.ids).toEqual(['a', 'b']);
    expect(s.anchor).toBe('b');
  });

  it('chooses the snippet after those deleted, else the one before', () => {
    expect(neighbourOf(order, ['b', 'c'])).toBe('d');
    expect(neighbourOf(order, ['d', 'e'])).toBe('c');
    expect(neighbourOf(order, order)).toBeNull();
    expect(neighbourOf(order, ['x'])).toBeNull();
  });
});

describe('what is in view', () => {
  const boxes = [
    { id: FIRST_BOX, name: '', order: '' },
    { id: 'b1', name: 'Homer', order: 'a0' },
  ];

  it('is the box kept while it is there, the first once it is gone, and none for all snippets', () => {
    expect(boxInView('b1', boxes)).toBe('b1');
    expect(boxInView('gone', boxes)).toBe(FIRST_BOX);
    expect(boxInView(null, boxes)).toBeNull();
  });

  it('has the tags that are on while some snippet has them', () => {
    const tags = [
      { tag: 'owls', count: 2 },
      { tag: 'Athena', count: 1 },
    ];
    expect(tagsInView(['owls', 'gone', 'Athena'], tags)).toEqual(['owls', 'Athena']);
  });

  it('turns a tag on and off by a press, and follows a tag renamed, once', () => {
    expect(toggledTag(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggledTag(['a', 'b'], 'a')).toEqual(['b']);
    expect(renamedTag(['a', 'b'], 'a', 'c')).toEqual(['c', 'b']);
    expect(renamedTag(['a', 'b'], 'a', 'b')).toEqual(['b']);
    expect(renamedTag(['b'], 'a', 'c')).toEqual(['b']);
  });

  it('puts a box dropped on a row before it, or after it from its lower half, and never before the first', () => {
    const order = [FIRST_BOX, 'b1', 'b2', 'b3'];
    expect(dropBefore(order, 'b2', false)).toBe('b2');
    expect(dropBefore(order, 'b2', true)).toBe('b3');
    expect(dropBefore(order, 'b3', true)).toBeNull();
    expect(dropBefore(order, FIRST_BOX, false)).toBe('b1');
    expect(dropBefore(order, FIRST_BOX, true)).toBe('b1');
    expect(dropBefore(order, 'gone', true)).toBeNull();
  });
});

describe('the order of joining', () => {
  it('reads cards top to bottom, then left to right, a line holding the cards near its first, then the strip', () => {
    const snippets = [
      { id: 'strip1', at: null },
      { id: 'right', at: { x: 400, y: 110 } },
      { id: 'below', at: { x: 0, y: 400 } },
      { id: 'left', at: { x: 10, y: 130 } },
      { id: 'top', at: { x: 900, y: 0 } },
      { id: 'strip2', at: null },
    ];
    expect(readingOrder(snippets)).toEqual(['top', 'left', 'right', 'below', 'strip1', 'strip2']);
  });

  it('in a list is the order of the list, top first', () => {
    expect(inListOrder(['a', 'b', 'c', 'd'], ['d', 'b'])).toEqual(['b', 'd']);
  });
});

describe('the tags offered as a tag is typed', () => {
  const tags = ['Athena', 'athletes', 'Homer', 'owls', 'Pallas Athena'].map((tag) => ({
    tag,
    count: 1,
  }));

  it('are those that begin with what is typed, then those that hold it, not those the snippet has', () => {
    expect(offeredTags(tags, 'ath', [])).toEqual(['Athena', 'athletes', 'Pallas Athena']);
    expect(offeredTags(tags, 'ATH', ['Athena'])).toEqual(['athletes', 'Pallas Athena']);
    expect(offeredTags(tags, '#ow', [])).toEqual(['owls']);
  });

  it('are none where nothing is typed, and no more than so many', () => {
    expect(offeredTags(tags, '  ', [])).toEqual([]);
    expect(offeredTags(tags, 'a', [], 2)).toEqual(['Athena', 'athletes']);
  });
});

describe('what is known of a snippet', () => {
  it('says when it was collected and the way it came, then what else is known, and nothing that is not', () => {
    const nb = treeKeptNowhere();
    const id = nb.addImageSnippet(
      { hash: HASH, extension: 'png', name: 'owl.png' },
      {
        made: '2026-11-24T10:00:00Z',
        about: { way: 'camera', device: 'Pixel', writer: 'Ann Smith', caption: 'An owl' },
      },
    );
    const lines = aboutLines(nb.snippet(id)!);
    expect(lines.map((l) => l.name)).toEqual([
      'Collected',
      'Came',
      'Device',
      'Collected by',
      'Caption',
    ]);
    expect(lines[1].value).toBe('Camera of a phone');
    expect(lines[2].value).toBe('Pixel');
    expect(aboutLines(nb.snippet(nb.addTextSnippet({ made: 'not a time' }))!)).toEqual([]);
  });

  it('says of a part of the screen the windows that showed in it, under the way it came, the one in front first', () => {
    const nb = treeKeptNowhere();
    const id = nb.addImageSnippet(
      { hash: HASH, extension: 'png', name: 'screen.png' },
      {
        made: '2026-12-01T10:00:00Z',
        about: {
          way: 'screen',
          windows: [
            { program: 'okular', title: 'Iliad.pdf – Okular' },
            { program: 'XTerm' },
            { title: 'Notes' },
          ],
          device: 'myrrine',
        },
      },
    );
    const lines = aboutLines(nb.snippet(id)!).slice(1);
    expect(lines.map((l) => [l.name, l.value])).toEqual([
      ['Came', 'Cut from the screen'],
      ['Window', 'Iliad.pdf – Okular (okular)'],
      ['Window', 'XTerm'],
      ['Window', 'Notes'],
      ['Device', 'myrrine'],
    ]);
  });
});
