import { describe, expect, it } from 'vitest';
import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import type { PassageKindRecord } from '$lib/project/model/types';
import type { Numbering } from '$lib/api/numberings';
import { br, everything, mark, p, place, t, trapBlocks, TRAPS } from './fixtures';
import { normalInlines } from './inline';
import { readProperties, writeProperties } from './properties';
import { readBlocks as readOf, readProject } from './read';
import type { OrgProject } from './types';
import { writeBlocks as writeOf, writeProject } from './write';
import { KINDS } from '$lib/document/typed';
import { growth } from '$lib/util/growth';

/** A text of a document that has every kind that the types bring, and those of the writer's own, where nothing else is said. */
type Options = NonNullable<Parameters<typeof writeOf>[1]>;
const inDocument = (options: Options = {}): Options => ({
  documentKinds: [...KINDS, ...(options.paragraphKinds ?? [])],
  ...options,
});
const writeBlocks = (blocks: Block[], options?: Options) => writeOf(blocks, inDocument(options));
const readBlocks = (text: string, options?: Options) => readOf(text, inDocument(options));

/** Blocks as the Org form holds them: empty paragraphs dropped, as Org has none, and words in their plain form. */
function normal(blocks: readonly Block[]): Block[] {
  const out: Block[] = [];
  for (const b of blocks) {
    if (b.kind === 'paragraph') {
      const content = normalInlines(b.content);
      if (content.length || b.name === 'break') out.push({ ...b, content });
    } else if (b.kind === 'table')
      out.push({
        ...b,
        rows: b.rows.map((r) => r.map((c) => ({ ...c, content: normal(c.content) }))),
      });
    else if (b.kind === 'row') out.push({ ...b, items: normal(b.items) });
    else if (b.kind === 'parallel')
      out.push({ ...b, left: normal(b.left), right: normal(b.right) });
    else out.push(b);
  }
  return out;
}

function normalProject(p: OrgProject): OrgProject {
  return {
    ...p,
    elements: p.elements.map((e) => ({
      ...e,
      name: normalInlines(e.name),
      blocks: normal(e.blocks),
    })),
  };
}

const own: PassageKindRecord[] = [
  { id: 'k1', name: "Ship's name", family: 'words', basedOn: 'title', order: 'a' },
  { id: 'k2', name: 'Letter', family: 'paragraph', basedOn: 'quote', order: 'b' },
  { id: 'k3', name: 'Log', family: 'paragraph', basedOn: 'text', order: 'c' },
];

/** Writes blocks, checks that they read back as they were, and gives the lines. */
function written(blocks: Block[], options: Parameters<typeof writeBlocks>[1] = {}): string {
  const text = writeBlocks(blocks, options);
  expect(readBlocks(text, options)).toEqual(normal(blocks));
  return text;
}

const lines = (...ls: string[]) => `${ls.join('\n')}\n`;

describe('the numberings of a text as Org', () => {
  const numberings: Numbering[] = [
    { id: 'x1', name: 'Verse', numbers: 'places', again: { at: 'x2' }, refers: '%{x2}:%n' },
    { id: 'x2', name: 'Chapter', numbers: 'places' },
    { id: 'x3', numbers: 'lines', every: 5, kinds: { k2: true, quote: false } },
    { id: 'x4', name: 'Lines', numbers: 'lines', text: '[%n]' },
  ];

  it('are called by their names in the text, or by what they number, and by the id of one that is nowhere', () => {
    const on = { numberings: { x3: { from: true }, lines: { from: false } } };
    const off = { numberings: { x3: { after: false } } };
    const text = written(
      [
        p([place('x2', { number: '3' }), place('x1'), t('In the '), place('x1'), t('beginning')]),
        p(
          [
            mark({ numbers: { x3: { number: '312' }, x4: { shown: false } }, indent: 1 }),
            ...[t('Sing, goddess'), br, t('the wrath')],
          ],
          'line',
          on,
        ),
        p([t('of Achilles')], 'line', off),
        p([t('see '), { kind: 'crossref', target: 'a', form: 'numbering', numbering: 'x1' }]),
      ],
      { numberings },
    );
    expect(text).toBe(
      lines(
        '{@chapter 3}{@verse}In the {@verse}beginning',
        '',
        '#+ATTR_GLAUKOPIS: :numberings "-id:lines lines -lines>"',
        '#+BEGIN_line',
        'Sing, goddess {:lines 312 :lines-2 not-shown > 1} \\\\',
        'the wrath',
        '',
        'of Achilles',
        '#+END_line',
        '',
        'see [[id:a][@verse]]',
      ),
    );
  });

  it('are started and stopped at a paragraph, from it on and after it, and with a block at its first and after its last', () => {
    const at = (numberings: ParagraphBlock['numberings']) => ({ numberings });
    const text = written(
      [
        p([t('for')], 'code', at({ x3: { from: true } })),
        p([t('  each')], 'code'),
        p([t('end')], 'code', at({ x3: { after: false } })),
        p([t('Nurse')], 'speaker', at({ x3: { from: true, after: false } })),
        p([t('If only')], 'line', at({ x4: { from: true } })),
        p([t('the Argo')], 'line', at({ x4: { after: true }, 'a>': { from: false } })),
        p([t('had never')], 'line', at({ x4: { from: false }, '-b': { after: false } })),
        p([t('It goes on')], 'text', at({ 'a>': { from: true, after: false } })),
      ],
      { numberings },
    );
    expect(text).toBe(
      lines(
        '#+ATTR_GLAUKOPIS: :numberings "lines -lines>"',
        '#+BEGIN_code',
        ...['for', '  each', 'end'],
        '#+END_code',
        '',
        '#+ATTR_GLAUKOPIS: :numberings "lines -lines>"',
        '#+BEGIN_speaker',
        'Nurse',
        '#+END_speaker',
        '',
        '#+ATTR_GLAUKOPIS: :numberings "-id:-b> lines-2"',
        '#+BEGIN_line',
        'If only',
        '',
        '#+ATTR_GLAUKOPIS: :numberings "-id:a%3e; lines-2>"',
        'the Argo',
        '',
        '#+ATTR_GLAUKOPIS: :numberings -lines-2',
        'had never',
        '#+END_line',
        '',
        '#+ATTR_GLAUKOPIS: :numberings "id:a%3e; -id:a%3e;>"',
        'It goes on',
      ),
    );
    // Among lines that are kept as written, and at an empty one of them.
    const code = [
      ...[p([t('a')], 'code'), p([], 'code', at({ x3: { from: true } }))],
      p([t('b')], 'code'),
    ];
    const org = writeBlocks(code, { numberings });
    expect(org).toBe(
      lines('#+BEGIN_code', ...['a', '#+ATTR_GLAUKOPIS: :numberings lines', '', 'b'], '#+END_code'),
    );
    expect(readBlocks(org, { numberings })).toEqual(code);
  });

  it('are started and stopped beside an empty paragraph where that is said of it, which is not written', () => {
    const at = (from: boolean, after?: boolean) => ({
      numberings: { x3: { from, ...(after === undefined ? {} : { after }) } },
    });
    const table: Block = {
      ...{ kind: 'table', id: '', width: 0 },
      rows: [[{ content: [p([t('In it')])], colspan: 1, rowspan: 1, header: false }]],
    };
    const text = writeBlocks(
      [
        ...[p([], 'text', at(true)), p([t('One')]), p([t('two')])],
        ...[p([], 'text', at(true, false)), p([]), p([t('three')])],
        ...[p([], 'text', at(true)), p([t('four')], 'text', at(false)), p([], 'text', at(true))],
        table,
      ],
      { numberings },
    );
    expect(readBlocks(text, { numberings })).toEqual([
      ...[p([t('One')], 'text', at(true)), p([t('two')]), p([t('three')], 'text', at(false))],
      ...[p([t('four')], 'text', at(false, true)), table],
    ]);
  });

  it('stand in a drawer of the element, with those that are turned off among its properties', () => {
    const project = everything();
    const [top, under] = project.elements;
    const one = {
      ...{ ...project, comments: [], links: [], paragraphKinds: own },
      elements: [
        { ...top, blocks: [], numberings },
        { ...under, blocks: [], numberingsOff: ['x1', 'of-type'] },
      ],
    };
    const text = writeProject(one);
    expect(text).toContain(
      lines(
        ':NUMBERINGS:',
        '- verse :: id=x1 name=Verse numbers=places refers=%{chapter}:%n again=@chapter',
        '- chapter :: id=x2 name=Chapter numbers=places',
        '- lines :: id=x3 numbers=lines every=5 kinds="letter -quote"',
        '- lines-2 :: id=x4 name=Lines numbers=lines text="[%n]"',
        ':END:',
      ),
    );
    expect(text).toMatch(/^:NUMBERINGS_OFF: +verse of-type$/m);
    expect(readProject(text, one.references).elements).toEqual(normalProject(one).elements);
  });

  it('are read as one writes them by hand, and what does not read stays the words it is', () => {
    const read = readProject(
      lines(
        '* Poems',
        ':NUMBERINGS:',
        '- verse :: numbers=places again=page',
        '- nothing :: every=5',
        ':END:',
        '{@verse 17}One {@verse } two {@verse 1 2} three {@} {:verse} four {:verse again shown}',
      ),
    );
    const [, poems] = read.elements;
    expect(poems.numberings).toEqual([{ id: 'verse', numbers: 'places', again: 'page' }]);
    expect(poems.blocks).toEqual([
      p([
        mark({ numbers: { verse: { again: true, shown: true } } }),
        ...[place('verse', { number: '17' }), t('One '), place('verse')],
        t(' two {@verse 1 2} three {@} {:verse} four'),
      ]),
    ]);
  });
});

