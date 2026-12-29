import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { insertCrossRef, insertEquation, insertFigure } from '$lib/editor/base/commands';
import { bodyPlugins } from '$lib/editor/plugins';
import { bodySchema } from '$lib/project/model/schema';
import { buildDocument } from '$lib/project/model/document';
import { blocksHtml } from './html';
import { Project } from '$lib/project/model/project.svelte';
import { inlineText, readBody } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import type { DesignNumbers, NumbersAsked, Written } from '$lib/api/design';
import { outlineDocument } from '$lib/project/model/document';
import { giveKinds } from '$lib/document/typed';

/** What was asked of the core, which tells the numbers; here it counts what it is sent one by one. */
const asked: NumbersAsked[] = [];
vi.mock('$lib/api/design', () => ({
  designNumbers: async (said: NumbersAsked) => {
    asked.push(said);
    return tell(said.document);
  },
}));

const { formsOf, numbering, numbersOf, pointerText, sameNumbers } =
  await import('./numbering.svelte');

const written = (whole: string, number: string): Written => ({
  whole,
  called: whole.replace(/\.$/, ''),
  number,
});

/** The counts by what stands before them, each image and formula called by the one in its caption; and the first level of sections as chapters. */
function tell({ sections, parts }: NumbersAsked['document']): DesignNumbers {
  const told: DesignNumbers = {
    elements: {},
    things: {},
    fields: {},
    is: {},
    notes: { at: 'foot', anew: [] },
    made: {},
  };
  const counted: Record<string, number> = { chapter: 0 };
  for (const section of [...sections, ...parts.flatMap((part) => part.sections)]) {
    if (section.heading && section.level === 1)
      told.elements[section.element!] ??= written(
        `Chapter ${++counted.chapter}`,
        `${counted.chapter}`,
      );
    let last = '';
    for (const block of section.blocks) {
      if (block.kind === 'figure' || block.kind === 'equation') {
        last = block.id;
        told.things[last] ??= written(block.kind === 'figure' ? 'Figure' : '', '');
      }
      if (block.kind !== 'paragraph') continue;
      const count = block.content.find((i) => i.kind === 'field' && i.says === 'count');
      if (count?.kind !== 'field' || told.things[count.id!]) continue;
      const before = inlineText(block.content.slice(0, block.content.indexOf(count)));
      const n = `${(counted[before] = (counted[before] ?? 0) + 1)}`;
      const called = `${before}${n}${before === '(' ? ')' : ''}`;
      told.things[count.id!] = { whole: n, called, number: n, label: before.trim() };
      told.things[last] = { whole: '', called, number: n, label: before.trim() };
    }
  }
  return told;
}

/** The numbers of a document as they are when the core has told them. */
const count = (p: Project, at: string) => numbersOf(p, at, tell(outlineDocument(p, at)));

const { paragraph, figure, equation, crossref, footnote } = bodySchema.nodes;
const HASH = (c: string) => c.repeat(64);

const number = () => bodySchema.nodes.field.create({ says: 'count' });
/** An image with a caption, *Figure 1. A map*, unless it is said to have none. */
const fig = (id: string, file: string, said: string | null = '') => [
  figure.create({ id, file: HASH(file), extension: 'png', name: `${id}.png` }),
  ...(said === null
    ? []
    : [
        paragraph.create({ kind: 'caption' }, [
          bodySchema.text('Figure '),
          number(),
          bodySchema.text(`. ${said}`),
        ]),
      ]),
];
/** A formula with its number at the side, unless it is said to have none. */
const eq = (id: string, tex: string, numbered = true) => [
  equation.create({ id, tex }),
  ...(numbered
    ? [
        paragraph.create({ kind: 'caption' }, [
          bodySchema.text('('),
          number(),
          bodySchema.text(')'),
        ]),
      ]
    : []),
];
const text = (words: string) => paragraph.create(null, bodySchema.text(words));

type Part = ReturnType<typeof text>;
function write(p: Project, element: string, ...blocks: (Part | Part[])[]) {
  p.transact(() =>
    prosemirrorToYXmlFragment(
      bodySchema.node('doc', null, blocks.flat()),
      p.fragment(element, 'body')!,
    ),
  );
}

const NONE = { notes: 0, placed: 0 };

