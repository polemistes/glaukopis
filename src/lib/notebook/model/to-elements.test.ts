import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { FIRST_BOX } from './boxes';
import { Notebook } from './notebook.svelte';
import { intoElements } from './to-elements';

const HASH = 'a'.repeat(64);

/** A notebook of two boxes: in the first a text and an image on the surface, a stack of two in the strip; in the second a text. */
function sample() {
  const nb = new Notebook(null);
  const web = nb.addSource({
    sort: 'web',
    url: 'https://example.org',
    title: 'A page',
    read: '2026-11-01T10:00:00Z',
  });
  const text = nb.addTextSnippet({
    name: 'A text',
    made: '2026-11-01T10:00:00.000Z',
    tags: ['sea', 'harbour'],
    at: { x: 100, y: 40 },
    width: 300,
    sources: [web],
    about: { way: 'selection', device: 'Laptop' },
    first: 'The words as they were.',
  });
  nb.addText(text, 'The words as they are now.');
  const image = nb.addImageSnippet(
    { hash: HASH, extension: 'jpg', name: 'scan.jpg', alt: 'A scan' },
    { name: 'An image', made: '2026-11-02T10:00:00.000Z', at: { x: 10, y: 40 }, seen: false },
  );
  const one = nb.addTextSnippet({ name: 'One', made: '2026-11-03T10:00:00.000Z' });
  const two = nb.addTextSnippet({ name: 'Two', made: '2026-11-04T10:00:00.000Z' });
  const stack = nb.stack([one, two])!;
  const box = nb.addBox('Second');
  const other = nb.addTextSnippet({ name: 'Elsewhere', box, made: '2026-11-05T10:00:00.000Z' });
  const link = nb.addLink(text, stack)!;
  return { nb, web, text, image, one, two, stack, box, other, link };
}

function converted(nb: Notebook) {
  const p = new Project(null);
  intoElements(nb, p, 'Snippets');
  return p;
}

const under = (p: Project, id: string) => p.tree().children.get(id) ?? [];

describe('Snippets made elements', () => {
  it('makes each box an element under the top, each stack one with elements under it, each snippet one with none, by their own ids', () => {
    const { nb, text, image, one, two, stack, box, other } = sample();
    const p = converted(nb);
    expect(p.node(PROJECT)!.title).toBe('Snippets');
    expect(under(p, PROJECT)).toEqual([FIRST_BOX, box]);
    expect(p.node(box)!.title).toBe('Second');
    // On the surface from the left, then the strip.
    expect(under(p, FIRST_BOX)).toEqual([image, text, stack]);
    expect(under(p, stack)).toEqual([one, two]);
    expect(under(p, box)).toEqual([other]);
  });

  it('keeps where what lay loose in a box lies on the one surface of Snippets', () => {
    const { nb, text, image } = sample();
    const p = converted(nb);
    expect(p.node(PROJECT)!.surface).toEqual({
      [text]: { x: 100, y: 40 },
      [image]: { x: 10, y: 40 },
    });
  });

  it('keeps of a snippet its name, its text, when it was collected, its sources and what is known, its tags, its first reading and its card', () => {
    const { nb, text, web } = sample();
    const p = converted(nb);
    const n = p.node(text)!;
    expect(n.title).toBe('A text');
    expect(
      p
        .blocksOf(text)
        .map((b) =>
          b.kind === 'paragraph'
            ? b.content.map((i) => (i.kind === 'text' ? i.text : '')).join('')
            : b.kind,
        ),
    ).toContain('The words as they are now.');
    expect(n.made).toBe('2026-11-01T10:00:00.000Z');
    expect(n.tags).toEqual(['harbour', 'sea']);
    expect(n.first).toBe('The words as they were.');
    expect(n.card).toEqual({ width: 300, height: null });
    expect(p.sourcesOf(text).map((s) => s.id)).toEqual([web]);
    expect(n.about).toMatchObject({ way: 'selection', device: 'Laptop' });
    expect(n.seen).toBe(true);
  });

  it('makes an image snippet an element whose text is its picture, not looked at where it was not', () => {
    const { nb, image } = sample();
    const p = converted(nb);
    expect(p.blocksOf(image)).toMatchObject([
      {
        kind: 'figure',
        file: HASH,
        extension: 'jpg',
        name: 'scan.jpg',
        alt: 'A scan',
        numbered: null,
      },
    ]);
    expect(p.node(image)!.set).toMatchObject([{ kind: 'figure', file: HASH }]);
    expect(p.node(image)!.seen).toBe(false);
  });

  it('keeps the links by their ids, and the settings', () => {
    const { nb, link, text, stack } = sample();
    nb.ySettings.set('prefix', 'Note ');
    const p = converted(nb);
    expect(p.links.map((l) => [l.id, l.from, l.to])).toEqual([[link, text, stack]]);
    expect(p.doc.getMap('settings').get('prefix')).toBe('Note ');
  });

  it('gives the same tree from the same notebook, each time', () => {
    const { nb } = sample();
    const a = converted(nb);
    const b = converted(nb);
    const shape = (p: Project) =>
      p.tree().sequence.map((id) => [id, p.node(id)!.order, p.node(id)!.title]);
    expect(shape(a)).toEqual(shape(b));
  });

  it('makes a stack within a stack an element within an element', () => {
    const nb = new Notebook(null);
    const a = nb.addTextSnippet({ name: 'A' });
    const b = nb.addTextSnippet({ name: 'B' });
    const c = nb.addTextSnippet({ name: 'C' });
    const inner = nb.stack([a, b])!;
    const outer = nb.stack([inner, c])!;
    const p = converted(nb);
    expect(under(p, FIRST_BOX)).toEqual([outer]);
    expect(under(p, outer)).toEqual([c, inner]);
    expect(under(p, inner)).toEqual([a, b]);
  });
});