describe('the Org form of a project', () => {
  it('reads back the project that uses everything as it was', () => {
    const project = everything();
    const text = writeProject(project);
    expect(readProject(text, project.references)).toEqual(normalProject(project));
    // And writes what it read the same again.
    expect(writeProject(readProject(text, project.references))).toBe(text);
  });

  it('writes the file, the project headline with its drawers, and an element under it', () => {
    const text = writeProject(everything());
    expect(
      text.startsWith(
        '#+TITLE: Medea\n#+LANGUAGE: en-GB\n#+BIBLIOGRAPHY: references.bib\n\n* Medea\n:PROPERTIES:\n:ID:           project\n',
      ),
    ).toBe(true);
    expect(text).toContain(
      lines(
        ':ELEMENT_KINDS:',
        '- Character :: id=k-char colour=blue begins=line order=a0 template="Who they are.\\n\\nWhat they want."',
        '- Scene :: id=k-scene colour=green order=a1',
      ),
    );
    expect(text).toContain(
      lines(
        ':PARAGRAPH_KINDS:',
        '- Letter :: id=own-letter based-on=quote order=a0',
        "- Ship's name :: id=own-ship words based-on=title order=a1",
      ),
    );
    expect(text).toContain(
      '- Numbered :: id=own-numbered based-on=epigraph order=a3 slug=numbered-2\n',
    );
    expect(text).toContain('#+BEGIN_SRC json :type\n{\n  "type": {\n    "id": "play",');
    expect(text).toContain(
      lines(
        '** The /prologue/ of [Medea]{sc}^{2} :noexport:',
        ':PROPERTIES:',
        ':ID:          scene1',
        ':KIND:        Scene',
        ':STATUS:      draft',
        ':WHEN:        {"start":{"at":"431 BC","approx":true,"margin":"5 years"},"end":{"after":"scene2"}}',
        ':AS:          chapter',
        ':ORIGIN:      old1',
        ':POS:         120,-40',
        ':COLLAPSED:   t',
        ':LINKS:       [[id:kinds][answers]]{to teal} [[id:blocks]]{both}',
        ':TITLE:       ""',
      ),
    );
    expect(text).toContain(
      ':AUTHORS:      Euripides; Ann Smith / University of Oslo <ann@example.org> orcid=0000-0001-2345-6789\n',
    );
    expect(text).toContain(
      ':EDITORS:      Ben Hall\n:TRANSLATORS:  Cleo Dale / Bergen; Ann Smith\n:ILLUSTRATORS: Dag Lie / Oslo\n' +
        ':CONTRIBUTORS: [{"name":"Eva Moe","called":"Foreword by"}]\n',
    );
    expect(text).toContain(':IDENTIFIERS:  isbn=978-3-16-148410-0 doi="10.1000/xyz 1"\n');
    expect(text).toContain(':TEMPLATE:     play\n:STYLE:        apa\n');
    expect(text).toContain(
      ':COMPOSITION:  {"requirements":{"words":8000,"keywords":null,"anonymous":true}}\n',
    );
    expect(text).toContain(
      '*** Kinds\n:PROPERTIES:\n:ID:            kinds\n:KIND:          Character\n',
    );
    expect(text).toContain('** \\TODO Buy milk :work\\:\n');
    expect(text).toContain('*** \\[#A] * star :a:b\\:\n');
    expect(text).toContain('*** \\COMMENT this\n');
  });

  it('writes comments in a drawer, answers under them, a settled thread so marked', () => {
    const text = writeProject(everything());
    expect(text).toContain(
      lines(
        ':COMMENTS:',
        '- [2026-10-12 Robert] on "gods before men": Is this Nagy\'s phrase?',
        '  - [2026-10-13 Anna Berg] Yes, Best of the Achaeans, p. 73. (settled)',
        '- [2026-10-12 Robert] A note on the scene,',
        '    \\- on two lines',
        '    \\:END:',
        '    \\\\ and more \\(settled)',
        ':END:',
      ),
    );
  });

  it('writes the kind of an element by its id where its name is another kind’s as well', () => {
    const project = everything();
    project.elements[6].kind = 'k-twin2';
    const text = writeProject(project);
    expect(text).toMatch(/\n:KIND: +k-twin2\n/);
    expect(readProject(text, project.references).elements[6].kind).toBe('k-twin2');
  });
});

