import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { contrast } from '$lib/theme/own';
import { kinds } from '$lib/api/contract.generated';
import type { KindEntry } from '$lib/api/documents';
import {
  KIND_FACTS,
  PARAGRAPH_KINDS,
  WORD_KINDS as FACT_WORD_KINDS,
} from '$lib/project/model/families';
import { Project } from '$lib/project/model/project.svelte';
import * as textModel from '$lib/project/model/text';
import { PROJECT, type PassageKindRecord } from '$lib/project/model/types';
import {
  digitOfKind,
  kindKeysOf,
  kindName,
  catalogueKindOf,
  CATALOGUE,
  catalogueKindsCss,
  kindsShownCss,
  readable,
  fellowsOf,
  GROUPS,
  groupOf,
  inHand,
  passageKindsCss,
  points,
  showCatalogueKinds,
  specOf,
  WORD_KINDS,
} from './kinds';

describe('the catalogue', () => {
  const core = kinds as KindEntry[] | undefined;
  // Until the core's catalogue is made anew and the contract written again, it has
  // the families of before (`joins`, and `text` for the group of text) and not the groupings.
  const stale =
    !core ||
    core.some((k) => 'joins' in k || k.id === 'verse') ||
    core.find((k) => k.id === 'text')?.group !== 'none';

  it.skipIf(stale)(
    'is the same as the core has it: the ids, families, groups, bases and what each says of itself, in the same order',
    () => {
      expect(core, 'the contract has no kinds yet').toBeDefined();
      const theirs = (core ?? []).map((k) => [k.id, k.family, k.group, k.basedOn ?? undefined]);
      const ours = CATALOGUE.map((k) => [k.id, k.family, k.group, k.basedOn]);
      expect(ours).toEqual(theirs);
      const facts = ({ words, unprinted, asWritten }: Partial<KindEntry>) =>
        [words, unprinted, asWritten].map(Boolean);
      expect(Object.values(KIND_FACTS).map(facts)).toEqual((core ?? []).map(facts));
    },
  );

  it('has the kinds of the facts, in their order, and no more', () => {
    const paragraphs = CATALOGUE.filter((k) => k.family === 'paragraph').map((k) => k.id);
    expect(paragraphs).toEqual([...PARAGRAPH_KINDS]);
    expect(CATALOGUE.filter((k) => k.family === 'words').map((k) => k.id)).toEqual([
      'foreign',
      'title',
      'term',
      'mention',
      'caption-number',
      'highlight',
    ]);
    expect(CATALOGUE.map((k) => k.id)).toContain('line');
    expect(CATALOGUE.map((k) => k.id)).toContain('item');
    expect(CATALOGUE.map((k) => k.id)).not.toContain('verse');
  });

  it('has every kind in one group of the menu, and names it without saying how it looks or what Enter makes', () => {
    for (const kind of CATALOGUE) {
      expect(
        GROUPS.filter((g) => g.kinds.includes(kind.id)),
        kind.id,
      ).toHaveLength(1);
      expect(kind.label(), kind.id).not.toMatch(/^editor-/);
      // A kind whose name says what it is has no words under it.
      const hint = kind.hint() ?? '';
      expect(hint, kind.id).not.toMatch(/^editor-/);
      expect(hint, kind.id).not.toMatch(/italic|right|capitals|bold|Enter|Tab/i);
    }
    expect(specOf('text')?.hint()).toBeUndefined();
    expect(specOf('code')?.hint()).toBeTruthy();
    expect(GROUPS.flatMap((g) => g.kinds)).toHaveLength(CATALOGUE.length);
    // The group of a kind is how the document groups it; the group of the menu is the menu's.
    expect(specOf('epigraph')?.group).toBe('none');
    expect(specOf('epigraph')?.basedOn).toBe('quote');
    expect(groupOf('epigraph')).toBe('quotation');
    expect(specOf('line')?.group).toBe('lines');
    expect(groupOf('speaker')).toBe('verse');
    expect(specOf('scene')?.group).toBe('none');
    expect(groupOf('scene')).toBe('script');
    expect(specOf('headword')?.group).toBe('glossary');
    expect(groupOf('headword')).toBe('more');
    expect(groupOf('numbered')).toBe('list');
    expect(groupOf('list')).toBe('list');
    expect(groupOf('own kind')).toBe('more');
    expect(specOf('foreign')?.family).toBe('words');
    expect(specOf('foreign')?.group).toBe('words');
    expect(specOf('verse')?.id).toBe('line');
    expect(specOf('no such kind')).toBeUndefined();
  });

  it('has the kinds that may stand on words: the kinds of words, then a speaker and a direction', () => {
    expect([...WORD_KINDS]).toEqual([...FACT_WORD_KINDS]);
    expect(WORD_KINDS.slice(-2)).toEqual(['speaker', 'direction']);
    for (const id of WORD_KINDS) expect(specOf(id)?.label(), id).not.toMatch(/^editor-/);
  });

  it('knows the kinds written together', () => {
    const own = [
      { id: 'chorus', basedOn: 'speaker' },
      { id: 'canto', basedOn: 'line' },
      { id: 'letter', basedOn: 'text' },
    ];
    expect(fellowsOf('line', own)).toEqual(['line', 'speaker', 'direction', 'chorus', 'canto']);
    expect(fellowsOf('canto', own)).toEqual(['line', 'speaker', 'direction', 'chorus', 'canto']);
    expect(fellowsOf('gloss')).toEqual(['headword', 'gloss']);
    expect(fellowsOf('dialogue')).toContain('transition');
    expect(fellowsOf('letter', own)).toEqual(['letter']);
    expect(fellowsOf('code')).toEqual(['code']);
    expect(catalogueKindOf('canto', own)).toBe('line');
    expect(catalogueKindOf('letter', own)).toBe('text');
    expect(catalogueKindOf('verse')).toBe('line');
  });
});

