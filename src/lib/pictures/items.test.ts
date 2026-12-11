import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { groupOf, heldPicturesIn, isGroup, picturesIn, thingsIn } from './elements';
import { pdfsOf, pictureItems } from './items';

const scan = (n: number) => ({
  hash: String(n).padStart(64, 'f'),
  extension: 'jpg',
  name: `p${n}.jpg`,
});

/** A project: a chapter of two scans and a drawing, and a section of words. */
function project() {
  const p = new Project(null);
  p.begin('A book');
  const chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
  const one = p.addPicture(scan(1), { under: chapter }, { name: 'One' });
  const two = p.addPicture(scan(2), { under: chapter }, { name: 'Two' });
  const drawing = p.addPicture(
    { hash: 'd'.repeat(64), extension: 'svg', name: 'plan.svg' },
    { under: chapter },
    {},
  );
  const words = p.addWords('Some words', { under: PROJECT }, { name: 'Words' });
  return { p, chapter, one, two, drawing, words };
}

const labels = (p: Project, ids: string[]) =>
  pictureItems(p, ids).flatMap((i) => ('label' in i && i.label ? [i.label] : []));

describe('the elements as the tools see them', () => {
  it('reads what is under elements in the order of the tree, and which are pictures', () => {
    const { p, chapter, one, two, drawing, words } = project();
    expect(thingsIn(p, [chapter]).map((t) => t.id)).toEqual([chapter, one, two, drawing]);
    expect(picturesIn(p, [PROJECT]).map((t) => t.id)).toEqual([one, two, drawing]);
    expect(heldPicturesIn(p, [chapter]).map((h) => h.name)).toEqual(['p1.jpg', 'p2.jpg']);
    expect(picturesIn(p, [words])).toEqual([]);
  });

  it('takes an element with elements under it for a group, and not the top', () => {
    const { p, chapter, one, words } = project();
    expect(isGroup(p, chapter)).toBe(true);
    expect(isGroup(p, PROJECT)).toBe(false);
    expect(isGroup(p, words)).toBe(false);
    expect(groupOf(p, one)).toBe(chapter);
    expect(groupOf(p, chapter)).toBeNull();
  });
});

describe('the tools of pictures in the menu of an element', () => {
  it('offers Edit and Without its details on one picture of pixels, not on a drawing', () => {
    const { p, one, drawing } = project();
    expect(labels(p, [one])).toEqual(
      expect.arrayContaining(['Edit', 'Without its details', 'Read the text', 'Make text of it']),
    );
    expect(labels(p, [drawing])).not.toContain('Edit');
    expect(labels(p, [drawing])).not.toContain('Split the pages…');
  });

  it('offers a PDF and the splitting of the pages on a group of pictures', () => {
    const { p, chapter } = project();
    expect(labels(p, [chapter])).toEqual(
      expect.arrayContaining(['Make a PDF', 'Split the pages…', 'Make text of it']),
    );
  });

  it('offers the splitting of the pages on one group alone: not on a picture, pictures chosen, or two groups', () => {
    const { p, chapter, one, two } = project();
    expect(labels(p, [one])).not.toContain('Split the pages…');
    expect(labels(p, [one, two])).not.toContain('Split the pages…');
    const other = p.addChild(PROJECT, { title: 'Other' })!;
    p.addPicture(scan(3), { under: other }, {});
    expect(labels(p, [chapter, other])).not.toContain('Split the pages…');
  });

  it('offers it on no folder of Snippets', async () => {
    const { treeKeptNowhere } = await import('$lib/notebook/tree/snippets.svelte');
    const nb = treeKeptNowhere();
    const a = nb.addImageSnippet({ hash: scan(1).hash, extension: 'jpg', name: 'p1.jpg' });
    const box = nb.snippet(a)!.box;
    expect(labels(nb.project, [box])).not.toContain('Split the pages…');
    const stack = nb.stack([
      a,
      nb.addImageSnippet({ hash: scan(2).hash, extension: 'jpg', name: 'p2.jpg' }),
    ])!;
    expect(labels(nb.project, [stack])).toContain('Split the pages…');
  });

  it('offers nothing on an element of words alone', () => {
    const { p, words } = project();
    expect(pictureItems(p, [words])).toEqual([]);
  });

  it('offers Pages to the Inbox… on an element whose text holds a PDF', () => {
    const { p, words } = project();
    p.transact(() => {
      const el = new Y.XmlElement('file');
      el.setAttribute('hash', 'e'.repeat(64));
      el.setAttribute('name', 'Book.pdf');
      el.setAttribute('extension', 'pdf');
      const body = p.fragment(words, 'body')!;
      body.insert(body.length, [el]);
    });
    expect(pdfsOf(p, words)).toEqual(['e'.repeat(64)]);
    expect(labels(p, [words])).toContain('Pages to the Inbox…');
  });
});

describe('the top of a tree', () => {
  it('is offered none of the tools, which would read every element', () => {
    const { p } = project();
    expect(pictureItems(p, [PROJECT])).toEqual([]);
  });
});