describe('the Org form of a text', () => {
  it('writes a point to tick with a box, ticked with an X, and reads it back', () => {
    expect(
      written([
        p([t('Buy bread')], 'todo'),
        p([t('Read the proofs')], 'todo', { done: true }),
        p([t('Within')], 'todo', { indent: 1 }),
        p([t('A point')], 'item'),
        p([t('Counted')], 'numbered'),
      ]),
    ).toBe(
      lines(
        '- [ ] Buy bread',
        '- [X] Read the proofs',
        '  - [ ] Within',
        '- A point',
        '1. Counted',
      ),
    );
    // A small x is read as ticked too, and so is a point after a plus.
    expect(readBlocks(lines('- [x] done', '+ [ ] open', '- [-] partly'))).toEqual([
      p([t('done')], 'todo', { done: true }),
      p([t('open')], 'todo'),
      p([t('partly')], 'todo'),
    ]);
    // A numbered point is never one to tick: its box is words.
    expect(readBlocks(lines('1. [ ] words'))).toEqual([p([t('[ ] words')], 'numbered')]);
  });

  it('keeps a point whose words begin with a box a point, and the words of a point to tick as they are', () => {
    expect(written([p([t('[ ] words')], 'item')])).toBe(lines('- \\[ ] words'));
    expect(written([p([t('[x] words')], 'todo')])).toBe(lines('- [ ] \\[x] words'));
    expect(written([p([t('[ ] words')])])).toBe(lines('\\[ ] words'));
  });

  it('writes a kind of the writer’s own as a block by its name, and a point of one in the list, its name on the settings line before it', () => {
    const paragraphKinds = (
      [
        ['a', 'Chore', 'todo'],
        ['b', 'Step', 'numbered'],
        ['c', 'Small step', 'b'],
        ['d', 'Place', 'headword'],
        ['e', 'Meaning', 'gloss'],
        ['f', 'Chant', 'line'],
        ['g', 'Reminder', 'draft'],
        ['h', 'Query', 'code'],
        ['i', 'Cue', 'speaker'],
      ] as const
    ).map(([id, name, basedOn]) => ({
      id,
      name,
      basedOn,
      family: 'paragraph' as const,
      order: id,
    }));
    const text = written(
      [
        p([t('Sweep')], 'a', { done: true }),
        p([t('Dust')], 'a', { indent: 1 }),
        p([t('Lift')], 'b'),
        p([t('Lower')], 'c'),
        p([t('Rest')], 'numbered'),
        p([t('Iolcus')], 'd'),
        p([t('A harbour')], 'gloss'),
        p([t('Colchis')], 'headword'),
        p([t('A shore')], 'e'),
        p([t('Heave'), br, mark({ indent: 1 }), t('ho')], 'f'),
        p([t('Ask Orpheus')], 'g'),
        p([t('  * FROM crew')], 'h'),
        p([t('Lights')], 'i'),
      ],
      { paragraphKinds },
    );
    expect(text).toBe(
      lines(
        ...['#+ATTR_GLAUKOPIS: :kind chore', '- [X] Sweep'],
        ...['#+ATTR_GLAUKOPIS: :kind chore', '  - [ ] Dust'],
        ...['#+ATTR_GLAUKOPIS: :kind step', '1. Lift'],
        ...['#+ATTR_GLAUKOPIS: :kind small-step', '2. Lower', '3. Rest', ''],
        ...['#+BEGIN_place', 'Iolcus', '#+END_place', ''],
        ...['#+BEGIN_gloss', 'A harbour', '#+END_gloss', ''],
        ...['#+BEGIN_headword', 'Colchis', '#+END_headword', ''],
        ...['#+BEGIN_meaning', 'A shore', '#+END_meaning', ''],
        ...['#+BEGIN_chant', 'Heave \\\\', 'ho {> 1}', '#+END_chant', ''],
        ...['#+BEGIN_reminder', 'Ask Orpheus', '#+END_reminder', ''],
        ...['#+BEGIN_query', '  ,* FROM crew', '#+END_query', ''],
        ...['#+BEGIN_cue', 'Lights', '#+END_cue'],
      ),
    );
  });

  it('writes a speaker and a direction among verse as blocks, a stanza gap and what is said of its lines', () => {
    expect(
      written([
        p([t('Nurse')], 'speaker'),
        p(
          [
            mark({ number: '1' }),
            t('If only the Argo had never flown'),
            br,
            mark({ indent: 1, number: '1234' }),
            t('to the land of Colchis,'),
            br,
            t('nor the pine been felled'),
            br,
            t('in the glens of Pelion.'),
          ],
          'line',
        ),
        p([t('She weeps.')], 'direction'),
        p([mark({ margin: 'ia. trim.', number: '45' }), t('had taken oars in hand')], 'line'),
        p([t('A second stanza.')], 'line'),
      ]),
    ).toBe(
      lines(
        '#+BEGIN_speaker',
        'Nurse',
        '#+END_speaker',
        '',
        '#+BEGIN_line',
        'If only the Argo had never flown {1} \\\\',
        'to the land of Colchis, {1234 > 1} \\\\',
        'nor the pine been felled \\\\',
        'in the glens of Pelion.',
        '#+END_line',
        '',
        '#+BEGIN_direction',
        'She weeps.',
        '#+END_direction',
        '',
        '#+BEGIN_line',
        'had taken oars in hand {45 | ia. trim.}',
        '',
        'A second stanza.',
        '#+END_line',
      ),
    );
  });

  it('has a line that begins with @ or > as it is, in verse, in a list and in prose', () => {
    const words = [t('@ Nurse'), br, t('> She weeps.')];
    expect(written([p(words), p(words, 'line'), p(words, 'item'), p([t('> A reply')])])).toBe(
      lines(
        ...['@ Nurse \\\\', '> She weeps.', ''],
        ...['#+BEGIN_line', '@ Nurse \\\\', '> She weeps.', '#+END_line', ''],
        ...['- @ Nurse \\\\', '  > She weeps.', '', '> A reply'],
      ),
    );
  });

  it('says the language of a whole paragraph before it, and of some words in the line', () => {
    expect(
      written([
        p([t('Gallia est omnis divisa', { lang: { tag: 'la' } })]),
        p([t('Some '), t('Wörter', { lang: { tag: 'de' } })]),
        p([t('Arma', { lang: { tag: 'la' } })], 'quote'),
        p([t('virumque', { lang: { tag: 'la' } })], 'quote'),
      ]),
    ).toBe(
      lines(
        '#+ATTR_GLAUKOPIS: :lang la',
        'Gallia est omnis divisa',
        '',
        'Some [Wörter]{lang=de}',
        '',
        '#+ATTR_GLAUKOPIS: :lang la',
        '#+BEGIN_quote',
        'Arma',
        '',
        'virumque',
        '#+END_quote',
      ),
    );
  });

  it("writes Org's marks, and the bracket form for what Org cannot say", () => {
    expect(
      written(
        [
          p([
            t('bold', { strong: true }),
            t(' '),
            t('italic', { em: true }),
            t(' '),
            t('under', { underline: true }),
            t(' '),
            t('struck', { strike: true }),
            t(' '),
            t('code', { code: true }),
            t(' x'),
            t('2', { sup: true }),
            t(' H'),
            t('2', { sub: true }),
            t('O '),
            t('words', { link: { href: 'https://example.org' } }),
            t(' '),
            t('Small', { smallcaps: true }),
            t(' '),
            t('λόγος', { kind: { name: 'foreign', lang: 'grc' } }),
            t(' '),
            t('Iliad', { kind: { name: 'title', lang: '' } }),
            t(' '),
            t('kleos', { kind: { name: 'term', lang: '' } }),
            t(' '),
            t('word', { kind: { name: 'mention', lang: '' } }),
            t(' '),
            t('words', { ground: { value: '#ffe066' } }),
            t(' '),
            t('Me.', { kind: { name: 'speaker', lang: '' } }),
            t(' '),
            t('aside', { kind: { name: 'direction', lang: '' } }),
            t(' '),
            t('Argo', { kind: { name: 'k1', lang: '' } }),
            t(' '),
            t('Hom', { em: true }),
            t('eric '),
            t('Nagy 1979, 73', {
              found: {
                id: 'f1',
                by: 'key',
                items: [{ key: 'nagy1979' }],
                mode: 'normal',
                left: false,
              },
            }),
          ]),
        ],
        { paragraphKinds: own },
      ),
    ).toBe(
      lines(
        '*bold* /italic/ _under_ +struck+ ~code~ x^{2} H_{2}O [[https://example.org][words]] [Small]{sc} [λόγος]{foreign lang=grc} [Iliad]{title} [kleos]{term} [word]{mention} [words]{ground=#ffe066} [Me.]{speaker} [aside]{direction} [Argo]{ships-name} [Hom]{em}eric [Nagy 1979, 73]{found key=nagy1979 id=f1 by=key items=[{"key":"nagy1979"}]}',
      ),
    );
  });

  it('writes the marks about a citation from a file as Org has them, though the citation says what it has not', () => {
    const references = [{ id: 'r1', key: 'nagy1979', type: 'book', fields: {}, names: {} }];
    // As the core gives a citation of a document that is brought in: what is not said is there, empty.
    const cited = {
      kind: 'citation',
      items: [
        {
          id: 'r1',
          locator: '73',
          label: 'page',
          prefix: null,
          suffix: '',
          suppressAuthor: false,
        },
      ],
      mode: 'normal',
    } as unknown as Inline;
    const content = [t('One '), t('word', { em: true }), t(' of E=mc and '), cited, t('.')];
    const text = writeBlocks([p(content)], { references } as never);
    expect(text).toBe(lines('One /word/ of E=mc and [cite:@nagy1979 73].'));
    // And one within words in a mark is read with it.
    expect(
      readBlocks('One /word and [cite:@nagy1979 73]/, +[cite:@nagy1979]+', { references } as never),
    ).toEqual([
      p([
        t('One '),
        t('word and ', { em: true }),
        {
          kind: 'citation',
          mode: 'normal',
          items: [{ id: 'r1', locator: '73' }],
          marks: { em: true },
        },
        t(', '),
        { kind: 'citation', mode: 'normal', items: [{ id: 'r1' }], marks: { strike: true } },
      ]),
    ]);
  });

  it('writes citations as org-cite, notes, formulas and cross-references', () => {
    const refs = [
      { id: 'r1', key: 'nagy1979' },
      { id: 'r2', key: 'west2001' },
    ].map((r) => ({
      ...r,
      type: 'book',
      fields: {},
      names: {},
      modified: '',
      authors: '',
      year: '',
      title: '',
      container: '',
    }));
    const targets = new Map<string, 'fig' | 'tab' | 'eq'>([
      ['hull', 'fig'],
      ['crew', 'tab'],
      ['euler', 'eq'],
    ]);
    const content: Inline[] = [
      {
        kind: 'citation',
        mode: 'normal',
        items: [{ id: 'r1', prefix: 'see', locator: '73', suffix: 'for the phrase' }, { id: 'r2' }],
      },
      t(' '),
      { kind: 'citation', mode: 'intext', items: [{ id: 'r1' }] },
      t(' '),
      {
        kind: 'citation',
        mode: 'normal',
        items: [{ id: 'r1', suppressAuthor: true, label: 'chapter', locator: '3' }],
      },
      t(' '),
      { kind: 'citation', mode: 'normal', items: [{ id: 'r2', label: 'line', locator: '45' }] },
      t(' '),
      { kind: 'footnote', content: [t('So Nagy, who is not alone.')] },
      { kind: 'footnote', content: [t('So Nagy.')], place: 'end' },
      { kind: 'footnote', content: [t('At the foot.')], place: 'foot' },
      t(' '),
      { kind: 'math', tex: 'e^{i\\pi}' },
      t(' in the line '),
      t('See '),
      { kind: 'crossref', target: 'hull', form: 'full' },
      t(', figure '),
      { kind: 'crossref', target: 'hull', form: 'number' },
      t(', '),
      { kind: 'crossref', target: 'crew', form: 'name' },
      t(', '),
      { kind: 'crossref', target: 'euler', form: 'full' },
      t(' and '),
      { kind: 'crossref', target: '4KP9IEtvBUMv', form: 'name' },
      t(' on page '),
      { kind: 'crossref', target: 'hull', form: 'page' },
      t('.'),
    ];
    expect(written([p(content)], { references: refs, targets })).toBe(
      lines(
        '[cite:see @nagy1979 73 for the phrase; @west2001] [cite/t:@nagy1979] [cite:-@nagy1979 ch. 3] [cite:@west2001 l. 45] [fn::So Nagy, who is not alone.][fn::@end So Nagy.][fn::@foot At the foot.] $e^{i\\pi}$ in the line See [[fig:hull]], figure [[fig:hull][n]], [[tab:crew][name]], [[eq:euler]] and [[id:4KP9IEtvBUMv][name]] on page [[fig:hull][page]].',
      ),
    );
    // A locator of pages that the record writes with its word reads back as pages.
    expect(
      readBlocks('[cite:see @nagy1979 p. 73 for the phrase; @west2001]', { references: refs }),
    ).toEqual([
      p([
        {
          kind: 'citation',
          mode: 'normal',
          items: [
            { id: 'r1', prefix: 'see', locator: '73', suffix: 'for the phrase' },
            { id: 'r2' },
          ],
        },
      ]),
    ]);
  });

  it('has the words of a note that stands in a note in brackets', () => {
    const has = p([t('Sing'), { kind: 'footnote', content: [t('The wrath [So Homer.] here')] }]);
    expect(readBlocks('Sing[fn::The wrath[fn::So Homer.] here]')).toEqual([has]);
    const inner: Inline = { kind: 'footnote', content: [t('So Homer.')] };
    const noted: Inline = { kind: 'footnote', content: [t('The wrath'), inner, t(' here')] };
    expect(readBlocks(written([p([t('Sing'), noted])]))).toEqual([has]);
  });

  it('writes what is said of a line at its end, and so in a paragraph of every kind', () => {
    const words = [
      ...[mark({ number: '12', indent: 2, margin: 'note' }), t('Set in'), br],
      ...[mark({ continues: true, indent: 1 }), br, t('more')],
    ];
    const inOrg = ['Set in {12 > 2 | note} \\\\', '{^ > 1} \\\\', 'more'];
    expect(written([p(words), p(words, 'line'), p(words, 'speaker')])).toBe(
      lines(
        ...[...inOrg, ''],
        ...['#+BEGIN_line', ...inOrg, '#+END_line', ''],
        ...['#+BEGIN_speaker', ...inOrg, '#+END_speaker'],
      ),
    );
  });

  it('writes every kind but the ordinary one as a block of its name', () => {
    expect(
      written(
        [
          p([t('Of making many books')], 'epigraph'),
          p([t('Ecclesiastes')], 'attribution'),
          p([t('JASON')], 'character'),
          p([t('We sail.')], 'dialogue'),
          p([t('MEDEA')], 'speaker'),
          p([t('Then I go.')], 'dialogue'),
          p([t('Exit.')], 'direction'),
          p([t('Day one.')], 'k3'),
          p([t('Dear Jason,')], 'k2'),
        ],
        { paragraphKinds: own },
      ),
    ).toBe(
      lines(
        '#+BEGIN_epigraph',
        'Of making many books',
        '#+END_epigraph',
        '',
        '#+BEGIN_attribution',
        'Ecclesiastes',
        '#+END_attribution',
        '',
        '#+BEGIN_character',
        'JASON',
        '#+END_character',
        '',
        '#+BEGIN_dialogue',
        'We sail.',
        '#+END_dialogue',
        '',
        '#+BEGIN_speaker',
        'MEDEA',
        '#+END_speaker',
        '',
        '#+BEGIN_dialogue',
        'Then I go.',
        '#+END_dialogue',
        '',
        '#+BEGIN_direction',
        'Exit.',
        '#+END_direction',
        '',
        '#+BEGIN_log',
        'Day one.',
        '#+END_log',
        '',
        '#+BEGIN_letter',
        'Dear Jason,',
        '#+END_letter',
      ),
    );
  });

  it('writes lists nested by two spaces, and a number given as a counter', () => {
    expect(
      written([
        p([t('An item')], 'item'),
        p([t('Nested')], 'item', { indent: 1 }),
        p([mark({ number: '5' }), t('Five')], 'numbered', { indent: 1 }),
        p([t('Six')], 'numbered', { indent: 1 }),
        p([t('Back'), br, t('on two lines')], 'item'),
      ]),
    ).toBe(
      lines(
        '- An item',
        '  - Nested',
        '  5. [@5] Five',
        '  6. Six',
        '- Back \\\\',
        '  on two lines',
      ),
    );
  });

  it('writes the lines of code as they are, a break, and a draft note', () => {
    expect(
      written([
        p([t('def f(x):')], 'code'),
        p([t('    return x * 2')], 'code'),
        p([t('* not a headline')], 'code'),
        p([], 'break'),
        p([t('Not for the document.')], 'draft'),
      ]),
    ).toBe(
      lines(
        '#+BEGIN_code',
        'def f(x):',
        '    return x * 2',
        ',* not a headline',
        '#+END_code',
        '',
        '-----',
        '',
        '#+BEGIN_draft',
        'Not for the document.',
        '#+END_draft',
      ),
    );
  });

  it('keeps the empty lines of code, which may be counted, and says what is more than words at the line it is of', () => {
    const code = [
      ...[p([], 'code'), p([t('a')], 'code'), p([], 'code')],
      ...[p([mark({ indent: 1 }), t('b * c')], 'code'), p([], 'code'), p([t('    *d*')], 'code')],
      ...[p([t('e')], 'code', { indent: 2 }), p([t('f '), t('g', { strong: true })], 'code')],
    ];
    const org = lines(
      ...['#+BEGIN_code', '', 'a', ''],
      ...['#+ATTR_GLAUKOPIS: :as-written nil', 'b * c {> 1}', '', '', '    ,*d*'],
      ...['#+ATTR_GLAUKOPIS: :indent 2', 'e', '#+ATTR_GLAUKOPIS: :as-written nil', 'f *g*'],
      '#+END_code',
    );
    expect(writeBlocks(code)).toBe(org);
    expect(readBlocks(org)).toEqual(code);
    expect(readBlocks(writeBlocks([p([], 'code')]))).toEqual([p([], 'code')]);
  });

  it('writes the text of any kind as it is where its document keeps that as written', () => {
    const kept = '  a *not bold*, [a]{sc} {> 2} \\\\';
    const said = (id: string, asWritten: boolean) => ({
      ...{ id, name: id, family: 'paragraph' as const, basedOn: '', asWritten },
    });
    const documentKinds = [said('quote', true), said('code', false), said('k3', true)];
    const blocks = ['quote', 'code', 'k3'].map((kind) => p([t(kept)], kind));
    const escaped = '\\  a \\*not bold\\*, [a]\\{sc\\} \\{> 2\\} \\\\\\';
    expect(written(blocks, { paragraphKinds: own, documentKinds })).toBe(
      lines(
        ...['#+BEGIN_quote', kept, '#+END_quote', '', '#+BEGIN_code', escaped, '#+END_code', ''],
        ...['#+BEGIN_log', kept, '#+END_log'],
      ),
    );
  });

  it('calls a kind by the very letters of its id, and says that it is an id where the name is another’s or the document has not the kind', () => {
    const ids = ['k9Fz', 'k9fz', 'Quote', 'row', 'comment', 'a b', 'link', 'aside'];
    const kind = (id: string) => ({ id, name: id, family: 'paragraph' as const, basedOn: '' });
    const paragraphKinds = [{ ...kind('own1'), name: 'Aside', order: 'a' }];
    const documentKinds = [...ids.map(kind), ...paragraphKinds];
    const all = [...ids, 'own1', 'gone', 'speaker'];
    const text = written(
      [
        ...all.map((id) => p([t('x')], id)),
        p(all.flatMap((id) => [t('x', { kind: { name: id, lang: '' } }), t(' ')])),
      ],
      { paragraphKinds, documentKinds },
    );
    expect(text.match(/(?<=BEGIN_).*/g)).toEqual([
      ...['k9Fz', 'k9fz', 'id:Quote', 'id:row', 'id:comment', 'id:a%20;b', 'link', 'aside'],
      ...['aside-2', 'id:gone', 'id:speaker'],
    ]);
    expect(text.match(/(?<=x\]\{)[^}]*/g)).toEqual([
      ...['k9Fz', 'k9fz', 'Quote', 'row', 'comment', 'kind name=id:a%20;b', 'kind name=link'],
      ...['aside', 'aside-2', 'kind name=id:gone', 'kind name=id:speaker'],
    ]);
    // By hand, in other letters: what Org has of its own, and a kind that is there in small ones.
    expect(readBlocks('#+begin_QUOTE\nx\n#+end_quote\n#+BEGIN_ASIDE\ny\n#+END_ASIDE')).toEqual([
      ...[p([t('x')], 'quote'), p([t('y')], 'ASIDE')],
    ]);
    expect(readBlocks('#+BEGIN_ASIDE\ny\n#+END_ASIDE', { documentKinds })).toEqual([
      p([t('y')], 'aside'),
    ]);
  });

  it('escapes a code line that looks like a headline after its indentation, as Org does', () => {
    expect(
      written([
        p([t('    * a comment-ish line')], 'code'),
        p([t('  #+not a keyword')], 'code'),
        p([t('  ,* once escaped')], 'code'),
        p([t(', * a comma, then a star')], 'code'),
        p([t('  , * left alone')], 'code'),
      ]),
    ).toBe(
      lines(
        '#+BEGIN_code',
        '    ,* a comment-ish line',
        '  ,#+not a keyword',
        '  ,,* once escaped',
        ',, * a comma, then a star',
        '  , * left alone',
        '#+END_code',
      ),
    );
  });

  it('reads a code line escaped before its indentation, as earlier versions wrote it', () => {
    expect(
      readBlocks(
        lines('#+BEGIN_SRC', ',    * a comment-ish line', ',  #+not a keyword', '#+END_SRC'),
      ),
    ).toEqual(
      normal([p([t('    * a comment-ish line')], 'code'), p([t('  #+not a keyword')], 'code')]),
    );
  });

  it('closes and opens the block where a paragraph begins a new run', () => {
    expect(
      written([
        p([t('One')], 'quote'),
        p([t('Two')], 'quote', { new: true }),
        p([t('Three')], 'item'),
        p([t('Four')], 'item', { new: true }),
        p([t('Five')], 'text', { new: true }),
      ]),
    ).toBe(
      lines(
        '#+BEGIN_quote',
        'One',
        '#+END_quote',
        '',
        '#+BEGIN_quote',
        'Two',
        '#+END_quote',
        '',
        '- Three',
        '',
        '#+ATTR_GLAUKOPIS: :new t',
        '- Four',
        '',
        '#+ATTR_GLAUKOPIS: :new t',
        'Five',
      ),
    );
  });

  it('writes figures, formulas, tables, rows, breaks and texts side by side', () => {
    const figure: Block = {
      kind: 'figure',
      id: 'hull',
      align: 'right',
      wrap: true,
      file: '3f9ac2',
      extension: 'png',
      name: 'hull.png',
      alt: 'A drawing of a hull',
      width: 60,
    };
    expect(
      written([
        figure,
        p([t('The hull of the Argo')], 'caption'),
        { kind: 'equation', id: 'euler', tex: 'e^{i\\pi} + 1 = 0' },
        p([t('('), { kind: 'field', says: 'count' }, t(')')], 'caption'),
        { kind: 'equation', id: '', tex: 'x = 1', align: 'left' },
        p([t('The crew by rank')], 'table-caption'),
        {
          kind: 'table',
          id: 'crew',
          rows: [
            [
              { content: [p([t('Rank')])], colspan: 1, rowspan: 1, header: true },
              { content: [p([t('Name')])], colspan: 1, rowspan: 1, header: true },
            ],
            [
              { content: [p([t('Helmsman')])], colspan: 1, rowspan: 1, header: false },
              { content: [p([t('Tiphys')])], colspan: 1, rowspan: 1, header: false },
            ],
          ],
          width: 0,
        },
        {
          kind: 'row',
          items: [
            { ...figure, id: 'a' },
            p([t('Source')], 'caption'),
            { kind: 'equation', id: 'b', tex: 'y' },
          ],
        },
        { kind: 'break', what: 'page' },
        { kind: 'break', what: 'column' },
        {
          kind: 'parallel',
          left: [p([t('Μῆνιν ἄειδε')], 'line')],
          right: [p([t('Sing, goddess')], 'line')],
        },
      ]),
    ).toBe(
      lines(
        '#+CAPTION: The hull of the Argo',
        '#+NAME: fig:hull',
        '#+ATTR_GLAUKOPIS: :width 60 :align right :wrap t :alt "A drawing of a hull" :file-name hull.png',
        '[[file:pictures/3f9ac2.png]]',
        '',
        '#+CAPTION: ({{{count}}})',
        '#+NAME: eq:euler',
        '\\[ e^{i\\pi} + 1 = 0 \\]',
        '',
        '#+ATTR_GLAUKOPIS: :align left',
        '\\[ x = 1 \\]',
        '',
        '#+CAPTION: The crew by rank',
        '#+NAME: tab:crew',
        '| Rank     | Name   |',
        '|----------+--------|',
        '| Helmsman | Tiphys |',
        '',
        '#+BEGIN_row',
        '#+CAPTION: Source',
        '#+NAME: fig:a',
        '#+ATTR_GLAUKOPIS: :width 60 :align right :wrap t :alt "A drawing of a hull" :file-name hull.png',
        '[[file:pictures/3f9ac2.png]]',
        '',
        '#+NAME: eq:b',
        '\\[ y \\]',
        '#+END_row',
        '',
        '#+BREAK: page',
        '',
        '#+BREAK: column',
        '',
        '#+BEGIN_parallel',
        '#+BEGIN_left',
        '#+BEGIN_line',
        'Μῆνιν ἄειδε',
        '#+END_line',
        '#+END_left',
        '#+BEGIN_right',
        '#+BEGIN_line',
        'Sing, goddess',
        '#+END_line',
        '#+END_right',
        '#+END_parallel',
      ),
    );
  });

  it('writes a table whose cells span and hold paragraphs as a grid table, and reads it back', () => {
    const c = (content: Block[], more = {}) => ({
      content,
      colspan: 1,
      rowspan: 1,
      header: false,
      ...more,
    });
    const table: Block = {
      kind: 'table',
      id: '',
      rows: [
        [c([p([t('Heading')])], { header: true }), c([p([t('Heading')])], { header: true })],
        [
          c([p([t('A cell of'), br, t('two lines')])]),
          c([p([t('spans two')]), p([t('rows')])], { rowspan: 2 }),
        ],
        [c([p([t('another')])])],
        [c([p([t('across both')])], { colspan: 2 })],
      ],
      width: 0,
    };
    expect(written([table])).toBe(
      lines(
        '+--------------+-----------+',
        '| Heading      | Heading   |',
        '+==============+===========+',
        '| A cell of \\\\ | spans two |',
        '| two lines    |           |',
        '+--------------+ rows      |',
        '| another      |           |',
        '+--------------+-----------+',
        '| across both              |',
        '+--------------------------+',
      ),
    );
  });

  it('writes a break of a kind of the writer`s own, which has no words either', () => {
    const paragraphKinds: PassageKindRecord[] = [
      { id: 'k9', name: 'Stars', family: 'paragraph', basedOn: 'break', order: 'a' },
    ];
    const blocks = [p([t('One')]), p([], 'k9'), p([t('Two')])];
    // Its look says that it prints a sign, as that of the break does which it is based on.
    const documentKinds = [...KINDS, ...paragraphKinds.map((kind) => ({ ...kind, sign: '* * *' }))];
    const options = { paragraphKinds, documentKinds };
    expect(readBlocks(writeBlocks(blocks, options), options)).toEqual(blocks);
  });

  it('has the headings of a table whose cells span as they were', () => {
    const cell = (words: Inline[], more = {}) => ({
      content: [p(words)] as Block[],
      colspan: 1,
      rowspan: 1,
      header: false,
      ...more,
    });
    const table = (rows: ReturnType<typeof cell>[][]): Block => ({
      kind: 'table',
      id: '',
      rows,
      width: 0,
    });
    // A heading that is one with the cell under it, across the rule.
    written([
      table([
        [cell([t('A')], { header: true, rowspan: 2 }), cell([t('B')], { header: true })],
        [cell([t('C')])],
        [cell([t('D')]), cell([t('E')])],
      ]),
    ]);
    // A sign of a rule in the words of a cell, level with the line between two rows.
    written([
      table([[cell([t('one'), br, t('x = 5')], { rowspan: 2 }), cell([t('b')])], [cell([t('c')])]]),
    ]);
    written([
      table([
        [cell([t('H')], { header: true }), cell([t('I')], { header: true })],
        [cell([t('one'), br, t('==')], { rowspan: 2 }), cell([t('b')])],
        [cell([t('c')])],
      ]),
    ]);
  });

  it('keeps a space at the end or the start of a line from being trimmed', () => {
    expect(writeBlocks([p([t('words ')])])).toBe('words\\ {}\n');
    expect(writeBlocks([p([t(' words')])])).toBe('\\ words\n');
    expect(readBlocks('words\\ {}\n')).toEqual([p([t('words ')])]);
    expect(readBlocks('\\ words\n')).toEqual([p([t(' words')])]);
    // A line of spaces alone, a break with a space before it or after it, and verse.
    expect(writeBlocks([p([t('   ')])])).toBe('\\  \\ {}\n');
    expect(writeBlocks([p([t('words '), br, t('more')])])).toBe('words\\ {} \\\\\nmore\n');
    const verse = [p([t('  in verse ')], 'line'), p([t(' next')], 'line')];
    expect(writeBlocks(verse)).toBe('#+BEGIN_line\n\\  in verse\\ {}\n\n\\ next\n#+END_line\n');
  });

  it('reads back the hard spaces, and the wide space of Chinese and Japanese, wherever they stand', () => {
    for (const blank of ['\u3000', '\u00a0\u00a0', '\u202f']) {
      const cell = (content: Block[]) => ({ content, colspan: 1, rowspan: 1, header: false });
      const blocks: Block[] = [
        p([t(`${blank}第一段`)]),
        p([t('One'), br, t(`${blank}set in`)]),
        p([t(`ends in it${blank}`), br, t(`and so${blank}`)]),
        p([t(blank)]),
        p([t(`${blank}* no headline`)]),
        p([t(`${blank}- no point`), br, t(`${blank}#+no: keyword`)]),
        p([t(`${blank}a point`)], 'item'),
        p([t(`${blank}[ ] ends so${blank}`)], 'item'),
        p([t(`${blank}counted`), br, t(`${blank}and on`)], 'numbered'),
        p([t(`${blank}to do`)], 'todo'),
        p([t(`${blank}quoted`)], 'quote'),
        p([t(`${blank}a line`), br, t(`${blank}of verse${blank}`)], 'line'),
        p([t(`${blank}Nurse${blank}`)], 'speaker'),
        {
          kind: 'table',
          id: '',
          width: 0,
          rows: [
            [cell([p([t(`${blank}in a cell${blank}`)])]), cell([p([t('beside')])])],
            [cell([p([t('One'), br, t(`${blank}and two${blank}`)])]), cell([])],
          ],
        },
      ];
      for (const b of blocks) expect(readBlocks(writeBlocks([b]))).toEqual([b]);
      expect(readBlocks(writeBlocks(blocks))).toEqual(blocks);
      const project = everything();
      project.title = `${blank}Argo${blank}`;
      project.elements[1].name = [t(`${blank}TODO of the crew${blank}`)];
      project.elements[1].excluded = true;
      const back = readProject(writeProject(project), project.references);
      expect(back.title).toBe(project.title);
      expect(back.elements[1].name).toEqual(project.elements[1].name);
      expect(back.elements[1].excluded).toBe(true);
    }
  });

  it('reads back a text made of nothing but words that look like signs', () => {
    const blocks = trapBlocks();
    const text = writeBlocks(blocks);
    expect(readBlocks(text)).toEqual(normal(blocks));
    // Every trap is written with a backslash where it would read as a sign.
    for (const trap of ['* Not a headline', '#+TITLE: not a keyword', '| not | a table |'])
      expect(text).toContain(
        `\n${trap.startsWith('#') ? '#\\+TITLE: not a keyword' : `\\${trap}`}\n`,
      );
    expect(TRAPS.length).toBeGreaterThan(40);
  });
});

