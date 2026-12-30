import { describe, expect, it } from 'vitest';
import { contrast } from '$lib/theme/own';
import { KINDS } from '$lib/document/typed';
import { OF_ANY_TEXT, type BasedKind } from '$lib/project/model/families';
import {
  digitOfKind,
  kindKeysOf,
  kindName,
  kindsCss,
  kindsShownCss,
  points,
  quotesCss,
  readable,
  showKindsOfAnyText,
} from './kinds';

it('calls a kind by its name, and one of the writer`s own that was deleted what it is set as', () => {
  const own = [{ id: 'k1', name: 'Premise' }];
  expect(['k1', 'k2', 'quote', 'item', 'caption-number'].map((id) => kindName(id, own))).toEqual([
    ...['Premise', 'Text', 'Text'],
    ...['List', 'Caption number'],
  ]);
  // What the types call theirs has a word of the program, each of them.
  for (const { id } of KINDS) expect(kindName(id, KINDS), id).not.toMatch(/^$|editor-/);
});

it('calls a kind what the list of its document calls it, by a word of the program where the name is a sign for one', () => {
  const kinds = [
    { id: 'line', name: '@editor-speaker' },
    { id: 'quote', name: 'Citation' },
    { id: 'hymn', name: '@editor-verse' },
    { id: 'code', name: '@no-such-word' },
    { id: 'text', name: '' },
  ];
  expect(kinds.map(({ id }) => kindName(id, kinds))).toEqual([
    'Speaker',
    'Citation',
    'Verse',
    '',
    'Text',
  ]);
});

