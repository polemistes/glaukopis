/**
 * The breaks in search and replace: `\n` a break within a
 * paragraph, `\p` a paragraph break, found and made; paragraphs read as one
 * where `\p` is searched for; and the break within a paragraph drawn.
 */

import { DOMParser as PMParser, DOMSerializer } from 'prosemirror-model';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { bodySchema } from '$lib/project/model/schema';
import { HASH, cell, note, p, project, t } from '$lib/found/testing';
import { blocksHtml } from '$lib/figures/html';
import { linemark, pagebreak, paragraph, readBody } from '$lib/project/model/text';
import type { Block, Inline } from '$lib/api/text';
import { readProject, searchProject } from './everything';
import { Matcher, NO_OPTIONS, type SearchOptions } from './matching';
import { PARAGRAPH, bodyPassages, joined } from './passages';
import { positionOf, readBodyDoc } from './prosemirror';
import { readBodyY, replaceAll, type Replacing } from './replacing';
import { Texts, search, type Match } from './searching';

let views: EditorView[] = [];

function editor(fragment: Y.XmlFragment): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const view = new EditorView(place, {
    state: EditorState.create({ schema: bodySchema, plugins: [ySyncPlugin(fragment)] }),
  });
  views.push(view);
  return view;
}

afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

const options = (change: Partial<SearchOptions> = {}): SearchOptions => ({
  ...NO_OPTIONS,
  ...change,
});

function matcher(words: string, change: Partial<SearchOptions> = { regex: true }): Matcher {
  const made = Matcher.make(words, options(change));
  if (!made || 'error' in made) throw new Error(`no matcher: ${made && made.error}`);
  return made.matcher;
}

const found = (words: string, text: string, change?: Partial<SearchOptions>) =>
  matcher(words, change)
    .find(text)
    .map((h) => text.slice(h.start, h.end));

/** What is to be replaced, of all that is found, as the search of a text makes it. */
function replacing(all: Match[], m: Matcher, words: string, texts: Texts): Replacing[] {
  return all.map((x) => {
    const read = texts.of(x.element)!;
    const passage = x.part === 'title' ? read.title : read.body[x.passage];
    return {
      element: x.element,
      part: x.part,
      passage: x.passage,
      start: x.start,
      end: x.end,
      ...(x.last !== undefined ? { last: x.last } : {}),
      found: x.text,
      text: m.replacement(x.joined ?? passage.text, x.hit, words),
    };
  });
}

/** Searches the elements of a project, and replaces all that is found. */
function replaceIn(
  pr: ReturnType<typeof project>['pr'],
  elements: string[],
  words: string,
  by: string,
): number {
  const texts = new Texts(pr);
  const m = matcher(words);
  return replaceAll(pr, replacing(search(texts, elements, m), m, by, texts));
}

/** A paragraph of a kind. */
const kind = (name: string, ...content: Inline[]): Block => paragraph(content, name);

/** Whether the editor's schema is that of the shape of now, with line marks: what writes texts anew needs it. */
const NEW_SCHEMA = !!bodySchema.nodes.linemark;

