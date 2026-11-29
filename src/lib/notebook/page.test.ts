import { describe, expect, it } from 'vitest';
import type { ProjectInfo } from '$lib/api/projects';
import { FIRST_BOX } from './model/boxes';
import { Notebook } from './model/notebook.svelte';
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
  wentLines,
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

describe('the sources of a snippet', () => {
  /** A snippet with words pasted from nowhere known. */
  function pasted(nb: Notebook, words = 'Grey-eyed Athena') {
    const snippet = nb.addSnippet();
    const passage = nb.addPassage(null, words);
    nb.addText(snippet, words, passage);
    return { snippet, passage };
  }

  it('says what was taken in with no source once, as wanting', () => {
    const nb = new Notebook(null);
    const { snippet } = pasted(nb);
    expect(chipsOf(nb, nb.snippet(snippet)!)).toEqual([{ id: null, source: null }]);
    const own = nb.addSnippet();
    nb.addText(own, 'My own words.');
    expect(chipsOf(nb, nb.snippet(own)!)).toEqual([]);
  });

  it('gives what had no source the source given, passages and files alike', () => {
    const nb = new Notebook(null);
    const { snippet, passage } = pasted(nb);
    nb.holdFile({ hash: HASH, name: 'owl.png', extension: 'png' }, null);
    nb.holdFile({ hash: SHOWN, name: 'owl.png', extension: 'png', madeFrom: HASH }, null);
    nb.addFigure(snippet, { hash: SHOWN, name: 'owl.png', extension: 'png' });
    const record = () => nb.snippet(snippet)!;
    expect(takenFrom(nb, record(), null)).toEqual({
      passages: [expect.objectContaining({ id: passage })],
      files: [SHOWN],
    });

    expect(givesAnything({ sort: 'web', url: ' ', title: '' })).toBe(false);
    const id = saveSource(nb, record(), null, {
      sort: 'web',
      url: 'https://example.org/owls',
      title: 'Owls of Athens',
    });
    expect(nb.sources.get(id)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/owls',
      title: 'Owls of Athens',
    });
    // The day it was read is the day the words were taken in.
    expect((nb.sources.get(id) as { read: string }).read).toBe(nb.passages.get(passage)!.taken);
    expect(nb.passages.get(passage)!.source).toBe(id);
    expect(nb.files.get(SHOWN)!.source).toBe(id);
    expect(nb.files.get(HASH)!.source).toBe(id);
    expect(chipsOf(nb, record()).map((c) => c.id)).toEqual([id]);

    // One step of undo.
    nb.undoManager.stopCapturing();
    nb.undo();
    expect(nb.passages.get(passage)!.source).toBeNull();
    expect(nb.sources.has(id)).toBe(false);
  });

  it('changes a source that is there for every snippet, and puts a new one in its place for this snippet where its sort is another', () => {
    const nb = new Notebook(null);
    const web = nb.addSource({ sort: 'web', url: 'https://a.org', title: 'A', read: '2026-11-01' });
    const first = pasted(nb, 'One');
    const second = pasted(nb, 'Two');
    nb.setPassageSource(first.passage, web);
    nb.setPassageSource(second.passage, web);

    const same = saveSource(nb, nb.snippet(first.snippet)!, nb.sources.get(web)!, {
      sort: 'web',
      url: 'https://a.org',
      title: 'Another title',
    });
    expect(same).toBe(web);
    expect(nb.sources.get(web)).toMatchObject({ title: 'Another title', read: '2026-11-01' });
    expect(nb.passages.get(second.passage)!.source).toBe(web);

    const words = saveSource(nb, nb.snippet(first.snippet)!, nb.sources.get(web)!, {
      sort: 'words',
      words: 'A broadcast, 3 May',
    });
    expect(words).not.toBe(web);
    expect(nb.passages.get(first.passage)!.source).toBe(words);
    // The other snippet keeps the page, which is still used.
    expect(nb.passages.get(second.passage)!.source).toBe(web);
    expect(nb.sources.has(web)).toBe(true);

    // Given the second snippet too, the page is used by nothing, and goes.
    const again = saveSource(nb, nb.snippet(second.snippet)!, nb.sources.get(web)!, {
      sort: 'words',
      words: 'A broadcast, 3 May',
    });
    expect(again).toBe(words);
    expect(nb.sources.has(web)).toBe(false);
  });

  it('gives a text snippet of the new shape a source of its own, and one in the place of another, which goes where nothing keeps it', () => {
    const nb = new Notebook(null);
    const id = nb.addTextSnippet({ name: 'Heard' });
    const words = saveSource(nb, nb.snippet(id)!, null, { sort: 'words', words: 'A broadcast' });
    expect(nb.snippet(id)!.sources).toEqual([words]);
    const other = nb.addTextSnippet({ name: 'Also heard', sources: [words] });
    const web = saveSource(nb, nb.snippet(id)!, nb.sources.get(words)!, {
      sort: 'web',
      url: 'https://a.org',
      title: 'A',
    });
    expect(nb.snippet(id)!.sources).toEqual([web]);
    // The other snippet keeps the words, which stay.
    expect(nb.sources.has(words)).toBe(true);
    saveSource(nb, nb.snippet(other)!, nb.sources.get(words)!, {
      sort: 'web',
      url: 'https://a.org',
      title: 'A',
    });
    expect(nb.snippet(other)!.sources).toEqual([web]);
    expect(nb.sources.has(words)).toBe(false);
  });

  it('keeps the place of a reference only where one is given', () => {
    const nb = new Notebook(null);
    const { snippet } = pasted(nb);
    const id = saveSource(nb, nb.snippet(snippet)!, null, {
      sort: 'reference',
      reference: 'ref1',
      locator: '45',
      label: 'page',
    });
    expect(nb.sources.get(id)).toMatchObject({ reference: 'ref1', locator: '45', label: 'page' });
    saveSource(nb, nb.snippet(snippet)!, nb.sources.get(id)!, {
      sort: 'reference',
      reference: 'ref1',
      locator: '',
      label: 'page',
    });
    expect(nb.sources.get(id)).not.toHaveProperty('locator');
    expect(nb.sources.get(id)).not.toHaveProperty('label');
  });
});

describe('what became of a snippet', () => {
  const projects = [{ id: 'p1', name: 'The book' }] as ProjectInfo[];

  it('says each project and kind once, by the name the project has now, and whether it is still there', () => {
    const lines = wentLines(
      [
        { what: 'quotation', project: 'p1', name: 'Old name', element: 'e1', when: '1' },
        { what: 'quotation', project: 'p1', name: 'Old name', element: 'e2', when: '2' },
        { what: 'figure', project: 'p1', element: 'e3', when: '3' },
        { what: 'text', project: 'gone', name: 'A deleted project', when: '4' },
      ],
      projects,
    );
    expect(lines).toEqual([
      { what: 'quotation', project: 'p1', name: 'The book', here: true, element: 'e2' },
      { what: 'figure', project: 'p1', name: 'The book', here: true, element: 'e3' },
      { what: 'text', project: 'gone', name: 'A deleted project', here: false },
    ]);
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
});
