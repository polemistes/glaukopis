import { describe, expect, it } from 'vitest';
import { Notebook } from '$lib/notebook/model/notebook.svelte';
import type { SnippetRecord, Source, Way } from '$lib/notebook/model/types';
import { aboutLines, sortName, wayName } from './known';

/** A snippet as the notebook reads it, with what is given of what it says of itself. */
function snippetWith(
  about: SnippetRecord['about'],
  made = '2026-11-15T14:03:22.000Z',
): SnippetRecord {
  const notebook = new Notebook();
  const id = notebook.addTextSnippet({ about, made });
  return notebook.snippet(id)!;
}

describe('what is known of a snippet, in lines', () => {
  it('says when it was collected, and nothing else where nothing else is known', () => {
    const lines = aboutLines(snippetWith({}));
    expect(lines.map((l) => l.key)).toEqual(['made']);
    expect(lines[0].name).toBe('Collected');
    expect(lines[0].value).toMatch(/2026/);
  });

  it('says what the document holds of it, in the order of the plan, each a name and a value', () => {
    const lines = aboutLines(
      snippetWith({
        way: 'camera',
        program: 'OneNote',
        device: 'Pixel 8',
        writer: 'Ada Lovelace',
        caption: 'The plate',
      }),
    );
    expect(lines.map((l) => [l.key, l.name, l.key === 'made' ? '' : l.value])).toEqual([
      ['made', 'Collected', ''],
      ['way', 'How', 'Photographed'],
      ['program', 'Program', 'OneNote'],
      ['device', 'Device', 'Pixel 8'],
      ['writer', 'Writer', 'Ada Lovelace'],
      ['caption', 'Caption', 'The plate'],
    ]);
  });

  it('says no time where the time cannot be read', () => {
    const snippet = { ...snippetWith({ way: 'written' }), made: 'not a time' };
    expect(aboutLines(snippet).map((l) => l.key)).toEqual(['way']);
  });
});

describe('the words of what is known', () => {
  const ways: Way[] = [
    'written',
    'pasted',
    'file',
    'selection',
    'area',
    'image',
    'page',
    'window',
    'shared',
    'camera',
    'read',
    'import',
  ];

  it('has a way for every way a snippet can have come, none left as its name', () => {
    for (const way of ways) {
      const said = wayName(way);
      expect(said, way).not.toBe('');
      expect(said, way).not.toMatch(/^phone-/);
    }
    expect(new Set(ways.map(wayName)).size).toBe(ways.length);
  });

  it('has a name for every sort of source, and Source for none', () => {
    const sources: Source[] = [
      { id: 'w', sort: 'web', url: 'https://a.example', title: '', read: '' },
      { id: 'r', sort: 'reference', reference: 'ref' },
      { id: 'f', sort: 'file', name: 'a.png' },
      { id: 'o', sort: 'words', words: 'a broadcast' },
    ];
    expect(sources.map(sortName)).toEqual(['Web page', 'Reference', 'File', 'Words']);
    expect(sortName(null)).toBe('Source');
  });
});