describe('the two breaks in a regular expression', () => {
  it('finds a paragraph break by \\p, and a break within a paragraph by \\n', () => {
    const text = `The end.${PARAGRAPH}Next\nline`;
    expect(found('end\\.\\pNext', text)).toEqual([`end.${PARAGRAPH}Next`]);
    expect(found('Next\\nline', text)).toEqual(['Next\nline']);
    expect(found('\\n', text)).toEqual(['\n']);
    expect(matcher('a\\pb').acrossParagraphs).toBe(true);
    expect(matcher('a\\nb').acrossParagraphs).toBe(false);
  });

  it('finds a tab by \\t, and puts one in', () => {
    expect(found('p\\t9', 'soup\t90 and soup 90')).toEqual(['p\t9']);
    const hit = matcher(' (\\d+)').find('soup 90')[0];
    expect(matcher(' (\\d+)').replacement('soup 90', hit, '\\t$1')).toBe('\t90');
  });

  it('keeps \\p{…}, the classes of Unicode, and an escaped backslash', () => {
    expect(found('\\p{Lu}', 'aBc', { regex: true, caseSensitive: true })).toEqual(['B']);
    expect(matcher('\\p{L}+').acrossParagraphs).toBe(false);
    expect(found('\\\\p', 'a\\pb')).toEqual(['\\p']);
    expect(matcher('\\\\p').acrossParagraphs).toBe(false);
    expect(found('[\\p]', `a${PARAGRAPH}b`)).toEqual([PARAGRAPH]);
  });

  it('takes \\p as it is written in plain words', () => {
    expect(found('a\\pb', 'a\\pb', {})).toEqual(['a\\pb']);
    expect(matcher('a\\pb', {}).acrossParagraphs).toBe(false);
  });

  it('keeps ^ and $ the beginning and the end of a paragraph where paragraphs are read as one', () => {
    const text = `one two${PARAGRAPH}three four`;
    expect(found('^\\w+|\\w+$', text)).toEqual(['one', 'four']);
    expect(found('(^\\w+|\\w+$)|\\p', text)).toEqual(['one', 'two', PARAGRAPH, 'three', 'four']);
    // Not within a class.
    expect(found('[^x]\\p', text)).toEqual([`o${PARAGRAPH}`]);
  });

  it('puts breaks and a backslash in what replaces', () => {
    const m = matcher('(\\w+) (\\w+)');
    const text = 'wrath sing';
    const [hit] = m.find(text);
    expect(m.replacement(text, hit, '$1\\n$2')).toBe('wrath\nsing');
    expect(m.replacement(text, hit, '$1\\p$2')).toBe(`wrath${PARAGRAPH}sing`);
    expect(m.replacement(text, hit, '$1\\\\$2')).toBe('wrath\\sing');
    expect(m.replacement(text, hit, '\\q')).toBe('\\q');
    // Plain words are put as they are.
    expect(matcher('wrath', {}).replacement(text, hit, 'a\\pb')).toBe('a\\pb');
  });
});

/** A text of paragraphs, a note, a figure, a table and an equation. */
const text: Block[] = [
  p(t('The first'), note(t('A note ends.')), t(' ends.')),
  p(t('Second begins.')),
  {
    kind: 'figure',
    id: 'f1',
    file: HASH,
    extension: 'png',
    name: 'shield.png',
    alt: '',
    width: 100,
  },
  paragraph([t('Said of it.')], 'caption'),
  p(t('Third.')),
  paragraph([t('Said of the table.')], 'table-caption'),
  {
    kind: 'table',
    id: 't1',
    rows: [[cell(t('Cell one.')), cell(t('Cell two.'))]],
    width: 0,
  },
  { kind: 'equation', id: 'e1', tex: 'E = mc^2' },
  p(t('Last.')),
];

