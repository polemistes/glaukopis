import { expect, it } from 'vitest';
import * as Y from 'yjs';
import { ySyncPluginKey } from 'y-prosemirror';
import { Project } from './project.svelte';
import { PROJECT } from './types';

function begun() {
  const p = new Project(null);
  p.begin('Book');
  p.addChild(PROJECT, { title: 'Before' });
  p.checkpoint();
  const names = () => (p.tree().children.get(PROJECT) ?? []).map((id) => p.node(id)!.title);
  const make = () => {
    p.checkpoint();
    const id = p.addChild(PROJECT)!;
    p.naming.begin(id);
    return id;
  };
  /** Letters written at the end of a name, as an editor writes them, a while after what was done last. */
  const write = (id: string, letters: string) => {
    p.undoManager.lastChange -= 5000;
    p.doc.transact(() => {
      const line = p.fragment(id, 'title')!.get(0) as Y.XmlElement;
      const text = line.length ? line.get(line.length - 1) : null;
      if (text instanceof Y.XmlText) text.insert(text.length, letters);
      else line.insert(0, [new Y.XmlText(letters)]);
    }, ySyncPluginKey);
  };
  return { p, names, make, write };
}

it('an element and the name it is given are one step of undo, however long the writer waits', () => {
  const { p, names, make, write } = begun();
  const id = make();
  write(id, 'The sea');
  write(id, ' and the land');
  p.checkpoint();
  expect(names()).toEqual(['Before', 'The sea and the land']);
  p.undo();
  expect(names()).toEqual(['Before']);
  p.redo();
  expect(names()).toEqual(['Before', 'The sea and the land']);
  // What is written in its name later is a step of its own.
  write(id, ' again');
  p.undo();
  expect(names()).toEqual(['Before', 'The sea and the land']);
  p.undo();
  p.undo();
  expect(names()).toEqual([]);
});

it('while the name is written what came after a pause can be taken back alone, and never leaves one without a name', () => {
  const { p, names, make, write } = begun();
  const id = make();
  write(id, 'The sea');
  write(id, ' and the land');
  p.undo();
  expect(names()).toEqual(['Before', 'The sea']);
  write(id, ' and I');
  p.checkpoint();
  expect(names()).toEqual(['Before', 'The sea and I']);
  p.undo();
  expect(names()).toEqual(['Before']);
});

it('one that is left without a name was never made: nothing of it is undone, nor done again', () => {
  const { p, names, make } = begun();
  p.setCollapsed(PROJECT, true);
  const id = make();
  expect(p.naming.leave(id)).toBe(true);
  expect([names(), p.node(PROJECT)!.collapsed, p.canRedo]).toEqual([['Before'], true, false]);
  p.undo();
  p.undo();
  expect(names()).toEqual([]);
  expect(p.naming.leave(id)).toBe(false);
});
