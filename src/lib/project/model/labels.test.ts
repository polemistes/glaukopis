import { describe, expect, it } from 'vitest';
import {
  citationText,
  citationWordsOf,
  PLAIN_WORDS,
  pointerText,
  workText,
  type CitedWork,
} from './labels';
import type { CiteItem } from '$lib/api/text';

const works: Record<string, CitedWork> = {
  nagy: { authors: 'Nagy', year: '1979', title: 'The Best of the Achaeans', key: 'nagy1979' },
  eds: { authors: 'West (ed.)', year: '', title: 'Iambi et Elegi', key: 'west' },
  anon: {
    authors: '',
    year: '1900',
    title: 'A song of the wrath of the son of Peleus: and more',
    key: 'anon',
  },
};
const lookup = (id: string) => works[id] ?? null;
const words = citationWordsOf({
  missing: 'missing',
  empty: 'no work',
  noDate: 'o. J.',
  locators: { chapter: 'Kap.', page: 'S.' },
});
const cite = (id: string, more: Partial<CiteItem> = {}): CiteItem => ({ id, ...more });

describe('a citation in a text', () => {
  it('names each work in short, with what the locator counts in the words given', () => {
    expect(
      citationText([cite('nagy', { locator: '4', label: 'chapter' })], 'normal', lookup, words),
    ).toBe('(Nagy 1979, Kap. 4)');
    // A page is not said: the number alone stands for it.
    expect(citationText([cite('nagy', { locator: '45' })], 'normal', lookup, words)).toBe(
      '(Nagy 1979, 45)',
    );
    expect(citationText([cite('eds'), cite('anon')], 'normal', lookup, words)).toBe(
      '(West o. J.; A song of the wrath… 1900)',
    );
  });

  it('names the author outside where it stands in the text', () => {
    expect(
      citationText([cite('nagy', { locator: '4' }), cite('eds')], 'intext', lookup, words),
    ).toBe('Nagy (1979, 4; West o. J.)');
  });

  it('says so of a work not known and of a citation of none', () => {
    expect(citationText([cite('gone')], 'normal', lookup, words)).toBe('(missing)');
    expect(citationText([cite('gone')], 'intext', lookup, words)).toBe('missing (missing)');
    expect(citationText([], 'normal', lookup, words)).toBe('no work');
  });

  it('keeps a word that begins with a sign close, and others a space off', () => {
    expect(citationText([cite('nagy', { suffix: ', passim' })], 'normal', lookup, words)).toBe(
      '(Nagy 1979, passim)',
    );
    expect(
      citationText([cite('nagy', { prefix: 'see ', suffix: 'n. 3' })], 'normal', lookup, words),
    ).toBe('(see Nagy 1979 n. 3)');
  });

  it('gives a work in short for what is written about it', () => {
    expect(workText(works.nagy, words)).toBe('Nagy 1979');
    expect(workText(works.eds, PLAIN_WORDS.citation)).toBe('West n.d.');
  });
});

describe('words that point', () => {
  const figure = {
    kind: 'figure' as const,
    number: '3',
    called: 'Abbildung\u00a03',
    words: 'Shield',
  };
  const PAGE = { page: 'siden til {}', pageOfWords: 'siden til «{}»' };
  it('say what the document calls a thing, or the number alone', () => {
    expect(pointerText(figure, 'full', PAGE)).toBe('Abbildung\u00a03');
    expect(pointerText(figure, 'number', PAGE)).toBe('3');
    const table = { kind: 'table' as const, number: null, called: 'Tabelle', words: '' };
    expect(pointerText(table, 'full', PAGE)).toBe('Tabelle');
    // The number alone of one that has none is nothing, once that is told.
    expect(pointerText(table, 'number', PAGE)).toBe('Tabelle');
    const unnumbered = { ...table, unnumbered: true as const };
    const forms = ['full', 'number', 'page'] as const;
    expect(forms.map((form) => pointerText(unnumbered, form, PAGE))).toEqual([
      ...['Tabelle', '', 'siden til Tabelle'],
    ]);
    const chapter = { kind: 'part' as const, number: '1', called: 'Kapitel 1', words: 'In Homer' };
    expect(pointerText(chapter, 'full', PAGE)).toBe('Kapitel 1');
    expect(pointerText(chapter, 'name', PAGE)).toBe('In Homer');
    expect(pointerText({ ...chapter, number: null, called: '' }, 'full', PAGE)).toBe('In Homer');
  });

  it('say nothing of an equation without a number', () => {
    const q = { kind: 'equation' as const, number: '2', called: '(2)', words: 'E = mc^2' };
    expect(pointerText(q, 'full', PAGE)).toBe('(2)');
    expect(pointerText({ ...q, number: null }, 'full', PAGE)).toBe('');
  });

  it('say the page of words in a text, whatever they are asked for', () => {
    const wrath = {
      kind: 'words' as const,
      number: null,
      called: '',
      words: 'the wrath  of Achilles',
    };
    expect(pointerText(wrath, 'page', PAGE)).toBe('siden til «the wrath of Achilles»');
    expect(pointerText(wrath, 'full', PAGE)).toBe('siden til «the wrath of Achilles»');
  });

  it('say whose page it is, where it is the number of a page that is to stand there', () => {
    const page = (pointed: Parameters<typeof pointerText>[0]) => pointerText(pointed, 'page', PAGE);
    expect(page(figure)).toBe('siden til Abbildung\u00a03');
    expect(page({ kind: 'equation', number: '2', called: '(2)', words: 'E = mc^2' })).toBe(
      'siden til (2)',
    );
    expect(page({ kind: 'part', number: '1.1', called: '1.1', words: 'In Homer' })).toBe(
      'siden til In Homer',
    );
    // What has no number is told by what is said of it, in short.
    const said = 'The shield of Achilles, as Flaxman drew it for the king';
    expect(page({ ...figure, number: null, words: said })).toBe(
      'siden til The shield of Achilles, as Flaxman drew…',
    );
    expect(page({ ...figure, number: null, called: 'Abbildung', words: '' })).toBe(
      'siden til Abbildung',
    );
    expect(page(undefined)).toBe('');
  });
});