describe('paragraphs read as one', () => {
  it('are the lines that follow one another, parted by an image, without the note, the cells or an equation', () => {
    const passages = bodyPassages(text);
    expect(passages.filter((x) => x.apart).map((x) => x.text)).toEqual(['Cell one.', 'Cell two.']);
    expect(joined(passages).map((j) => j.text)).toEqual([
      `The first￼ ends.${PARAGRAPH}Second begins.`,
      'A note ends.',
      `Said of it.${PARAGRAPH}Third.${PARAGRAPH}Said of the table.`,
      'Cell one.',
      'Cell two.',
      '',
      'Last.',
    ]);
  });

  it('part at the sides of a parallel text, read from blocks, from the project and from an editor alike', () => {
    const parallel: Block[] = [
      p(t('Before.')),
      {
        kind: 'parallel',
        left: [p(t('Left one.')), p(t('Left two.'))],
        right: [p(t('Right one.'))],
      },
      p(t('After.')),
      p(t('Last.')),
    ];
    const runs = [
      'Before.',
      `Left one.${PARAGRAPH}Left two.`,
      'Right one.',
      `After.${PARAGRAPH}Last.`,
    ];
    expect(joined(bodyPassages(parallel)).map((j) => j.text)).toEqual(runs);
    const { pr, elements } = project(parallel);
    const fragment = pr.fragment(elements[0], 'body')!;
    const view = editor(fragment);
    expect(joined(readBodyDoc(view.state.doc, null).passages).map((j) => j.text)).toEqual(runs);
    // Nothing is found from one side into the other.
    expect(search(new Texts(pr), elements, matcher('two\\.\\pRight'))).toEqual([]);
    expect(search(new Texts(pr), elements, matcher('one\\.\\pLeft')).length).toBe(1);
  });

  it('part at a break of the page or of the column, which stays where paragraphs are replaced', () => {
    const { pr, elements } = project([
      p(t('One.')),
      p(),
      p(),
      pagebreak(),
      p(t('Two.')),
      pagebreak('column'),
      p(t('Three.')),
    ]);
    const fragment = pr.fragment(elements[0], 'body')!;
    const runs = [`One.${PARAGRAPH}${PARAGRAPH}`, 'Two.', 'Three.'];
    expect(joined(bodyPassages(readBody(fragment))).map((j) => j.text)).toEqual(runs);
    expect(joined(readBodyY(fragment).passages).map((j) => j.text)).toEqual(runs);
    const { doc } = editor(fragment).state;
    expect(joined(readBodyDoc(doc, null).passages).map((j) => j.text)).toEqual(runs);
    expect(replaceIn(pr, elements, '\\p\\p', '\\p')).toBe(1);
    expect(readBody(fragment)).toEqual([
      p(t('One.')),
      p(),
      pagebreak(),
      p(t('Two.')),
      pagebreak('column'),
      p(t('Three.')),
    ]);
  });

  it('are searched where \\p is searched for, and found across', () => {
    const { pr, elements } = project(text);
    const texts = new Texts(pr);
    const all = search(texts, elements, matcher('\\.\\p\\w+'));
    expect(all.map((m) => [m.passage, m.start, m.last, m.end, m.text])).toEqual([
      [0, 15, 2, 6, `.${PARAGRAPH}Second`],
      [3, 10, 4, 5, `.${PARAGRAPH}Third`],
      [4, 5, 5, 4, `.${PARAGRAPH}Said`],
    ]);
    // Nothing is joined over an image, or to a cell, a note, the name or an equation.
    expect(search(texts, elements, matcher('\\p')).length).toBe(3);
    expect(search(texts, elements, matcher('begins\\.\\p'))).toEqual([]);
    expect(search(texts, elements, matcher('table\\.\\p'))).toEqual([]);
    expect(search(texts, elements, matcher('one\\.\\pCell'))).toEqual([]);
  });

  it('find what they found before where \\p is not searched for', () => {
    const { pr, elements } = project(text);
    const texts = new Texts(pr);
    const plain = search(texts, elements, matcher('\\w+\\.'));
    const byPlace = (a: (string | number)[], b: (string | number)[]) =>
      Number(a[0]) - Number(b[0]) || Number(a[1]) - Number(b[1]);
    expect(plain.map((m) => [m.passage, m.start, m.text]).sort(byPlace)).toEqual(
      bodyPassages(text).flatMap((x) =>
        [...x.text.matchAll(/\w+\./gu)].map((h) => [x.index, h.index, h[0]]),
      ),
    );
    expect(plain.every((m) => m.last === undefined && m.joined === undefined)).toBe(true);
    // Across, the same words are found in the same places, with the note where it stands.
    const across = search(texts, elements, matcher('\\w+\\.|\\pz'));
    expect(across.map((m) => [m.passage, m.start, m.text])).toEqual(
      plain.map((m) => [m.passage, m.start, m.text]),
    );
  });

  it('keep to the selection', () => {
    const { pr, elements } = project([p(t('a.')), p(t('b.')), p(t('c.'))]);
    const texts = new Texts(pr);
    const scope = {
      element: elements[0],
      part: 'body' as const,
      from: { passage: 1, offset: 0 },
      to: { passage: 2, offset: 2 },
    };
    expect(search(texts, elements, matcher('\\.\\p\\w'), { scope }).map((m) => m.text)).toEqual([
      `.${PARAGRAPH}c`,
    ]);
  });

  it('are found again across paragraphs where an editor holds them', () => {
    const { pr, elements } = project(text);
    const view = editor(pr.fragment(elements[0], 'body')!);
    const [m] = search(new Texts(pr), elements, matcher('ends\\.\\pSecond'));
    const read = readBodyDoc(view.state.doc, null);
    const from = positionOf(read, m.passage, m.start);
    const to = positionOf(read, m.last!, m.end, true);
    expect(view.state.doc.textBetween(from, to, '|')).toBe('ends.|Second');
  });
});