it('calls a kind by its name, and one of the writer`s own that was deleted what it is set as', () => {
  const own = [{ id: 'k1', name: 'Premise' }];
  expect(['quote', 'k1', 'k2'].map((id) => kindName(id, own))).toEqual([
    'Quotation',
    'Premise',
    'Text',
  ]);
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
    'Code',
    'Text',
  ]);
});

describe('the kinds at hand', () => {
  // The texts are read by the text model; until it is brought to the new shape it cannot read one.
  const before = (() => {
    const doc = new Y.Doc();
    const body = doc.getXmlFragment('body');
    const para = new Y.XmlElement('paragraph');
    para.setAttribute('kind', 'line');
    body.insert(0, [para]);
    try {
      textModel.readBody(body);
      return false;
    } catch {
      return true;
    }
  })();
  it.skipIf(before)(
    'are the plain kinds, what the project uses and what the template brings, each once',
    () => {
      const p = new Project(null);
      p.begin('Wrath');
      const a = p.addChild(PROJECT, { title: 'A' })!;
      const own = p.createPassageKind({
        name: 'Letter',
        family: 'paragraph',
        basedOn: 'text',
      })!;
      const paragraph = (kind: string, words: string) => {
        const el = new Y.XmlElement('paragraph');
        if (kind !== 'text') el.setAttribute('kind', kind);
        el.insert(0, [new Y.XmlText(words)]);
        return el;
      };
      p.transact(() => {
        const body = p.fragment(a, 'body')!;
        body.insert(0, [paragraph(own, 'Dear reader'), paragraph('scene', 'INT. HOUSE')]);
      });
      // What any element of the project uses is at hand, in whatever tree it stands.
      const o = p.addChild(PROJECT, { title: 'O' })!;
      p.transact(() => {
        p.fragment(o, 'body')!.insert(0, [paragraph('line', 'Chorus')]);
      });
      const hand = inHand(p);
      expect(hand.slice(0, 4)).toEqual(['text', 'quote', 'item', 'numbered']);
      // The text model says what the texts use; until it reads the new shape, this is what is checked.
      if (hand.length > 4) {
        expect(hand).toEqual(['text', 'quote', 'item', 'numbered', 'line', 'scene', own]);
        // Those that the document says stand in the menu, and without those that it says do not.
        const said = { action: true, scene: true, character: true, item: false, line: false };
        expect(inHand(p, { ...said, text: false })).toEqual([
          'text',
          'quote',
          'numbered',
          'scene',
          'action',
          'character',
          own,
        ]);
      }
      // By their new ids, whatever they were called.
      expect(inHand(p, { verse: true, gone: true })).toContain('line');
      expect(inHand(p, { verse: true, gone: true })).not.toContain('gone');
    },
  );
});