/** A tree under the project, of two parts, the first with a part under it. */
function sample() {
  const p = new Project(null);
  p.begin('Wrath');
  const top = p.addChild(PROJECT, { title: 'Wrath' })!;
  const a = p.addChild(top, { title: 'The word' })!;
  const a1 = p.addChild(a, { title: 'In Homer' })!;
  const b = p.addChild(top, { title: 'The shield' })!;
  write(p, top, text('Before the first part.'), fig('f0', 'a', 'A map'));
  write(p, a, text('Text.'), eq('q1', 'a = b'), fig('f1', 'b', 'A vase'), eq('q2', 'c = d', false));
  write(p, a1, fig('f2', 'c', null), eq('q3', 'e = f'), eq('q4', '  ', false));
  write(p, b, fig('f3', 'd', 'The shield'), text('After.'));
  return { p, top, a, a1, b };
}

describe('the numbers of a document', () => {
  it('are asked for with no text: the elements, whether each has a name, and what may be numbered', () => {
    const { p, top, a, a1, b } = sample();
    const outline = outlineDocument(p, top);
    const of = outline.sections.map((s) => [
      s.element,
      s.level,
      s.blocks.map((block) => block.kind),
    ]);
    expect(of).toEqual([
      [top, 0, ['figure', 'paragraph']],
      [a, 1, ['equation', 'paragraph', 'figure', 'paragraph', 'equation']],
      [a1, 2, ['figure', 'equation', 'paragraph']],
      [b, 1, ['figure', 'paragraph']],
    ]);
    // By what each is asked: the things and the counts, in the order of the text.
    expect(JSON.stringify(outline.sections[1].blocks).match(/(?<="id":"[^"]*#)\d/g)).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
    ]);
    // Neither a word written nor another name makes it another.
    const before = JSON.stringify(outline);
    write(p, b, fig('f3', 'd', 'Another shield'), text('After, and more.'));
    p.setTitle(b, 'The shield of Achilles');
    expect(JSON.stringify(outlineDocument(p, top))).toBe(before);
  });

  it('of an image are those of the count in its caption, which is told to be in one', () => {
    const { p, top, a } = sample();
    const own = (words: string) =>
      paragraph.create({ kind: 'plate' }, [bodySchema.text(words), number()]);
    write(p, a, own('Plate '), fig('f1', 'b', 'A vase'));
    const n = count(p, top);
    expect(n.within.get(a)?.count.map((w) => w?.whole)).toEqual(['1', '2']);
    expect(pointerText(n.byId.get('f1'), 'full')).toBe('Figure\u00a02');
    const counts = n.all.filter((one) => one.kind === 'count' && one.element === a);
    // What is counted after an image and is no caption of it stands by itself.
    expect(counts.map((one) => [one.called, one.inCaption])).toEqual([
      ['Plate\u00a01', undefined],
      ['Figure\u00a02', true],
    ]);
  });

  it('are those of each element, and of what stands in it, in the order of the document', () => {
    const { p, top, a, a1, b } = sample();
    const n = count(p, top);
    const called = (id: string) => n.byId.get(id)?.number ?? null;
    expect(['f0', 'f1', 'f2', 'f3'].map(called)).toEqual(['1', '2', null, '3']);
    expect(['q1', 'q2', 'q3'].map(called)).toEqual(['1', null, '2']);
    // One in which nothing is written is nothing.
    expect(n.byId.has('q4')).toBe(false);
    expect(n.within.get(a)?.count.map((w) => w?.whole)).toEqual(['1', '2']);
    expect(n.within.get(a1)?.count.map((w) => w?.whole)).toEqual(['2']);
    expect(n.byId.get('f1')).toMatchObject({ kind: 'figure', words: 'A vase', element: a });
    expect(n.byId.get('f1')?.file).toBe(HASH('b'));
    expect(n.byId.get('q1')).toMatchObject({ kind: 'equation', words: 'a = b' });
    expect(n.byId.get(a1)).toMatchObject({ kind: 'part', number: null, words: 'In Homer' });
    expect(n.byId.has(top)).toBe(false);
    expect([a, a1, b].map((id) => n.byId.get(id)?.number)).toEqual(['1', null, '2']);
    // Until it has been told, nothing has a number, and is called what such things are.
    const not = numbersOf(p, top, undefined, 'nb');
    expect(not.byId.get('f1')).toMatchObject({ number: null, called: 'Figur' });
  });

  it('pass over what is not part of the document', () => {
    const { p, top, a, a1, b } = sample();
    p.setExcluded(a, true);
    const n = count(p, top);
    expect(n.byId.has('f1')).toBe(false);
    expect(n.byId.has('f2')).toBe(false);
    expect(n.within.has(a1)).toBe(false);
    expect(n.byId.get('f3')?.number).toBe('2');
    expect(n.byId.get(b)?.number).toBe('1');
    // A tree beside it under the project is no part of its document, though of the project's.
    const beside = p.addChild(PROJECT, { title: 'A thought' })!;
    write(p, beside, fig('f9', 'e', 'Beside'));
    expect(count(p, top).byId.has('f9')).toBe(false);
    expect(count(p, PROJECT).byId.get('f9')?.number).toBe('3');
  });

  it('are those of the element the document is made of', () => {
    const { p, top } = sample();
    const other = p.addChild(PROJECT, { title: 'Another' })!;
    const x = p.addChild(other, { title: 'From elsewhere' })!;
    write(p, other, fig('g0', 'e', 'At the top'));
    write(p, x, fig('g1', 'f', 'Elsewhere'), eq('r1', 'x = y'));
    expect(count(p, other).byId.get('g1')?.number).toBe('2');
    // Moved into the document, it is counted where it stands there.
    p.move([other], top);
    const n = count(p, top);
    expect(['f3', 'g0', 'g1'].map((id) => n.byId.get(id)?.number)).toEqual(['3', '4', '5']);
    expect(n.byId.get('r1')?.number).toBe('3');
    expect(n.byId.get(other)?.number).toBe('3');
    // And as the document is made, so it is counted.
    const sections = buildDocument(p, top).sections;
    const figures = sections.flatMap((s) =>
      s.blocks.flatMap((block) => (block.kind === 'figure' ? [block.id] : [])),
    );
    expect(figures).toEqual(['f0', 'f1', 'f2', 'f3', 'g0', 'g1']);
  });

  it('are of an appendix or a preface too, which stands in the document as a part of it', () => {
    const { p, top, a, b } = sample();
    p.setAs([b], 'appendix');
    p.setAs([a], 'preface');
    const told = tell(outlineDocument(p, top));
    told.elements[b] = written('Appendix A', 'A');
    const { all, byId } = numbersOf(p, top, told);
    expect(byId.get(b)).toMatchObject({ kind: 'part', number: 'A', words: 'The shield' });
    expect(pointerText(byId.get(b), 'full')).toBe('Appendix\u00a0A');
    expect(pointerText(byId.get(a), 'full')).toBe('The word');
    // Each stands before what is in it, and one without a name is not pointed to.
    expect(all.map((one) => one.id).filter((id) => id === b || id === 'f3')).toEqual([b, 'f3']);
    p.setTitle(b, '');
    expect(numbersOf(p, top, told).byId.has(b)).toBe(false);
  });

  it('are those of the first of two that have the same id', () => {
    const { p, top, b } = sample();
    write(p, b, fig('f1', 'z', 'A copy'), fig('f3', 'd', 'The shield'));
    const n = count(p, top);
    expect(n.byId.get('f1')).toMatchObject({ number: '2', words: 'A vase' });
    expect(n.within.get(b)?.count.map((w) => w?.number)).toEqual(['3', '4']);
  });
});