describe('the ground of words and the sheets of an earlier version, in Org', () => {
  it('writes a ground in the bracket', () => {
    expect(written([p([t('Plain '), t('marked', { ground: { value: '#ffe066' } })])])).toBe(
      lines('Plain [marked]{ground=#ffe066}'),
    );
  });

  it('reads what stood on a sheet of rich text as ordinary text', () => {
    const read = readBlocks(
      lines('#+BEGIN_rich', 'Words.', '', '- A point', '#+END_rich', '', 'After.'),
    );
    expect(read).toEqual([p([t('Words.')]), p([t('A point')], 'item'), p([t('After.')])]);
  });

  it('reads the words that a sheet set by hand as words, the ground of them kept', () => {
    const read = readBlocks(
      lines(
        '#+BEGIN_rich',
        '#+ATTR_GLAUKOPIS: :align center :space-after 12pt',
        '[Dear reader]{font="EB Garamond" size=14}, [said]{size=20 colour=#a02020 ground=#ffe066}.',
        '#+END_rich',
      ),
    );
    expect(read).toEqual([
      p([t('Dear reader, '), t('said', { ground: { value: '#ffe066' } }), t('.')]),
    ]);
  });
});

describe('reading an Org file written by hand', () => {
  it('leaves a citation of a work that is not known as it is written, a loose one with what it says of each work', () => {
    const { elements } = readProject(
      '* Songs\nSo [cite/t:see @nobody1999 12 for more; @homer] and [cite:@homer].\n',
      [],
      (key) => (key === 'homer' ? 'h' : null),
    );
    const [, loose, and, known] = (elements[1].blocks[0] as { content: Inline[] }).content;
    expect(loose).toMatchObject({
      kind: 'text',
      text: '[cite/t:see @nobody1999 12 for more; @homer]',
      marks: {
        found: {
          by: 'key',
          mode: 'intext',
          items: [
            { key: 'nobody1999', prefix: 'see', locator: '12', suffix: 'for more' },
            { key: 'homer' },
          ],
        },
      },
    });
    expect(and).toMatchObject({ kind: 'text', text: ' and ' });
    expect(known).toMatchObject({ kind: 'citation', items: [{ id: 'h' }] });
    // It is written as what it is, and read back the same.
    const again = readProject(writeProject(readProject('* A\n[cite:@x]\n', [], () => null)));
    expect(again.elements[1].blocks[0]).toMatchObject({
      content: [{ kind: 'text', text: '[cite:@x]', marks: { found: { by: 'key' } } }],
    });
  });

  const file = [
    '#+TITLE: Notes',
    '#+AUTHOR: Someone',
    '#+TODO: TODO WAIT | DONE',
    '#+STARTUP: overview',
    '',
    'Some words before the first headline,',
    'on two lines.',
    '',
    '* TODO [#B] A task :work:noexport:',
    'SCHEDULED: <2026-10-12 Mon>',
    ':PROPERTIES:',
    ':ID:       task-1',
    ':CUSTOM:   kept',
    ':END:',
    ':LOGBOOK:',
    '- Note taken on [2026-10-12 Mon 10:00]',
    ':END:',
    'A paragraph with a bare',
    'newline, *bold* and /italic/ words.',
    '',
    '#+BEGIN_aside',
    'In a block of a name not known.',
    '#+END_aside',
    '',
    '#+UNKNOWN: a keyword line',
    '#+BEGIN_EXAMPLE',
    'literal *text*',
    '#+END_EXAMPLE',
    '',
    '# A comment line',
    '',
    '- an item',
    '- [ ] a box',
    '',
    '| a | b |',
    '|---+---|',
    '| 1 | 2 |',
    '** WAIT Sub heading',
    'Text with \\alpha, a [[https://example.org][link]] and [fn:1].',
    '',
    '#+BEGIN_SRC python',
    'print(1)',
    '#+END_SRC',
  ].join('\n');

  it('reads without losing words', () => {
    const org = readProject(file);
    expect(org.title).toBe('Notes');
    const [project, task, sub] = org.elements;
    expect(project.id).toBe('project');
    expect(project.depth).toBe(0);
    expect(project.blocks).toEqual([p([t('Some words before the first headline, on two lines.')])]);
    expect(task.id).toBe('task-1');
    expect(task.depth).toBe(1);
    expect(task.excluded).toBe(true);
    expect(task.name).toEqual([t('A task')]);
    const drafts = task.blocks.filter((b) => b.kind === 'paragraph' && b.name === 'draft');
    const kept = drafts.map((b) =>
      b.kind === 'paragraph'
        ? b.content.map((i) => (i.kind === 'text' ? i.text : '\n')).join('')
        : '',
    );
    expect(kept).toEqual([
      'TODO\n[#B]\n:work:',
      'SCHEDULED: <2026-10-12 Mon>',
      ':PROPERTIES:\n:CUSTOM:   kept\n:END:',
      ':LOGBOOK:\n- Note taken on [2026-10-12 Mon 10:00]\n:END:',
      '# A comment line',
    ]);
    expect(task.blocks).toContainEqual(
      p([
        t('A paragraph with a bare newline, '),
        t('bold', { strong: true }),
        t(' and '),
        t('italic', { em: true }),
        t(' words.'),
      ]),
    );
    expect(task.blocks).toContainEqual(p([t('In a block of a name not known.')], 'own-aside'));
    expect(org.paragraphKinds).toEqual([
      {
        id: 'own-aside',
        name: 'aside',
        family: 'paragraph',
        basedOn: 'text',
        order: '0',
      },
    ]);
    expect(task.blocks).toContainEqual(p([t('literal *text*')], 'code'));
    expect(task.blocks).toContainEqual(p([t('an item')], 'item'));
    // Org's box at the head of a point is a point to tick, as Org has it.
    expect(task.blocks).toContainEqual(p([t('a box')], 'todo'));
    expect(
      task.blocks.some((b) => b.kind === 'table' && b.rows.length === 2 && b.rows[0][0].header),
    ).toBe(true);
    expect(sub.depth).toBe(2);
    expect(sub.name).toEqual([t('Sub heading')]);
    expect(sub.blocks[0]).toEqual(p([t('WAIT')], 'draft'));
    expect(sub.blocks[1]).toEqual(
      p([
        t('Text with \\alpha, a '),
        t('link', { link: { href: 'https://example.org' } }),
        t(' and [fn:1].'),
      ]),
    );
    expect(sub.blocks[2]).toEqual(p([t('print(1)')], 'code'));
  });

  it('reads the blocks that Org has of its own, and its list of words that are described', () => {
    const read = readBlocks(
      lines(
        ...[
          '#+BEGIN_VERSE',
          'Sing, goddess',
          '  the *wrath* {45}',
          '',
          'of Achilles',
          '#+END_VERSE',
        ],
        ...['#+BEGIN_QUOTE', 'So it', 'goes.', '#+END_QUOTE'],
        ...['#+BEGIN_SRC c', 'a *b*;', '', '#+ATTR_GLAUKOPIS: x', '#+END_SRC'],
        ...[
          '#+BEGIN_COMMENT',
          'Not /this/.',
          '#+END_COMMENT',
          '#+BEGIN_CENTER',
          'Fin',
          '#+END_CENTER',
        ],
        ...['- Argo :: The ship', '', '  of Jason.', '- Colchis ::', '- A point'],
      ),
    );
    expect(read).toEqual([
      p(
        [
          ...[t('Sing, goddess'), br, mark({ number: '45', indent: 1 }), t('the ')],
          t('wrath', { strong: true }),
        ],
        'line',
      ),
      ...[p([t('of Achilles')], 'line'), p([t('So it goes.')], 'quote')],
      ...[p([t('a *b*;')], 'code'), p([], 'code'), p([t('#+ATTR_GLAUKOPIS: x')], 'code')],
      ...[p([t('Not '), t('this', { em: true }), t('.')], 'draft'), p([t('Fin')])],
      ...[p([t('Argo')], 'headword'), p([t('The ship')], 'gloss'), p([t('of Jason.')], 'gloss')],
      ...[p([t('Colchis')], 'headword'), p([t('A point')], 'item')],
    ]);
  });

  it('makes a kind that the file says the name of alone, a point based on the points of its list', () => {
    const { elements, paragraphKinds } = readProject(
      lines(
        ...['* Ship', '#+ATTR_GLAUKOPIS: :kind chore', '- [X] Sweep', ''],
        ...['#+BEGIN_order', 'Cast off', '#+END_order'],
      ),
    );
    expect(elements[1].blocks).toEqual([
      p([t('Sweep')], 'own-chore', { done: true }),
      p([t('Cast off')], 'own-order'),
    ]);
    expect(paragraphKinds.map((k) => [k.name, k.basedOn])).toEqual([
      ['chore', 'todo'],
      ['order', 'text'],
    ]);
  });

  it('never fails on what it reads', () => {
    for (const bad of [
      '',
      '*',
      '* \n:PROPERTIES:\n:WHEN: {not json\n',
      '* \n:PROPERTIES:\n:COMPOSITION: {"parts":\n',
      '#+BEGIN_VERSE\nno end',
      '[[[[',
      '[cite:',
      '+--+\n| x',
      '\\',
      ':COMMENTS:\n- [',
      '#+ATTR_GLAUKOPIS: :headers [[ :aligns {',
      '- a :: b ::',
      '{> x}',
    ]) {
      expect(() => readProject(bad)).not.toThrow();
      expect(() => readBlocks(bad)).not.toThrow();
    }
  });

  it('reads what a document sets otherwise than its template, and keeps a line of it that does not read', () => {
    const read = readProperties([':COMPOSITION: {"requirements":{"words":5000}}']);
    expect(read.document.composition).toEqual({ requirements: { words: 5000 } });
    expect(read.unknown).toEqual([]);
    const bad = readProperties([':COMPOSITION: {"parts":', ':COMPOSITION: [1, 2]']);
    expect(bad.document.composition).toBeUndefined();
    expect(bad.unknown).toEqual([':COMPOSITION: {"parts":', ':COMPOSITION: [1, 2]']);
  });

  it('reads of how a document was made to look the reference style alone, where the document says none', () => {
    const look = ':LOOK: {"style":"mla","font":{"size":11}}';
    expect(readProperties([look])).toMatchObject({ document: { style: 'mla' }, unknown: [] });
    expect(readProperties([':STYLE: apa', look]).document).toEqual({ style: 'apa' });
    expect(readProperties([':LOOK: {"font":{"size":11}}']).document).toEqual({});
  });

  it('reads the associations as written before arrows and colours, and passes over what it does not know in the braces', () => {
    const read = readProperties([
      String.raw`:LINKS: [[id:a][old \w\[x\]]] [[id:b][x]]{from} [[id:c]]{rust both} [[id:d][y]]{sideways mauve}`,
    ]);
    expect(read.links).toEqual([
      { to: 'a', label: 'old w[x]' },
      { to: 'b', label: 'x', arrow: 'from' },
      { to: 'c', label: '', arrow: 'both', colour: 'rust' },
      { to: 'd', label: 'y' },
    ]);
  });

  it('writes a line break in the words of an association as \\n, and reads it back', () => {
    const element = everything().elements.find((e) => e.id === 'kinds')!;
    const label = 'one [two]\nthree \\n four \\';
    const [line] = writeProperties(element, {
      kindName: (id) => id,
      links: [{ from: 'kinds', to: 'x', label, arrow: 'to' }],
      numberingWord: (id) => id,
    }).filter((l) => l.startsWith(':LINKS:'));
    expect(line).toBe(String.raw`:LINKS:         [[id:x][one \[two\]\nthree \\n four \\]]{to}`);
    expect(readProperties([line]).links).toEqual([{ to: 'x', label, arrow: 'to' }]);
  });

  it('reads signs that open and never close without reading them over and over', () => {
    for (const [sign, size] of [
      ['[', 2000],
      ['[x ', 1000],
      ['*a /b _c +d [e ', 300],
      ['[[a][', 500],
    ] as const) {
      const bad = sign.repeat(size);
      expect(readBlocks(bad)).toEqual([p([t(bad)])]);
      // Read over and over, four times as many take sixteen times as long.
      // Work that grows with its size gives about 4, with the square of it 16; 10 leaves room for a machine under load.
      expect(growth((n) => readBlocks(sign.repeat(n)), size)).toBeLessThan(10);
    }
  });

  it('writes and reads a long text in good time', () => {
    const blocks: Block[] = [];
    for (let n = 0; n < 2000; n++)
      blocks.push(
        p(
          [
            t(`Paragraph ${n} with `),
            t('marks', { em: true }),
            t(' and [brackets] and a * star.'),
            br,
            t('A second line.'),
          ],
          n % 3 ? 'text' : 'line',
        ),
      );
    const text = writeBlocks(blocks);
    expect(readBlocks(text)).toEqual(normal(blocks));
    // In good time: four times as long a text takes about four times as long, not sixteen.
    expect(
      growth((n) => readBlocks(writeBlocks(blocks.slice(0, n))), blocks.length / 8),
    ).toBeLessThan(8);
  });

  it('reads what a file of before says was a clone as an element with its name', () => {
    const org = readProject(
      '* Sea\n** Tides\n:PROPERTIES:\n:ID: a\n:END:\nTwice a day.\n** Again\n:PROPERTIES:\n:ID: b\n:INCLUDE: a\n:END:\n',
    );
    expect(org.elements.slice(1).map((e) => [e.name, e.blocks.length])).toEqual([
      [[t('Sea')], 0],
      [[t('Tides')], 1],
      [[t('Again')], 0],
    ]);
  });
});