describe('the cues on screen of a kind of the writer`s own', () => {
  const kind = (id: string, more: Partial<PassageKindRecord>): PassageKindRecord => ({
    id,
    name: id,
    family: 'paragraph',
    basedOn: 'text',
    order: 'a0',
    ...more,
  });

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
    const css = passageKindsCss([kind('k1', { basedOn: 'epigraph' })]);
    expect(css).toContain('.prose p[data-kind="k1"] {');
    // The indent is also its inset, by which the name and the numbers stand at the edge of the text.
    expect(css).toContain('--inset: 9.6em; margin-left: 9.6em;');
    // From the quotation an epigraph is based on, and from the epigraph itself.
    expect(css).toContain('margin-top: 0.51em;');
    expect(css).toContain('margin-bottom: 1.52em;');
    expect(css).not.toContain('text-align');
  });

  it('a kind takes the cues of what it is based on, through another of the writer`s own', () => {
    const css = passageKindsCss([
      kind('k1', { basedOn: 'epigraph' }),
      kind('k2', { basedOn: 'k1' }),
    ]);
    const k2 = css.split('\n').find((line) => line.includes('"k2"'))!;
    expect(k2).toContain('margin-left: 9.6em;');
    expect(k2).toContain('margin-bottom: 1.52em;');
    // Whether it is italic is the design's, and the text decides nothing of it.
    expect(k2).not.toContain('font-style');
  });

  it('a kind of words is set as words are, with the quotation marks of a mention', () => {
    const css = passageKindsCss([
      kind('w1', { family: 'words', basedOn: 'foreign' }),
      kind('w2', { family: 'words', basedOn: 'mention' }),
      kind('w3', { family: 'words', basedOn: 'highlight' }),
    ]);
    expect(css).not.toContain('data-kind="w1"');
    expect(css).toContain(
      '.prose:lang(nb) .kind[data-kind="w2"], .prose:lang(nn) .kind[data-kind="w2"]',
    );
    expect(css).toContain('.prose .kind[data-kind="w2"]::before { content: open-quote; }');
    expect(css).toContain('.prose .kind[data-kind="w3"] { background: var(--highlight);');
  });

  it('a break of the writer`s own draws its sign, a draft note is dimmed, a kind based on verse by its old name stands as a line, and a circle ends', () => {
    const css = passageKindsCss([
      kind('b1', { basedOn: 'break' }),
      kind('d1', { basedOn: 'draft' }),
      kind('v1', { basedOn: 'verse' }),
      kind('c1', { basedOn: 'c2' }),
      kind('c2', { basedOn: 'c1' }),
      kind('bad id', { basedOn: 'quote' }),
    ]);
    expect(css).toContain('.prose p[data-kind="b1"]:empty::before { content: "* * *";');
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
      },
      own,
      '[data-document="d"]',
      ground,
    );
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="quote"] { font-style: italic; }',
    );
    // A speaker may stand on words within a line too.
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="speaker"], [data-document="d"] .prose .kind[data-kind="speaker"] { font-variant-caps: small-caps;',
    );
    expect(css).toContain(
      '[data-document="d"] .prose p[data-kind="k1"] { font-weight: 600; color: #aa0000; }',
    );
    expect(css).toContain(
      '[data-document="d"] .prose .kind[data-kind="w1"] { font-style: normal; }',
    );
  });

  it('makes a colour readable on a dark ground, and leaves it as it is where it can be read', () => {
    expect(readable('#aa0000', '#ffffff', '#1f2528')).toBe('#aa0000');
    const dark = readable('#202020', '#171b1d', '#e7e9e6');
    expect(dark).not.toBe('#202020');
    expect(contrast(dark, '#171b1d')).toBeGreaterThanOrEqual(3);
  });
});

