import { describe, expect, it } from 'vitest';
import { Project } from './project.svelte';
import { blocksText } from './text';
import { PROJECT } from './types';

/** A project with one element under the top. */
function project() {
  const p = new Project(null);
  p.begin('A project');
  const one = p.addChild(PROJECT, { title: 'One' })!;
  p.undoManager.clear();
  return { p, one };
}

const under = (p: Project, id: string) => p.tree().children.get(id) ?? [];
const scan = { hash: 'h1', extension: 'png', name: 'scan.png' };

describe('what a project knows of its files', () => {
  it('holds a file with its source, and keeps when it was taken', () => {
    const { p } = project();
    p.holdFile({ hash: 'h1', name: 'a.png', extension: 'png' }, null);
    const taken = p.fileOf('h1')!.taken;
    expect(taken).toBeTruthy();
    p.holdFile({ hash: 'h1', name: 'a.png', extension: 'png' }, 'src');
    expect(p.fileOf('h1')).toMatchObject({ name: 'a.png', source: 'src', taken });
  });

  it('keeps what was read in a picture it did not hold yet, and does not undo it', () => {
    const { p } = project();
    p.setFileText('h1', 'words', { name: 'scan.png', extension: 'png' });
    expect(p.fileOf('h1')?.text).toBe('words');
    p.undo();
    expect(p.fileOf('h1')?.text).toBe('words');
    // Without a name, what is not held is not entered.
    p.setFileText('h2', 'more');
    expect(p.fileOf('h2')).toBeUndefined();
  });
});

describe('the elements tools make', () => {
  it('makes a picture after an element, and reads it as one', () => {
    const { p, one } = project();
    const id = p.addPicture(scan, { after: one }, { name: 'Scan', sources: ['s'] });
    expect(under(p, PROJECT)).toEqual([one, id]);
    expect(p.pictureOf(id)).toEqual(scan);
    expect(p.node(id)).toMatchObject({ title: 'Scan', sources: ['s'] });
    expect(p.pictureOf(one)).toBeNull();
  });

  it('puts what is made after a card on a surface beside it', () => {
    const { p, one } = project();
    p.placeOnSurface(PROJECT, { [one]: { x: 100, y: 40 } });
    const id = p.addWords('a\nb', { after: one }, {});
    expect(p.node(PROJECT)!.surface[id]).toEqual({ x: 100 + 280 + 24, y: 40 });
    expect(blocksText(p.blocksOf(id))).toContain('a');
    expect(p.blocksOf(id)).toHaveLength(2);
  });

  it('lays what was made in one change under another, off the surface it lay on', () => {
    const { p, one } = project();
    p.placeOnSurface(PROJECT, { [one]: { x: 0, y: 0 } });
    const group = p.addThing({ under: PROJECT }, { name: 'Group' });
    const a = p.addPicture(scan, { after: one }, {});
    const b = p.addPicture(scan, { under: PROJECT }, {});
    p.layUnder(group, [b, a]);
    expect(under(p, group)).toEqual([b, a]);
    expect(p.node(PROJECT)!.surface[a]).toBeUndefined();
  });

  it('sets the picture of an element to one made from it, carrying the words read', () => {
    const { p, one } = project();
    const id = p.addPicture(scan, { after: one }, {});
    p.holdFile({ ...scan, text: 'read' }, 'src');
    p.setPicture(id, { hash: 'h2', extension: 'png', name: 'scan 2.png' });
    expect(p.pictureOf(id)?.hash).toBe('h2');
    expect(p.fileOf('h2')).toMatchObject({ madeFrom: 'h1', source: 'src', text: 'read' });
    p.setPicture(id, { hash: 'h3', extension: 'png', name: 'edited.png' }, { words: false });
    expect(p.fileOf('h3')?.text).toBeUndefined();
    // Not a picture: nothing.
    p.setPicture(one, { hash: 'h4', extension: 'png', name: 'x.png' });
    expect(p.fileOf('h4')).toBeUndefined();
  });
});
