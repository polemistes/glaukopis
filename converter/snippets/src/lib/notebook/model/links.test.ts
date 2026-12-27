import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Notebook } from './notebook.svelte';

describe('links between snippets', () => {
  it('a link to a snippet deleted in another copy is not shown', () => {
    const a = new Notebook();
    const b = new Notebook();
    const x = a.addSnippet();
    const y = a.addSnippet();
    b.load(Y.encodeStateAsUpdate(a.doc), []);
    a.addLink(x, y);
    b.ySnippets.delete(y);
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc, Y.encodeStateVector(b.doc)), 'remote');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc, Y.encodeStateVector(a.doc)), 'remote');
    expect(a.links).toEqual([]);
    expect(b.links).toEqual([]);
  });
});