describe('what the program prints in an element', () => {
  it('is asked for with the names and the title where something prints them, and known by the element that says them', () => {
    const p = new Project(null);
    p.begin('Book');
    p.setDocument(PROJECT, { title: 'The sea' });
    const one = p.addChild(PROJECT, { title: 'Tides' })!;
    // Nothing prints them yet: what is written in a name changes no number.
    const plain = outlineDocument(p, PROJECT);
    expect([plain.title, inlineText(plain.sections[0].heading!)]).toEqual([undefined, '-']);
    const block = p.addChild(one, { title: 'Title block' })!;
    p.setAs([block], 'title-page');
    expect(outlineDocument(p, PROJECT).title).toBeDefined();
    const contents = p.addChild(PROJECT, { title: 'Contents', index: 0 })!;
    p.setAs([contents], 'contents');
    const [first] = outlineDocument(p, PROJECT).sections;
    expect(inlineText(first.heading!)).toBe('Tides');
    const told = tell(outlineDocument(p, PROJECT));
    const lines = [{ words: 'Tides', level: 1, element: one }];
    told.made = { [contents]: lines, [block]: [{ words: 'A. Scholar', level: 0 }], [one]: [] };
    const now = numbersOf(p, PROJECT, told);
    expect(now.made.get(contents)).toEqual({ lines, about: PROJECT });
    // That of a chapter is about the chapter.
    expect(now.made.get(block)!.about).toBe(one);
    expect(now.made.has(one)).toBe(false);
    expect(sameNumbers(now, numbersOf(p, PROJECT, { ...told, made: {} }))).toBe(false);
  });
});