describe('replacing with breaks', () => {
  it('makes a break within the paragraph of \\n, without an editor and with one', () => {
    for (const open of [false, true]) {
      const { pr, elements } = project([
        p(t('Sing, '), t('goddess', { em: {} }), t(', the wrath')),
      ]);
      const view = open ? editor(pr.fragment(elements[0], 'body')!) : null;
      expect(replaceIn(pr, elements, ', the', ',\\nthe')).toBe(1);
      expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([
        p(t('Sing, '), t('goddess', { em: {} }), t(','), { kind: 'break' }, t('the wrath')),
      ]);
      if (view) expect(view.state.doc.firstChild?.child(3).type.name).toBe('hard_break');
    }
  });

  it.skipIf(!NEW_SCHEMA)('splits the paragraph at \\p, the new one of the same kind', () => {
    for (const open of [false, true]) {
      const { pr, elements } = project([
        p(t('First.')),
        kind('epigraph', t('Sing. Goddess.')),
        p(t('Last.')),
      ]);
      const view = open ? editor(pr.fragment(elements[0], 'body')!) : null;
      expect(replaceIn(pr, elements, '(Sing\\.) ', '$1\\p')).toBe(1);
      // Two of the kind stand where the one stood.
      expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([
        p(t('First.')),
        paragraph([t('Sing.')], 'epigraph'),
        paragraph([t('Goddess.')], 'epigraph'),
        p(t('Last.')),
      ]);
      if (view) expect(view.state.doc.childCount).toBe(4);
    }
  });

  it.skipIf(!NEW_SCHEMA)(
    'joins the paragraphs a match ran across, the first keeping its kind',
    () => {
      for (const open of [false, true]) {
        const { pr, elements } = project([
          kind('epigraph', t('Sing, '), t('goddess', { em: {} })),
          p(t('the wrath.')),
          p(t('Other.')),
        ]);
        const view = open ? editor(pr.fragment(elements[0], 'body')!) : null;
        expect(replaceIn(pr, elements, 'goddess\\pthe', 'goddess, the')).toBe(1);
        expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([
          kind('epigraph', t('Sing, '), t('goddess, the', { em: {} }), t(' wrath.')),
          p(t('Other.')),
        ]);
        if (view) expect(view.state.doc.childCount).toBe(2);
      }
    },
  );

  it('takes away empty paragraphs, and all of it is one step of undo', () => {
    const { pr, elements } = project([p(t('One.')), p(), p(), p(t('Two.')), p(t('Three.'))]);
    pr.checkpoint();
    const before = readBody(pr.fragment(elements[0], 'body')!);
    expect(replaceIn(pr, elements, '\\p(\\p)+', '\\p')).toBe(1);
    expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([
      p(t('One.')),
      p(t('Two.')),
      p(t('Three.')),
    ]);
    pr.undo();
    expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual(before);
  });

  it('says where a numbering is started and stopped at one part alone of a paragraph that it divides', () => {
    const turned = (numberings: NonNullable<Extract<Block, { kind: 'paragraph' }>['numberings']>) =>
      ({ indent: 0, numberings }) as const;
    const divided = (numberings: Parameters<typeof turned>[0]) => {
      const { pr, elements } = project([
        paragraph([t('One; two; three.')], 'text', turned(numberings)),
      ]);
      expect(replaceIn(pr, elements, '; ', '.\\p')).toBe(2);
      return readBody(pr.fragment(elements[0], 'body')!);
    };
    // What is said from it on stays with its first words, and what is said for after it with its last.
    expect(divided({ L: { from: true } })).toEqual([
      paragraph([t('One.')], 'text', turned({ L: { from: true } })),
      p(t('two.')),
      p(t('three.')),
    ]);
    expect(divided({ L: { from: true, after: false }, M: { after: true } })).toEqual([
      paragraph([t('One.')], 'text', turned({ L: { from: true } })),
      p(t('two.')),
      paragraph([t('three.')], 'text', turned({ L: { after: false }, M: { after: true } })),
    ]);
  });

  it.skipIf(!NEW_SCHEMA)(
    'keeps the kind of the paragraph after, and the mark of its first line, where a paragraph break stands there still',
    () => {
      const verse = paragraph([linemark({ number: '12', margin: 'ia.' }), t('Two.')], 'line', {
        indent: 1,
        numberings: { L: { from: true } },
      });
      const replaced = (blocks: Block[], words: string, by: string) => {
        const { pr, elements } = project(blocks);
        expect(replaceIn(pr, elements, words, by)).toBeGreaterThan(0);
        return readBody(pr.fragment(elements[0], 'body')!);
      };
      expect(replaced([p(t('One.')), p(), verse], '\\p(\\p)+', '\\p')).toEqual([
        p(t('One.')),
        verse,
      ]);
      expect(replaced([p(), p(), verse], '^\\p', '')).toEqual([verse]);
      expect(
        replaced(
          [kind('epigraph', t('One. ')), kind('item', t(' ')), kind('quote', t(' Two.'))],
          ' *\\p *',
          '\\p',
        ),
      ).toEqual([kind('epigraph', t('One.')), kind('item'), kind('quote', t('Two.'))]);
      // A paragraph that is new between the two is of the kind of the first.
      expect(replaced([kind('item', t('One.')), verse], '\\p', '\\pAnd\\p')).toEqual([
        kind('item', t('One.')),
        kind('item', t('And')),
        verse,
      ]);
      // Joined, the line it began is no more.
      expect(replaced([p(t('One.')), verse], '\\p', ' ')).toEqual([p(t('One. Two.'))]);
      expect(replaced([p(t('One.')), kind('line', linemark({ number: '9' }))], '\\p', '')).toEqual([
        p(t('One.')),
      ]);
    },
  );

  it('keeps the numbers at places where paragraphs are joined and split', () => {
    const mark = (number: string): Inline => ({
      kind: 'place',
      numbering: 'V',
      said: { number },
    });
    const { pr, elements } = project([
      p(mark('327a'), t('I went down'), mark('b')),
      p(mark('c')),
      p(mark('d'), t('to the '), mark('e'), t('Piraeus.')),
    ]);
    const read = () => readBody(pr.fragment(elements[0], 'body')!);
    expect(replaceIn(pr, elements, '\\p\\p', ' ')).toBe(1);
    const joined = [mark('327a'), t('I went down'), mark('b'), t(' '), mark('c')];
    expect(read()).toEqual([p(...joined, mark('d'), t('to the '), mark('e'), t('Piraeus.'))]);
    expect(replaceIn(pr, elements, 'the Piraeus', 'the\\pharbour')).toBe(1);
    expect(read()).toEqual([p(...joined, mark('d'), t('to the')), p(mark('e'), t('harbour.'))]);
  });

  it('replaces in a note, where a paragraph break is a break within the line', () => {
    const { pr, elements } = project(text);
    expect(replaceIn(pr, elements, 'A note ends\\.', '$&\\pMore.')).toBe(1);
    const after = readBody(pr.fragment(elements[0], 'body')!);
    expect(after[0]).toEqual(
      p(t('The first'), note(t('A note ends.'), { kind: 'break' }, t('More.')), t(' ends.')),
    );
    expect(after.length).toBe(text.length);
  });

  it('replaces the others of a text with those that make breaks', () => {
    const { pr, elements } = project([p(t('x-y')), p(t('z-w'))]);
    expect(replaceIn(pr, elements, 'y|z|-', '_')).toBe(4);
    expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([p(t('x__')), p(t('__w'))]);
    expect(replaceIn(pr, elements, '_\\p_|x', '\\n')).toBe(2);
    expect(readBody(pr.fragment(elements[0], 'body')!)).toEqual([
      p({ kind: 'break' }, t('_'), { kind: 'break' }, t('_w')),
    ]);
  });

  it('puts a space for a break in a name', () => {
    const { pr, elements } = project([p(t('x'))]);
    expect(replaceIn(pr, [elements[0]], 'Part ', 'Part\\p')).toBe(1);
    expect(pr.node(elements[0])?.title).toBe('Part 1');
  });
});

