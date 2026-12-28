import { describe, expect, it } from 'vitest';
import { Notebook } from './notebook.svelte';

const HASH = 'a'.repeat(64);

describe('looked at, or not', () => {
  it('counts a snippet as looked at where nothing is said, as every snippet made before was', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    expect(nb.snippet(id)!.seen).toBe(true);
    expect(nb.ySnippets.get(id)!.has('seen')).toBe(false);
  });
});

describe('words read from images', () => {
  it('are kept with the file, and are not in the text of the snippet; that nothing was read is not the same as not being read', () => {
    const nb = new Notebook();
    const id = nb.addSnippet();
    const file = { hash: HASH, name: 'sign.png', extension: 'png' };
    nb.addFigure(id, file);
    expect(nb.files.get(HASH)!.text).toBeUndefined();
    nb.holdFile({ ...file, text: 'Agora' }, null);
    expect(nb.files.get(HASH)!.text).toBe('Agora');
    expect(nb.fragment(id)!.toString()).not.toContain('Agora');
    expect(nb.snippet(id)!.begins).toBe('');
    nb.yFiles.set(HASH, { ...nb.yFiles.get(HASH)!, text: '' });
    expect(nb.files.get(HASH)!.text).toBe('');
  });
});