describe('the cues on screen of a kind of the writer`s own', () => {
  const kind = (id: string, more: Partial<BasedKind>): BasedKind => ({ id, ...more });
  /** The style sheet of some kinds of the writer`s own in a document that has every kind of the types besides. */
  const cssOf = (kinds: BasedKind[]) => kindsCss(kinds, [...KINDS, ...kinds]);

  it('reads lengths as they are written', () => {
    expect(points('12pt')).toBe(12);
    expect(points('1in')).toBe(72);
    expect(points('2.54cm')).toBeCloseTo(72);
    expect(points('25.4mm')).toBeCloseTo(72);
    expect(points('1,5 cm')).toBeCloseTo(42.52, 1);
    expect(points(6)).toBe(6);
    expect(points('wide')).toBeNull();
    expect(points(undefined)).toBeNull();
  });

  it('a kind based on an epigraph is indented as that is', () => {
    const css = cssOf([kind('k1', { basedOn: 'epigraph' })]);
    expect(css).toContain('.prose p[data-kind="k1"] {');
    // The indent is also its inset, by which the name and the numbers stand at the edge of the text.
    expect(css).toContain('--inset: 9.6em; margin-left: 9.6em;');
    // From the quotation an epigraph is based on, and from the epigraph itself.
    expect(css).toContain('margin-top: 0.51em;');
    expect(css).toContain('margin-bottom: 1.52em;');
    expect(css).not.toContain('text-align');
  });

  it('a kind takes the cues of what it is based on, through another of the writer`s own', () => {
    const css = cssOf([kind('k1', { basedOn: 'epigraph' }), kind('k2', { basedOn: 'k1' })]);
    const k2 = css.split('\n').find((line) => line.includes('"k2"'))!;
    expect(k2).toContain('margin-left: 9.6em;');
    expect(k2).toContain('margin-bottom: 1.52em;');
    // Whether it is italic is the design's, and the text decides nothing of it.
    expect(k2).not.toContain('font-style');
  });

  it('a kind that prints something without words draws that, a draft note is dimmed, a kind based on verse stands as a line, and a circle ends', () => {
    const css = cssOf([
      kind('b1', { basedOn: 'break', sign: '~' }),
      kind('d1', { basedOn: 'draft' }),
      kind('v1', { basedOn: 'line' }),
      kind('c1', { basedOn: 'c2' }),
      kind('c2', { basedOn: 'c1' }),
      kind('bad id', { basedOn: 'quote' }),
    ]);
    expect(css).toMatch(/\.prose p\[data-kind="b1"\]:is\(:empty, .*\)::before \{ content: "~";/);
    expect(css).toContain('.prose p[data-kind="b1"] { text-align: center;');
    expect(css).toContain(
      '.prose p[data-kind="d1"] { color: var(--ink-3); border-left: 2px dashed',
    );
    // A line is not set in on screen.
    expect(css).not.toContain('.prose p[data-kind="v1"] { --inset');
    expect(css).not.toContain('"c1"');
    expect(css).not.toContain('bad id');
  });
});

describe('how the kinds of a document are set on its pages, shown in its text', () => {
  const ground = { paper: '#ffffff', ink: '#1f2528' };
  const own = [
    ...KINDS,
    { id: 'k1', family: 'paragraph' as const },
    { id: 'w1', family: 'words' as const },
  ];

  it('says only what the design tells, under the text of that document', () => {
    const css = kindsShownCss(
      {
        quote: { italic: true },
        speaker: { caps: 'small' },
        k1: { bold: true, colour: '#aa0000' },
        w1: { italic: false },
        gone: { italic: true },
      },
      own,
      '[data-document="d"]',
      ground,
    );
    // A kind of paragraph may stand on words within a line too.
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="quote"], [data-document="d"] .prose .kind[data-kind="quote"] { font-style: italic; }',
    );
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="speaker"], [data-document="d"] .prose .kind[data-kind="speaker"] { font-variant-caps: small-caps;',
    );
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="k1"], [data-document="d"] .prose .kind[data-kind="k1"] { font-weight: 600; color: #aa0000; }',
    );
    // One that the document does not have is set as ordinary text.
    expect(css).not.toContain('gone');
    expect(css).toContain(
      '[data-document="d"] .prose .kind[data-kind="w1"] { font-style: normal; }',
    );
  });

  it('draws what stands about the words of a kind, and nothing where a paragraph has none', () => {
    const css = kindsShownCss(
      {
        mention: { signBefore: '@quotation-mark', signAfter: '(@quotation-mark"' },
        parenthetical: { signBefore: '(', signAfter: ')' },
        item: { signBefore: '[' },
      },
      own,
      '#d',
      ground,
    );
    const rule = (start: string) => css.split('\n').find((line) => line.startsWith(start)) ?? '';
    const words = '#d .prose .kind[data-kind="mention"]';
    expect(rule(`${words}::before`)).toBe(`${words}::before { content: var(--quote-before); }`);
    expect(rule(`${words}::after`)).toBe(
      `${words}::after { content: "(" var(--quote-after) "\\""; }`,
    );
    const paragraph = '#d .prose p[data-kind="parenthetical"]';
    expect(rule(`${paragraph}:not(:is(:empty, `)).toMatch(/\)::before \{ content: "\("; \}$/);
    // The mark of the end of a paragraph has a look of its own there, of which this has nothing.
    expect(rule(`${paragraph}:not([data-blank])`)).toMatch(
      /::after \{ all: unset; content: "\)"; \}$/,
    );
    // The bullet of a point stands before it.
    expect(rule('#d .prose p[data-kind="item"]')).toMatch(/list-style: inside "\["; \}$/);
  });

  it('has a paragraph of a kind that the document lacks look as the ordinary one', () => {
    const own = [
      { id: 'hymn', ordinary: true },
      { id: 'quote' },
      { id: 'title', family: 'words' as const },
    ];
    const css = kindsShownCss({ hymn: { italic: true } }, own, '#d', ground);
    expect(css).toMatch(/^#d \.prose p:not\(.*\[data-kind="quote"\].*\), #d \.prose \.kind/);
    expect(css).not.toContain('p[data-kind="hymn"]');
  });

  it('makes a colour readable on a dark ground, and leaves it as it is where it can be read', () => {
    expect(readable('#aa0000', '#ffffff', '#1f2528')).toBe('#aa0000');
    const dark = readable('#202020', '#171b1d', '#e7e9e6');
    expect(dark).not.toBe('#202020');
    expect(contrast(dark, '#171b1d')).toBeGreaterThanOrEqual(3);
  });
});

