import { describe, expect, it } from 'vitest';
import { Project } from './project.svelte';
import { blocksText } from './text';
import { PROJECT } from './types';
import { nameFor } from './names';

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

  it('makes an element of words after another, each line a paragraph', () => {
    const { p, one } = project();
    const id = p.addWords('a\nb', { after: one }, {});
    expect(under(p, PROJECT)).toEqual([one, id]);
    expect(blocksText(p.blocksOf(id))).toContain('a');
    expect(p.blocksOf(id)).toHaveLength(2);
  });

  it('lays what was made in one change under another, in the order given', () => {
    const { p, one } = project();
    const group = p.addThing({ under: PROJECT }, { name: 'Group' });
    const a = p.addPicture(scan, { after: one }, {});
    const b = p.addPicture(scan, { under: PROJECT }, {});
    p.layUnder(group, [b, a]);
    expect(under(p, group)).toEqual([b, a]);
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

describe('elements joined', () => {
  it('keeps the first, with the others’ texts after its own, each after its name, in one step of undo', () => {
    const { p } = project();
    const one = p.addWords('First', { under: PROJECT }, { name: 'One' });
    const two = p.addWords('Second', { after: one }, { name: 'Two', sources: ['s2'], tags: ['b'] });
    const three = p.addWords('Third', { after: two }, { made: '2026-11-29T10:00:00Z' });
    expect(p.joinElements([one, two])).toBe(one);
    expect(under(p, PROJECT).slice(1)).toEqual([one, three]);
    expect(blocksText(p.blocksOf(one)).split('\n').filter(Boolean)).toEqual([
      'First',
      'Two',
      'Second',
    ]);
    expect(p.node(one)).toMatchObject({ title: 'One', sources: ['s2'], tags: ['b'] });
    p.undo();
    expect(under(p, PROJECT).slice(1)).toEqual([one, two, three]);
  });

  it('takes a name where the first has none, and leaves out a name of the time', () => {
    const { p, one } = project();
    p.setTitle(one, '');
    const made = '2026-11-29T10:00:00Z';
    const timed = p.addWords('Collected', { after: one }, { made });
    p.setTitle(timed, isoName(made));
    const named = p.addWords('Named', { after: timed }, { name: 'A name' });
    p.joinElements([one, timed, named]);
    expect(p.node(one)!.title).toBe('A name');
    expect(blocksText(p.blocksOf(one))).not.toContain(isoName(made));
    expect(blocksText(p.blocksOf(one))).not.toContain('A name');
  });

  it('joins nothing with elements under it, nor fewer than two', () => {
    const { p, one } = project();
    const child = p.addWords('x', { under: one }, {});
    const other = p.addWords('y', { under: PROJECT }, {});
    expect(p.joinElements([one, other])).toBeNull();
    expect(p.joinElements([child])).toBeNull();
  });

  it('joins no clone, which has no text: neither what is put in one nor what one shows is lost', () => {
    const { p, one } = project();
    const original = p.addWords('Original.', { after: one }, {});
    const clone = p.addChild(PROJECT, { title: 'Clone' })!;
    expect(p.setInclude(clone, original)).toBe(true);
    const words = p.addWords('Words of B.', { under: PROJECT }, { name: 'B' });
    for (const order of [
      [clone, words],
      [words, clone],
    ]) {
      expect(p.joinElements(order)).toBeNull();
    }
    expect(p.node(clone)?.include).toBe(original);
    expect(blocksText(p.blocksOf(words))).toBe('Words of B.');
  });
});

/** The name Snippets gives at a time, with what names begin with. */
function isoName(made: string) {
  return `Note ${nameFor(made)}`;
}