describe('captions in Org', () => {
  const image: Block = {
    kind: 'figure',
    id: 'a',
    file: '3f9ac2',
    extension: 'png',
    name: '',
    alt: '',
    width: 100,
  };
  const table: Block = {
    kind: 'table',
    id: 'b',
    rows: [[{ content: [p([t('Tiphys')])], colspan: 1, rowspan: 1, header: false }]],
    width: 0,
  };

  it('stand before the thing as Org has them, and any more of them as blocks', () => {
    expect(
      written([
        image,
        p([t('The hull')], 'caption'),
        p([t('Drawn by hand')], 'caption'),
        p([t('The first')], 'table-caption'),
        p([t('The crew')], 'table-caption'),
        table,
      ]),
    ).toBe(
      lines(
        '#+CAPTION: The hull',
        '#+NAME: fig:a',
        '#+ATTR_GLAUKOPIS: :width 100',
        '[[file:pictures/3f9ac2.png]]',
        '',
        '#+BEGIN_caption',
        'Drawn by hand',
        '#+END_caption',
        '',
        '#+BEGIN_table-caption',
        'The first',
        '#+END_table-caption',
        '',
        '#+CAPTION: The crew',
        '#+NAME: tab:b',
        '| Tiphys |',
      ),
    );
  });

  it('have what a list has for them in brackets, as Org has it, or where that cannot stand so, as said of a block', () => {
    const plain = [image, p([t('The hull'), br, t('of it')], 'caption', { short: 'Hull: [a]' })];
    const text = written(plain);
    expect(text).toContain('#+CAPTION[Hull: [a]]: The hull');
    expect(text).toContain('#+CAPTION: of it');
    expect(readBlocks(text)).toEqual(plain);
    const other = [image, p([t('The hull')], 'caption', { short: 'A ]: B' })];
    expect(written(other)).toContain('#+ATTR_GLAUKOPIS: :short');
    expect(readBlocks(written(other))).toEqual(other);
    // By hand, with nothing in the brackets.
    expect(readBlocks('#+CAPTION[ ]: Said of it\n[[file:pictures/3f9ac2.png]]')[1]).toEqual(
      p([t('Said of it')], 'caption'),
    );
  });

  it('are blocks where something is said of them, where they stand at the other side, and of a kind of the writer’s own', () => {
    const kinds: PassageKindRecord[] = [
      { id: 'k1', name: 'Plate', family: 'paragraph', basedOn: 'caption', order: 'a' },
    ];
    const text = written(
      [
        p([t('Over it')], 'caption'),
        image,
        p([t('Set in')], 'caption', { indent: 1 }),
        table,
        p([t('Under it')], 'table-caption'),
        image,
        p([t('Plate two')], 'k1'),
      ],
      { paragraphKinds: kinds },
    );
    expect(text).not.toContain('#+CAPTION');
    expect(text).toContain('#+BEGIN_plate');
  });

  it('are read with a formula of LaTeX, numbered or not', () => {
    const read = readBlocks(
      ['#+CAPTION: Said of it', '\\begin{equation}', 'x = 1', '\\end{equation}'].join('\n'),
    );
    expect(read).toEqual([
      { kind: 'equation', id: '', tex: 'x = 1' },
      p([t('Said of it')], 'caption'),
    ]);
  });
});