describe('the cues on screen of the kinds that the types bring, and of what every text can have', () => {
  const css = kindsCss([...KINDS, ...OF_ANY_TEXT.map((id) => ({ id }))]);
  /** The rules of a selector in a style sheet, one a line, as they are made. */
  const rulesOf = (sheet: string, selector: string) =>
    sheet.split('\n').filter((line) => line.startsWith(selector));

  it('are those a kind of the writer`s own based on one of them has, given nothing of its own', () => {
    for (const { id, family, sign } of KINDS) {
      const own = kindsCss(
        [{ id: 'k', family, basedOn: id, sign }],
        [...KINDS, { id: 'k', basedOn: id }],
      );
      for (const place of ['.prose .kind', '.prose p']) {
        const theirs = rulesOf(own, `${place}[data-kind="k"]`).map((rule) =>
          rule.replaceAll('[data-kind="k"]', `[data-kind="${id}"]`),
        );
        expect(theirs, `${id} (${place})`).toEqual(rulesOf(css, `${place}[data-kind="${id}"]`));
      }
    }
  });

  it('set in only a quotation, its attribution, code, an epigraph and the lists, not verse nor the parts of a play', () => {
    expect(css).toContain(
      '.prose p[data-kind="quote"] { --inset: 1.4em; margin-left: 1.4em; font-size: 0.96em; color: var(--ink-2); }',
    );
    expect(css).toContain('.prose p[data-kind="item"] { --inset: 1.6em; margin-left: 1.6em; }');
    expect(css).toContain('.prose p[data-kind="numbered"] { --inset: 1.6em; margin-left: 1.6em; }');
    expect(css).toContain('.prose p[data-kind="epigraph"] { --inset: 9.6em;');
    expect(css).toMatch(
      /\.prose p\[data-kind="attribution"\] \{[^}]*--inset: 3\.05em; margin-left: 3\.05em;/,
    );
    expect(css).toMatch(
      /\.prose p\[data-kind="code"\] \{[^}]*--inset: 1\.4em; margin-left: 1\.4em;/,
    );
    for (const id of [
      'line',
      'speaker',
      'direction',
      'character',
      'dialogue',
      'parenthetical',
      'gloss',
    ])
      expect(rulesOf(css, `.prose p[data-kind="${id}"]`).join('\n'), id).not.toMatch(
        /--inset|margin-left|margin-right/,
      );
    // Whether foreign words are italic is the design's, shown by `kindsShownCss`.
    expect(css).not.toContain('data-kind="foreign"');
    expect(css).toMatch(/\.prose p\[data-kind="break"\]:is\(.*\)::before \{ content: "\* \* \*";/);
  });

  it('come with the quotation marks of each language, from the list that the pages have them from', () => {
    const css = quotesCss();
    /** The marks that a text in a language has, by the last rule that holds for it, as the style sheet reads them. */
    const marks = (language: string) => {
      const holds = css.split('\n').filter((rule) => {
        const tags = [...rule.matchAll(/:lang\(([^)]+)\)/g)].map(([, tag]) => tag);
        return !tags.length || tags.some((tag) => `${language}-`.startsWith(`${tag}-`));
      });
      return [...holds.at(-1)!.matchAll(/: ("[^"]*")/g)].map(([, mark]) => mark).join(' ');
    };
    expect(marks('da')).toBe('"»" "«"');
    expect(marks('sv-SE')).toBe('"”" "”"');
    expect(marks('it')).toBe('"«" "»"');
    expect(marks('fr')).toBe('"«\u00a0" "\u00a0»"');
    expect([marks('pt-PT'), marks('pt-BR')]).toEqual(['"«" "»"', '"“" "”"']);
    expect([marks('zh'), marks('zh-Hant-TW')]).toEqual(['"“" "”"', '"「" "」"']);
    expect(marks('en')).toBe('"“" "”"');
  });

  it('are set once in the head of the page', () => {
    showKindsOfAnyText();
    showKindsOfAnyText();
    const sheets = document.head.querySelectorAll('style#kinds-of-any-text');
    expect(sheets.length).toBe(1);
    expect(sheets[0].textContent).toContain('.prose p[data-kind="caption"]');
    expect(sheets[0].textContent).not.toContain('"quote"');
    sheets[0].remove();
  });
});

describe('the keys of the kinds', () => {
  it('are what the document says, of the kinds there are, with text for 0 whatever it says', () => {
    expect(kindKeysOf(null)).toEqual({ '0': 'text' });
    const said = { '1': 'quote', '2': 'item', '3': 'mine', '4': 'gone', '0': 'code' };
    const keys = kindKeysOf(said, [{ id: 'quote' }, { id: 'mine' }]);
    expect(keys).toEqual({ '0': 'text', '1': 'quote', '2': 'item', '3': 'mine' });
    expect(digitOfKind(keys, 'text')).toBe('0');
    expect(digitOfKind(keys, 'quote')).toBe('1');
    expect(digitOfKind(keys, 'code')).toBeUndefined();
  });
});