describe('the notes of a document', () => {
  /** A paragraph with notes after its words, one for each place given: '' where the format has its notes. */
  const noted = (words: string, ...places: string[]) =>
    paragraph.create(null, [
      bodySchema.text(words),
      ...places.map((place) => footnote.create({ place }, bodySchema.text('A note.'))),
    ]);

  it('are counted through the document, those set to a place of their own by themselves', () => {
    const { p, top, a, a1, b } = sample();
    write(p, top, noted('Before.', '', ''));
    write(p, a, noted('Text.', '', 'end', ''));
    write(p, a1, noted('Deeper.', 'foot'));
    write(p, b, noted('After.', ''));
    const n = count(p, top);
    expect(n.within.get(top)?.notes).toEqual(NONE);
    expect(n.within.get(a)?.notes).toEqual({ notes: 2, placed: 0 });
    expect(n.within.get(a1)?.notes).toEqual({ notes: 4, placed: 1 });
    // That at the foot is as the others, which the design has there.
    expect(n.within.get(b)?.notes).toEqual({ notes: 5, placed: 1 });
    // Left out, an element's notes are not counted, and it has none before it.
    p.setExcluded(a, true);
    const m = count(p, top);
    expect(m.within.has(a)).toBe(false);
    expect(m.within.get(b)?.notes).toEqual({ notes: 2, placed: 0 });
    // A change of the notes is a change of the numbers.
    expect(sameNumbers(n, m)).toBe(false);
  });

  it('are counted anew where the pages count them anew, and those of the place that the design has are as the others', () => {
    const { p, top, a, a1, b } = sample();
    write(p, top, noted('Before.', ''));
    write(p, a, noted('Text.', '', 'end', 'foot'));
    write(p, a1, noted('Deeper.', ''));
    write(p, b, noted('After.', ''));
    const told = (at: 'foot' | 'end', ...anew: string[]) =>
      numbersOf(p, top, { ...tell(outlineDocument(p, top)), notes: { at, anew } });
    const n = told('foot', a, b);
    expect(n.within.get(a)?.notes).toEqual(NONE);
    expect(n.within.get(a1)?.notes).toEqual({ notes: 2, placed: 1 });
    expect(n.within.get(b)?.notes).toEqual(NONE);
    expect(told('end').within.get(b)?.notes).toEqual({ notes: 4, placed: 1 });
    expect([n.counted.at, told('end').counted.at]).toEqual(['foot', 'end']);
    expect(sameNumbers(n, told('foot', a))).toBe(false);
  });

  it('come after the citations before them where the reference style makes a note of each', () => {
    const { p, top, a, a1, b } = sample();
    giveKinds(p);
    const cite = () => bodySchema.nodes.citation.create({ items: [{ id: 'r1' }] });
    const cited = [bodySchema.text('Sung.'), cite(), cite(), footnote.create(null, cite())];
    // One in a draft note is on no page.
    write(p, a, paragraph.create(null, cited), paragraph.create({ kind: 'draft' }, cite()));
    const notes = (cited: boolean) => numbersOf(p, top, undefined, undefined, undefined, cited);
    expect(notes(true).within.get(a1)?.notes).toEqual({ notes: 3, placed: 0 });
    expect(notes(true).within.get(b)?.notes).toEqual({ notes: 3, placed: 0 });
    expect(notes(false).within.get(b)?.notes).toEqual({ notes: 1, placed: 0 });
  });
});

