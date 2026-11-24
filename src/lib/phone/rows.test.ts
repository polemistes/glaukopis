import { describe, expect, it } from 'vitest';
import { Notebook } from '$lib/notebook/model/notebook.svelte';
import {
  holdingOf,
  keyOf,
  listOf,
  phoneRowOf,
  sourceOf,
  stackName,
  stacksOfBox,
  wordsOf,
} from './rows';

describe('a row of the phone', () => {
  it('says no source where the snippet took in nothing', () => {
    const nb = new Notebook();
    const snippet = nb.addSnippet();
    nb.addText(snippet, 'My own words.');
    expect(sourceOf(nb, nb.snippet(snippet)!)).toBeNull();
  });

  it('says *No source* where what the snippet took in has none', () => {
    const nb = new Notebook();
    const snippet = nb.addSnippet();
    nb.addText(snippet, 'Pasted from somewhere', nb.addPassage(null, 'Pasted from somewhere'));
    expect(sourceOf(nb, nb.snippet(snippet)!)).toBe('No source');
  });

  it('says the source of the first of what the snippet took in', () => {
    const nb = new Notebook();
    const snippet = nb.addSnippet();
    const web = nb.addSource({ sort: 'web', url: 'https://www.owls.org/a', title: '', read: '' });
    const words = nb.addSource({ sort: 'words', words: 'A letter from a friend' });
    nb.addText(snippet, 'First', nb.addPassage(web, 'First'));
    nb.addText(snippet, 'Second', nb.addPassage(words, 'Second'));
    expect(sourceOf(nb, nb.snippet(snippet)!)).toBe('owls.org');
  });

  it('says what the computer’s row says, with the tags', () => {
    const nb = new Notebook();
    const snippet = nb.addSnippet({ name: 'Owls', tags: ['birds', 'athena'] });
    const row = phoneRowOf(nb, nb.snippet(snippet)!);
    expect(row).toMatchObject({ title: 'Owls', empty: false, source: null });
    expect(row.tags).toEqual(['athena', 'birds']);
    expect(row.day).not.toBe('');
  });
});

describe('what a row of the phone says a snippet holds', () => {
  const image = { hash: 'a'.repeat(64), extension: 'png', name: 'plate.png' };

  it('is how a text begins, under its name', () => {
    const nb = new Notebook();
    const id = nb.addTextSnippet({ name: 'Owls' });
    nb.addText(id, 'Grey-eyed Athena and her owl');
    expect(wordsOf(nb, nb.snippet(id)!)).toBe('Grey-eyed Athena and her owl');
    expect(phoneRowOf(nb, nb.snippet(id)!).words).toBe('Grey-eyed Athena and her owl');
  });

  it('is nothing for a snippet with no name, which is shown by how it begins already', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    nb.addText(id, 'Grey-eyed Athena');
    expect(phoneRowOf(nb, nb.snippet(id)!)).toMatchObject({ title: 'Grey-eyed Athena', words: '' });
  });

  it('is the words read in an image, in one line, cut where long, and nothing where it has not been read', () => {
    const nb = new Notebook();
    const id = nb.addImageSnippet(image, { name: 'Plate' });
    expect(wordsOf(nb, nb.snippet(id)!)).toBe('');
    nb.holdFile(image, null);
    nb.setFileText(image.hash, '  Grey-eyed\n\nAthena  ');
    expect(wordsOf(nb, nb.snippet(id)!)).toBe('Grey-eyed Athena');
    nb.setFileText(image.hash, 'word '.repeat(60));
    const long = wordsOf(nb, nb.snippet(id)!);
    expect(long.length).toBeLessThanOrEqual(120);
    expect(long.endsWith('…')).toBe(true);
  });
});

/** A notebook read from nothing, as the phone has one, so that stacks are read as they are made. */
function fresh(): Notebook {
  const nb = new Notebook();
  nb.load(null, []);
  return nb;
}

/** Snippets made one after another, `s0` the oldest, in the box given. */
function made(nb: Notebook, count: number, box?: string): string[] {
  return Array.from({ length: count }, (_, i) =>
    nb.addSnippet({
      name: `s${i}`,
      box,
      made: `2026-11-24T10:00:${String(i).padStart(2, '0')}.000Z`,
    }),
  );
}

/** A stack made at a time given, as stacks made in one thousandth of a second stand by their ids. */
function madeAt(nb: Notebook, stack: string, iso: string): string {
  nb.transact(() => nb.yStacks.get(stack)!.set('made', iso));
  return stack;
}

/** What the list says, as short words: a snippet by its name, a stack by `[name]`. */
function said(nb: Notebook, query = '', within: { box?: string | null; tags?: string[] } = {}) {
  return listOf(nb, query, { box: within.box ?? null, tags: within.tags ?? [] }).map((item) =>
    item.kind === 'stack'
      ? `[${stackName(item.stack)}]`
      : item.within
        ? `${item.snippet.name} in ${stackName(item.within)}`
        : item.snippet.name,
  );
}

