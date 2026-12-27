import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { note, p, project, t } from '$lib/found/testing';
import { readBody } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { NO_OPTIONS } from './matching';
import { remembered, TextSearch, type Surface } from './text.svelte';

let searches: TextSearch[] = [];

/** A search by regular expression in a text that is shown nowhere, with what replaces. */
function searching(blocks: Block[], words: string, by: string) {
  const { pr, elements } = project(blocks);
  const search = new TextSearch({
    project: pr,
    elements: () => elements,
    labels: () => ({ citation: () => '', crossref: () => '' }),
    reveal: async () => null,
    where: () => null,
    holder: () => null,
    scroller: () => null,
  } as unknown as Surface);
  searches.push(search);
  Object.assign(remembered.options, NO_OPTIONS, { regex: true });
  search.replacing = true;
  search.query = words;
  search.replacement = by;
  const lines = () =>
    readBody(pr.fragment(elements[0], 'body')!).map((b) =>
      b.kind === 'paragraph'
        ? b.content.map((i) => (i.kind === 'text' ? i.text : '*')).join('')
        : '',
    );
  /** Keeps the search to the text from the beginning of one passage to the end of another. */
  const keepTo = (from: number, to: number) => {
    const read = search.texts.of(elements[0])!;
    search.selected = {
      element: elements[0],
      part: 'body',
      from: { passage: from, offset: 0 },
      to: { passage: to, offset: read.body[to].text.length },
    };
    search.keepToSelection(true);
  };
  return { search, lines, keepTo };
}

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  for (const s of searches) void s.close(false);
  searches = [];
  vi.useRealTimers();
});

describe('replacing only in the text that was selected', () => {
  const five = () => ['a', 'b', 'c', 'd', 'e'].map((x) => p(t(x)));

  it('stays with that text where paragraphs are joined', () => {
    const { search, lines, keepTo } = searching(five(), '\\p', ' ');
    keepTo(0, 2);
    expect(search.replaceAll()).toBe(2);
    expect(lines()).toEqual(['a b c', 'd', 'e']);
    expect(search.matches).toEqual([]);
    expect(search.replaceAll()).toBe(0);
    expect(lines()).toEqual(['a b c', 'd', 'e']);
  });

  it('stays with that text where they are joined one at a time, with a note among them', () => {
    const { search, lines, keepTo } = searching(
      [p(t('a'), note(t('x'))), p(t('b')), ...five().slice(2)],
      '\\p',
      ' ',
    );
    keepTo(0, 3);
    for (let i = 0; i < 4; i++) search.replace();
    expect(lines()).toEqual(['a* b c', 'd', 'e']);
  });

  it('stays with that text where a paragraph is split, one at a time', () => {
    const { search, lines, keepTo } = searching([p(t('a; b; c; d')), p(t('e; f'))], '; ', ';\\p');
    keepTo(0, 0);
    for (let i = 0; i < 5; i++) search.replace();
    expect(lines()).toEqual(['a;', 'b;', 'c;', 'd', 'e; f']);
  });
});

describe('replacing one at a time', () => {
  it('goes on past the word that a paragraph break was put before', () => {
    const { search, lines } = searching([p(t('a Item b Item c'))], 'Item', '\\p$&');
    search.now(true);
    search.replace();
    expect(lines()).toEqual(['a ', 'Item b Item c']);
    search.replace();
    expect(lines()).toEqual(['a ', 'Item b ', 'Item c']);
  });
});