describe('what stands in a draft note', () => {
  it('cannot be referred to, and its notes are not counted', () => {
    const { p, top, a, b } = sample();
    giveKinds(p);
    const target = bodySchema.marks.target.create({ id: 'w1' });
    const drafted = [
      bodySchema.text('Plate '),
      bodySchema.nodes.field.create({ says: 'count', id: 'c1' }),
      footnote.create(null, bodySchema.text('A note.')),
      bodySchema.text('Here', [target]),
    ];
    const draft = (kind: string) => paragraph.create({ kind }, drafted);
    write(p, a, draft('text'));
    const n = count(p, top);
    expect(n.within.get(b)?.notes).toEqual({ notes: 1, placed: 0 });
    expect(n.byId.get('c1')?.number).toBe('1');
    expect(n.byId.get('w1')?.words).toBe('Here');
    write(p, a, draft('draft'));
    const told = tell(outlineDocument(p, top));
    // The core tells of nothing that stands there.
    delete told.things[`${a}#0`];
    const m = numbersOf(p, top, told);
    expect(m.within.get(b)?.notes).toEqual(NONE);
    expect(m.within.get(a)?.count).toEqual([null]);
    expect(m.all.filter((one) => one.id === 'c1' || one.id === 'w1')).toEqual([]);
  });
});

describe('words that point', () => {
  it('say what the document calls what they point to', () => {
    const { p, top, a, a1 } = sample();
    const n = count(p, top);
    const to = (id: string) => n.byId.get(id);
    expect(pointerText(to('f1'), 'full')).toBe('Figure\u00a02');
    expect(pointerText(to('f1'), 'number')).toBe('2');
    expect(pointerText(to('f2'), 'full')).toBe('Figure');
    expect(pointerText(to('q3'), 'full')).toBe('(2)');
    expect(pointerText(to('q3'), 'number')).toBe('2');
    expect(pointerText(to('q2'), 'full')).toBe('');
    expect(pointerText(to(a), 'full')).toBe('Chapter\u00a01');
    expect(pointerText(to(a), 'number')).toBe('1');
    expect(pointerText(to(a), 'name')).toBe('The word');
    expect(pointerText(to(a1), 'full')).toBe('In Homer');
    expect(pointerText(undefined, 'full')).toBe('');
    expect(formsOf('part', false).map((f) => f.form)).toEqual(['full', 'page']);
    expect(formsOf('part', true).map((f) => f.form)).toEqual(['full', 'name', 'page']);
    for (const kind of ['figure', 'table', 'equation'] as const)
      expect(formsOf(kind, true).map((f) => f.form)).toEqual(['full', 'number', 'page']);
  });

  it('are read from the text, and go into the document', () => {
    const { p, top, b } = sample();
    write(
      p,
      b,
      paragraph.create(null, [
        bodySchema.text('See '),
        crossref.create({ target: 'f1', form: 'full' }),
        bodySchema.text(' and '),
        crossref.create({ target: 'q1', form: 'number' }),
        crossref.create({ target: '' }),
      ]),
    );
    const blocks = readBody(p.fragment(b, 'body')!);
    expect(blocks[0]).toMatchObject({
      kind: 'paragraph',
      content: [
        { kind: 'text', text: 'See ' },
        { kind: 'crossref', target: 'f1', form: 'full' },
        { kind: 'text', text: ' and ' },
        { kind: 'crossref', target: 'q1', form: 'number' },
      ],
    });
    expect(blocksHtml(blocks)).toContain(
      '<span class="crossref" data-crossref="f1" data-form="full"></span>',
    );
    const last = buildDocument(p, top).sections.at(-1)!;
    expect(last.element).toBe(b);
    expect(JSON.stringify(last.blocks)).toContain(
      '"kind":"crossref","target":"q1","form":"number"',
    );
    // They are words, and are counted as one.
    expect(p.node(b)?.words).toBe(2 + 2);
  });
});