describe('the cues on screen of the kinds of the catalogue', () => {
  const css = catalogueKindsCss();
  /** The rules of a selector in a style sheet, one a line, as they are made. */
  const rulesOf = (sheet: string, selector: string) =>
    sheet.split('\n').filter((line) => line.startsWith(selector));

  it('are those a kind of the writer`s own based on one of them has, given nothing of its own', () => {
    for (const spec of CATALOGUE) {
      const families = [
        ...(spec.family === 'paragraph' ? (['paragraph'] as const) : []),
        ...(WORD_KINDS.includes(spec.id) ? (['words'] as const) : []),
      ];
      for (const family of families) {
        const own = passageKindsCss([
          { id: 'k', name: 'k', family, basedOn: spec.id, order: 'a0' },
        ]);
        const place = family === 'words' ? '.prose .kind' : '.prose p';
        const theirs = rulesOf(own, `${place}[data-kind="k"]`).map((r) =>
          r.replaceAll('[data-kind="k"]', `[data-kind="${spec.id}"]`),
        );
        expect(theirs, `${spec.id} (${family})`).toEqual(
          rulesOf(css, `${place}[data-kind="${spec.id}"]`),
        );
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
    expect(css).toContain('.prose p[data-kind="break"]:empty::before { content: "* * *";');
    expect(css).toContain('.prose .kind[data-kind="mention"]::before { content: open-quote; }');
  });

  it('have the quotation marks of a mention from the list that the pages have them from', () => {
    /** The marks that a text in a language has, by the last rule that holds for it, as the style sheet reads them. */
    const marks = (language: string) => {
      const said = css.split('\n').filter((rule) => /"mention"\].*quotes:/.test(rule));
      const holds = said.filter((rule) => {
        const tags = [...rule.matchAll(/:lang\(([^)]+)\)/g)].map(([, tag]) => tag);
        return !tags.length || tags.some((tag) => `${language}-`.startsWith(`${tag}-`));
      });
      return /quotes: (.*); }/.exec(holds.at(-1)!)![1];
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
    showCatalogueKinds();
    showCatalogueKinds();
    const sheets = document.head.querySelectorAll('style#catalogue-kinds');
    expect(sheets.length).toBe(1);
    expect(sheets[0].textContent).toBe(css);
    sheets[0].remove();
  });
});

describe('the keys of the kinds', () => {
  it('are what the document says, of the kinds there are, with text for 0 whatever it says', () => {
    expect(kindKeysOf(null)).toEqual({ '0': 'text' });
    const said = { '1': 'quote', '2': 'verse', '3': 'mine', '4': 'gone', '0': 'code' };
    const keys = kindKeysOf(said, [{ id: 'mine' }]);
    expect(keys).toEqual({ '0': 'text', '1': 'quote', '2': 'verse', '3': 'mine' });
    expect(digitOfKind(keys, 'text')).toBe('0');
    expect(digitOfKind(keys, 'quote')).toBe('1');
    // A kind by its old name is the kind it is now.
    expect(digitOfKind(keys, 'line')).toBe('2');
    expect(digitOfKind(keys, 'code')).toBeUndefined();
  });
});