describe('the list of snippets and stacks', () => {
  it('shows the loose snippets and the loose stacks together, the newest first', () => {
    const nb = fresh();
    const [, s1, s2] = made(nb, 4);
    const stack = nb.stack([s1, s2])!;
    nb.renameStack(stack, 'Owls');
    // The stack was made now, which is later than every snippet above.
    expect(said(nb)).toEqual(['[Owls]', 's3', 's0']);
  });

  it('puts a stack among the snippets by when it was made', () => {
    const nb = fresh();
    const [a, b] = made(nb, 2);
    const stack = nb.stack([a, b])!;
    nb.addSnippet({ name: 'later', made: '2999-01-01T00:00:00.000Z' });
    nb.addSnippet({ name: 'earlier', made: '2000-01-01T00:00:00.000Z' });
    expect(said(nb)).toEqual(['later', '[Stack]', 'earlier']);
    expect(nb.stacks.get(stack)!.made > '2026').toBe(true);
  });

  it('shows no snippet that lies in a stack, and no stack that lies in one', () => {
    const nb = fresh();
    const [a, b] = made(nb, 3);
    const inner = nb.stack([a])!;
    const outer = nb.stack([inner, b])!;
    nb.renameStack(outer, 'Outer');
    expect(said(nb)).toEqual(['[Outer]', 's2']);
  });

  it('shows the stacks of the box in view, and of every box in All', () => {
    const nb = fresh();
    const birds = nb.addBox('Birds');
    const [a, b] = made(nb, 2);
    const [c, d] = made(nb, 2, birds);
    const loose = nb.stack([a, b])!;
    nb.renameStack(loose, 'Loose');
    madeAt(nb, loose, '2026-11-24T11:00:00.000Z');
    const winged = nb.stack([c, d])!;
    nb.renameStack(winged, 'Winged');
    madeAt(nb, winged, '2026-11-24T12:00:00.000Z');
    expect(said(nb, '', { box: birds })).toEqual(['[Winged]']);
    expect(said(nb)).toEqual(['[Winged]', '[Loose]']);
    expect(said(nb, '', { box: nb.boxes[0].id })).toEqual(['[Loose]']);
  });

  it('is flat where words are asked for, each snippet saying its stack, and shows no stack', () => {
    const nb = fresh();
    const [a, b, c] = made(nb, 3);
    nb.addText(a, 'grey eyes');
    nb.addText(b, 'grey wings');
    nb.addText(c, 'grey sky');
    nb.renameStack(nb.stack([a, b])!, 'Owls');
    expect(said(nb, 'grey')).toEqual(['s2', 's1 in Owls', 's0 in Owls']);
    expect(said(nb, 'wings')).toEqual(['s1 in Owls']);
  });

  it('is flat where a tag is on', () => {
    const nb = fresh();
    const [a, b] = made(nb, 2);
    nb.addTag([a], 'athena');
    nb.renameStack(nb.stack([a, b])!, 'Owls');
    expect(said(nb, '', { tags: ['athena'] })).toEqual(['s0 in Owls']);
  });

  it('says a stack with no name is a stack, and keys each row by its own id', () => {
    const nb = fresh();
    const [a, b] = made(nb, 2);
    const stack = nb.stack([a, b])!;
    expect(stackName(nb.stacks.get(stack)!)).toBe('Stack');
    const items = listOf(nb, '', { box: null, tags: [] });
    expect(items.map(keyOf)).toEqual([stack]);
  });
});

describe('what a stack holds', () => {
  it('is its snippets in their order, then its stacks', () => {
    const nb = fresh();
    const [a, b, c, d] = made(nb, 4);
    const inner = nb.stack([c, d])!;
    const outer = nb.stack([a, b])!;
    nb.putInStack([inner], outer);
    nb.putInStack([a], outer);
    const held = holdingOf(nb, nb.stacks.get(outer)!);
    expect(held.map((item) => (item.kind === 'stack' ? item.stack.id : item.snippet.name))).toEqual(
      ['s1', 's0', inner],
    );
  });
});

describe('the stacks of a box, to be chosen among', () => {
  it('stand the loose ones first, the newest first, and each with the stacks in it set in', () => {
    const nb = fresh();
    const [a, b, c, d, e] = made(nb, 5);
    const older = madeAt(nb, nb.stack([a, b])!, '2026-11-24T11:00:00.000Z');
    nb.renameStack(older, 'Older');
    const inner = nb.stack([c, d])!;
    nb.renameStack(inner, 'Inner');
    nb.putInStack([inner], older);
    const newer = madeAt(nb, nb.stack([e])!, '2026-11-24T12:00:00.000Z');
    nb.renameStack(newer, 'Newer');
    expect(
      stacksOfBox(nb, nb.boxes[0].id).map((p) => `${'-'.repeat(p.depth)}${stackName(p.stack)}`),
    ).toEqual(['Newer', 'Older', '-Inner']);
  });

  it('are those of the box only', () => {
    const nb = fresh();
    const birds = nb.addBox('Birds');
    const [a] = made(nb, 1);
    const [b] = made(nb, 1, birds);
    nb.stack([a]);
    nb.stack([b]);
    expect(stacksOfBox(nb, birds)).toHaveLength(1);
    expect(stacksOfBox(nb, nb.boxes[0].id)).toHaveLength(1);
  });
});

describe('the list of the phone, narrowed to a kind', () => {
  it('is flat, text alone or image alone, each snippet saying the stack it lies in, and no stack among them', () => {
    const nb = fresh();
    const image = { hash: 'a'.repeat(64), extension: 'png', name: 'plate.png' };
    const text = nb.addTextSnippet({ name: 'Owls', made: '2026-11-20T10:00:00.000Z' });
    const plate = nb.addImageSnippet(image, { name: 'Plate', made: '2026-11-21T10:00:00.000Z' });
    const stack = nb.stack([text])!;
    const none = { box: null, tags: [] };
    expect(listOf(nb, '', none).map(keyOf)).toEqual([stack, plate]);
    const texts = listOf(nb, '', { ...none, kind: 'text' });
    expect(texts.map(keyOf)).toEqual([text]);
    expect(texts[0]).toMatchObject({ kind: 'snippet', within: { id: stack } });
    expect(listOf(nb, '', { ...none, kind: 'image' }).map(keyOf)).toEqual([plate]);
    // Kept to the words asked for as well.
    expect(listOf(nb, 'owls', { ...none, kind: 'image' })).toEqual([]);
  });
});