describe('what is pointed to by', () => {
  let view: EditorView | undefined;
  afterEach(() => {
    view?.destroy();
    view = undefined;
    document.body.innerHTML = '';
  });

  function editor() {
    const place = document.body.appendChild(document.createElement('div'));
    view = new EditorView(place, {
      state: EditorState.create({
        schema: bodySchema,
        plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
      }),
    });
    return view;
  }

  const ids = (v: EditorView) => {
    const out: string[] = [];
    v.state.doc.descendants((n) => {
      if (n.type.name === 'figure' || n.type.name === 'equation') out.push(n.attrs.id);
    });
    return out;
  };

  it('is given to figures and equations when they are made, and is their own', () => {
    const v = editor();
    insertFigure({ hash: HASH('a'), extension: 'png', name: 'a.png' })(v.state, v.dispatch);
    insertEquation(v.state, v.dispatch);
    const made = ids(v);
    expect(made).toHaveLength(2);
    expect(made.every((id) => /^[0-9A-Za-z]{12}$/.test(id))).toBe(true);
    expect(new Set(made).size).toBe(2);

    // One that is copied into the same text is another, and is pointed to by another id.
    const first = v.state.doc.firstChild!;
    v.dispatch(v.state.tr.insert(v.state.doc.content.size, first.copy(first.content)));
    const now = ids(v);
    expect(now).toHaveLength(3);
    expect(new Set(now).size).toBe(3);
    expect(now.slice(0, 2)).toEqual(made);

    // One that has none, as those made before there were any, is given one.
    v.dispatch(v.state.tr.insert(0, equation.create({ tex: 'a' })));
    expect(ids(v).every(Boolean)).toBe(true);
    expect(new Set(ids(v)).size).toBe(4);
  });

  it('words point where the cursor is', () => {
    const v = editor();
    v.dispatch(v.state.tr.insertText('See '));
    expect(insertCrossRef('f1')(v.state, v.dispatch)).toBe(true);
    expect(v.state.doc.firstChild!.lastChild!.type.name).toBe('crossref');
    expect(v.state.doc.firstChild!.lastChild!.attrs).toEqual({
      target: 'f1',
      form: 'full',
      numbering: null,
      marks: null,
    });
    expect(insertCrossRef('')(v.state, v.dispatch)).toBe(false);
    expect(insertCrossRef('q1', { form: 'page' })(v.state, v.dispatch)).toBe(true);
    expect(v.state.selection.$from.nodeBefore?.attrs).toEqual({
      target: 'q1',
      form: 'page',
      numbering: null,
      marks: null,
    });
  });

  it('a figure begins with what its image shows', () => {
    const v = editor();
    insertFigure({
      hash: HASH('a'),
      extension: 'png',
      name: 'vase.png',
      alt: 'A large vase',
    })(v.state, v.dispatch);
    const made = v.state.doc.firstChild!;
    expect(made.type.name).toBe('figure');
    expect(made.attrs.alt).toBe('A large vase');
    // The cursor is after it, where the writing goes on.
    expect(v.state.selection.from).toBe(made.nodeSize + 1);
  });
});

describe('the numbers as they are read', () => {
  /** The core has answered what it was asked, however soon after the last it was. */
  const answered = () => vi.waitFor(() => new Promise((done) => setTimeout(done, 200)));

  it('are worked out once for a change, however many read them, and asked for where another number may come of it', async () => {
    const { p, top, a, b } = sample();
    asked.length = 0;
    const nodes = vi.spyOn(p, 'node');
    const before = numbering.of(p, top);
    expect(before.byId.get('f3')?.number).toBeNull();
    const once = nodes.mock.calls.length;
    // Every figure, equation and pointer shown asks again: nothing is worked out again.
    for (let i = 0; i < 20; i++) expect(numbering.of(p, top)).toBe(before);
    expect(nodes.mock.calls.length).toBe(once);
    await answered();
    const first = numbering.of(p, top);
    expect(first.byId.get('f3')?.number).toBe('3');
    expect(asked).toHaveLength(1);

    // A word typed changes the record of its element; no number changes, and none is asked for.
    write(p, b, fig('f3', 'd', 'The shield'), text('After, and more.'));
    for (let i = 0; i < 20; i++) expect(numbering.of(p, top)).toBe(first);
    await answered();
    expect(numbering.of(p, top)).toBe(first);
    expect(asked).toHaveLength(1);

    // A figure put before the others changes them all.
    write(p, a, fig('f9', 'e', 'A new one'), text('Text.'), eq('q1', 'a = b'));
    numbering.of(p, top);
    await answered();
    const after = numbering.of(p, top);
    expect(after.byId.get('f9')?.number).toBe('2');
    expect(after.byId.get('f3')?.number).toBe('3');
    expect(numbering.of(p, top)).toBe(after);
    expect(asked).toHaveLength(2);
    // And what is said of the design is asked with.
    p.sayDesign(PROJECT, { 'styles/heading/numbered': true });
    numbering.of(p, top);
    await answered();
    expect(asked.at(-1)?.changes).toEqual([{ 'styles/heading/numbered': true }]);
  });

  it('tell two with the same numbers from two with different ones', () => {
    const { p, top, a } = sample();
    expect(sameNumbers(count(p, top), count(p, top))).toBe(true);
    expect(sameNumbers(count(p, top), numbersOf(p, top))).toBe(false);
    expect(sameNumbers(count(p, top), count(p, a))).toBe(false);
  });
});
