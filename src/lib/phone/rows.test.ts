import { describe, expect, it } from 'vitest';
import { Notebook } from '$lib/notebook/model/notebook.svelte';
import { phoneRowOf, sourceOf } from './rows';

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
