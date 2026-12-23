import { describe, expect, it } from 'vitest';
import { makePortable, portable } from '$lib/projects/portable';
import { Project } from './project.svelte';
import { PROJECT } from './types';

function project(name: string) {
  const p = new Project(null);
  p.begin(name);
  return p;
}

const WEB = {
  sort: 'web' as const,
  url: 'https://example.org/tides',
  title: 'Tides',
  read: '2026-11-01T10:00:00Z',
};
const WORDS = { sort: 'words' as const, words: 'A talk on the radio, 3 May' };

describe('what an element remembers', () => {
  it('keeps its sources in the document, each once, and reads them in its order', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'One' })!;
    const b = p.addChild(PROJECT, { title: 'Two' })!;
    p.addSourcesTo(a, [WEB, WORDS]);
    p.addSourcesTo(b, [WORDS]);
    expect(p.sourcesOf(a).map((s) => s.sort)).toEqual(['web', 'words']);
    // The same source is one source, named by both.
    expect(p.node(b)!.sources).toEqual([p.node(a)!.sources[1]]);
    expect(p.sources.size).toBe(2);
    p.setAbout(a, { way: 'camera', device: 'Pixel', camera: { make: 'Google' } });
    expect(p.node(a)!.about).toEqual({
      way: 'camera',
      device: 'Pixel',
      camera: { make: 'Google' },
    });
  });

  it('says nothing of an element written where it stands', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'One' })!;
    expect(p.node(a)!.sources).toEqual([]);
    expect(p.node(a)!.about).toEqual({});
  });

  it('is read again after undo', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'One' })!;
    p.checkpoint();
    p.addSourcesTo(a, [WEB]);
    p.checkpoint();
    expect(p.sourcesOf(a)).toHaveLength(1);
    p.undoManager.undo();
    expect(p.sourcesOf(a)).toHaveLength(0);
  });

  it('carried to another project: its sources go with it, and a source more says where it was copied from', () => {
    const from = project('The source book');
    const a = from.addChild(PROJECT, { title: 'A chapter' })!;
    const a1 = from.addChild(a, { title: 'A section' })!;
    from.addSourcesTo(a, [WEB]);
    from.setAbout(a1, { way: 'pasted', writer: 'Ada' });
    const carried = portable(from, [a], 'p-from');
    const to = project('Another');
    const [made] = makePortable(to, carried, { under: PROJECT }, 'p-to');
    const sources = to.sourcesOf(made);
    expect(sources.map((s) => s.sort)).toEqual(['web', 'element']);
    expect(sources[1]).toMatchObject({
      sort: 'element',
      project: 'p-from',
      projectName: 'The source book',
      element: a,
      name: 'A chapter',
    });
    const [under] = to.tree().children.get(made) ?? [];
    expect(to.sourcesOf(under)).toMatchObject([
      { sort: 'element', element: a1, name: 'A section' },
    ]);
    expect(to.node(under)!.about).toEqual({ way: 'pasted', writer: 'Ada' });
  });

  it('made again in the project it came from, says nothing more of where it came from', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'A chapter' })!;
    p.addSourcesTo(a, [WEB]);
    const [made] = makePortable(p, portable(p, [a], 'p'), { under: PROJECT }, 'p');
    expect(p.sourcesOf(made).map((s) => s.sort)).toEqual(['web']);
  });

  it('copied within a project, the copy keeps its original’s sources', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'A chapter' })!;
    p.addSourcesTo(a, [WEB]);
    const [copy] = p.copy([a], PROJECT);
    expect(p.sourcesOf(copy).map((s) => s.sort)).toEqual(['web']);
  });

  it('joined, keeps the sources of all it was made of; divided, both halves keep them', () => {
    const p = project('A book');
    const a = p.addChild(PROJECT, { title: 'One' })!;
    const b = p.addChild(PROJECT, { title: 'Two' })!;
    p.addSourcesTo(a, [WEB]);
    p.addSourcesTo(b, [WORDS]);
    p.setAbout(b, { way: 'selection' });
    p.joinSources(a, b);
    expect(p.sourcesOf(a).map((s) => s.sort)).toEqual(['web', 'words']);
    expect(p.node(a)!.about).toEqual({ way: 'selection' });
    const c = p.addChild(PROJECT, { title: 'Three' })!;
    p.shareSources(a, c);
    expect(p.sourcesOf(c).map((s) => s.sort)).toEqual(['web', 'words']);
    expect(p.node(c)!.about).toEqual({ way: 'selection' });
  });
});