describe('the search through everything with \\p', () => {
  it('finds across paragraphs, and shows a ¶ where the paragraph broke', () => {
    const { pr, elements } = project(text);
    const read = readProject('p1', 'Wrath', Y.encodeStateAsUpdate(pr.doc), []);
    const result = searchProject(read, 'ends\\.\\pSecond', options({ regex: true }));
    if (!result || 'error' in result) throw new Error('nothing found');
    expect(result.count).toBe(1);
    expect(result.found[0]).toMatchObject({
      element: elements[0],
      passage: 0,
      start: 11,
      before: 'The first ',
      text: 'ends. ¶ Second',
      after: ' begins.',
    });
  });
});

describe('the break within a paragraph, drawn', () => {
  it('is a break the style sheet draws a sign for, and is read from what is pasted as one', () => {
    const doc = bodySchema.node('doc', null, [
      bodySchema.node('paragraph', null, [
        bodySchema.text('a'),
        bodySchema.nodes.hard_break.create(),
        bodySchema.text('b'),
      ]),
    ]);
    const dom = DOMSerializer.fromSchema(bodySchema).serializeFragment(doc.content);
    const box = document.createElement('div');
    box.append(dom);
    expect(box.innerHTML).toBe('<p>a<span class="hard-break"><br></span>b</p>');
    // No sign in the text: it is the style sheet's.
    expect(box.textContent).toBe('ab');
    for (const html of [box.innerHTML, '<p>a<br>b</p>']) {
      const from = document.createElement('div');
      from.innerHTML = html;
      const parsed = PMParser.fromSchema(bodySchema).parse(from);
      expect(parsed.eq(doc)).toBe(true);
    }
    expect(blocksHtml([p(t('a'), { kind: 'break' }, t('b'))])).toBe(
      '<p>a<span class="hard-break"><br></span>b</p>',
    );
  });
});
