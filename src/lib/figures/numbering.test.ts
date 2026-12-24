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
import { readBody } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import type { DesignNumbers, NumbersAsked, Written } from '$lib/api/design';
import { outlineDocument } from '$lib/project/model/document';

/** What was asked of the core, which tells the numbers; here it counts what it is sent one by one. */
const asked: NumbersAsked[] = [];
vi.mock('$lib/api/design', () => ({
  designNumbers: async (said: NumbersAsked) => {
    asked.push(said);
    return tell(said.document);
  },
}));

const { captionLabel, formsOf, numbering, numbersOf, pointerText, sameNumbers } =
  await import('./numbering.svelte');

const written = (whole: string, number: string): Written => ({
  whole,
  called: whole.replace(/\.$/, ''),
  number,
});

/** Figures 1, 2, 3 and formulas by themselves, where one says no other; and the first level of sections as chapters. */
function tell({ sections, parts }: NumbersAsked['document']): DesignNumbers {
  const told: DesignNumbers = { elements: {}, things: {}, fields: {}, is: {} };
  const counted = { figure: 0, table: 0, equation: 0, chapter: 0 };
  for (const section of [...sections, ...parts.flatMap((part) => part.sections)]) {
    if (section.heading && section.level === 1)
      told.elements[section.element!] ??= written(
        `Chapter ${++counted.chapter}`,
        `${counted.chapter}`,
      );
    for (const block of section.blocks) {
      if (block.kind !== 'figure' && block.kind !== 'table' && block.kind !== 'equation') continue;
      if (told.things[block.id]) continue;
      const word = { figure: 'Figure', table: 'Table', equation: '' }[block.kind];
      if (block.label === '') told.things[block.id] = written(word, '');
      else {
        const n = `${++counted[block.kind]}`;
        told.things[block.id] = written(word ? `${word} ${n}.` : `(${n})`, n);
      }
    }
  }
  return told;
}

/** The numbers of a document as they are when the core has told them. */
const count = (p: Project, at: string) => numbersOf(p, at, tell(outlineDocument(p, at)));

const { paragraph, figure, equation, crossref, footnote } = bodySchema.nodes;
const HASH = (c: string) => c.repeat(64);

const fig = (id: string, file: string, said = '', label: string | null = null) =>
  figure.create(
    { id, file: HASH(file), extension: 'png', name: `${id}.png`, label },
    said ? bodySchema.text(said) : undefined,
  );
const eq = (id: string, tex: string, label: string | null = 'equation') =>
  equation.create({ id, tex, label });
const text = (words: string) => paragraph.create(null, bodySchema.text(words));

function write(p: Project, element: string, ...blocks: ReturnType<typeof text>[]) {
  p.transact(() =>
    prosemirrorToYXmlFragment(bodySchema.node('doc', null, blocks), p.fragment(element, 'body')!),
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
  write(p, a, text('Text.'), eq('q1', 'a = b'), fig('f1', 'b', 'A vase'), eq('q2', 'c = d', ''));
  write(p, a1, fig('f2', 'c', '', ''), eq('q3', 'e = f'), eq('q4', '  '));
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
      [top, 0, ['figure']],
      [a, 1, ['equation', 'figure', 'equation']],
      [a1, 2, ['figure', 'equation']],
      [b, 1, ['figure']],
    ]);
    expect(
      outline.sections[1].blocks.map((block) => [
        'id' in block ? block.id : '',
        'label' in block ? block.label : null,
      ]),
    ).toEqual([
      [`${a}#0`, 'equation'],
      [`${a}#1`, null],
      [`${a}#2`, ''],
    ]);
    // Neither a word written nor another name makes it another.
    const before = JSON.stringify(outline);
    write(p, b, fig('f3', 'd', 'Another shield'), text('After, and more.'));
    p.setTitle(b, 'The shield of Achilles');
    expect(JSON.stringify(outlineDocument(p, top))).toBe(before);
  });

  it('of an image that is called by the count in its caption stand where it is pointed to, and not before it', () => {
    const { p, top } = sample();
    const told = tell(outlineDocument(p, top));
    told.things[`${top}#0`] = { whole: '', called: 'Plate 1', number: '1', label: 'Plate' };
    const n = numbersOf(p, top, told);
    expect(n.within.get(top)?.figure).toEqual([null]);
    expect(pointerText(n.byId.get('f0'), 'full')).toBe('Plate\u00a01');
  });

  it('are those of each element, and of what stands in it, in the order of the document', () => {
    const { p, top, a, a1, b } = sample();
    const n = count(p, top);
    const called = (id: string) => n.byId.get(id)?.number ?? null;
    expect(['f0', 'f1', 'f2', 'f3'].map(called)).toEqual(['1', '2', null, '3']);
    expect(['q1', 'q2', 'q3'].map(called)).toEqual(['1', null, '2']);
    // One in which nothing is written is nothing.
    expect(n.byId.has('q4')).toBe(false);
    expect(n.within.get(a)?.figure.map((w) => w?.whole)).toEqual(['Figure 2.']);
    expect(n.within.get(a)?.equation.map((w) => w?.whole ?? null)).toEqual(['(1)', null]);
    expect(n.within.get(a1)?.figure).toEqual([null]);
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
    // Cloned into the document, it is counted where the clone stands.
    const clone = p.addChild(top, { title: 'Another, here' })!;
    expect(p.setInclude(clone, other)).toBe(true);
    const n = count(p, top);
    expect(['f3', 'g0', 'g1'].map((id) => n.byId.get(id)?.number)).toEqual(['3', '4', '5']);
    expect(n.byId.get('r1')?.number).toBe('3');
    expect(n.byId.get(clone)?.number).toBe('3');
    // And as the document is made, so it is counted.
    const sections = buildDocument(p, top).sections;
    const figures = sections.flatMap((s) =>
      s.blocks.flatMap((block) => (block.kind === 'figure' ? [block.id] : [])),
    );
    expect(figures).toEqual(['f0', 'f1', 'f2', 'f3', 'g0', 'g1']);
  });

  it('what stands twice is pointed to where it stands first', () => {
    const { p, top, b } = sample();
    write(p, b, fig('f1', 'z', 'A copy'), fig('f3', 'd', 'The shield'));
    const n = count(p, top);
    expect(n.byId.get('f1')).toMatchObject({ number: '2', words: 'A vase' });
    expect(n.within.get(b)?.figure.map((w) => w?.number)).toEqual(['3', '4']);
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
    expect(n.within.get(b)?.notes).toEqual({ notes: 4, placed: 2 });
    // Left out, an element's notes are not counted, and it has none before it.
    p.setExcluded(a, true);
    const m = count(p, top);
    expect(m.within.has(a)).toBe(false);
    expect(m.within.get(b)?.notes).toEqual({ notes: 2, placed: 0 });
    // A change of the notes is a change of the numbers.
    expect(sameNumbers(n, m)).toBe(false);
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

describe('what stands before what is said of a figure', () => {
  it('is its number as it is printed, and nothing where it has none', () => {
    expect(captionLabel(written('Figure 2.1.', '2.1'), true)).toBe('Figure\u00a02.1. ');
    expect(captionLabel(written('Figure 2.1.', '2.1'), false)).toBe('Figure\u00a02.1');
    expect(captionLabel(null, true)).toBe('');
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

  it('words point where the cursor is, and what is said of a figure may hold them', () => {
    const v = editor();
    v.dispatch(v.state.tr.insertText('See '));
    expect(insertCrossRef('f1')(v.state, v.dispatch)).toBe(true);
    expect(v.state.doc.firstChild!.lastChild!.type.name).toBe('crossref');
    expect(v.state.doc.firstChild!.lastChild!.attrs).toEqual({ target: 'f1', form: 'full' });
    expect(insertCrossRef('')(v.state, v.dispatch)).toBe(false);
    insertFigure({ hash: HASH('a'), extension: 'png', name: 'a.png' })(v.state, v.dispatch);
    expect(insertCrossRef('q1', 'number')(v.state, v.dispatch)).toBe(true);
    expect(insertCrossRef('q1', 'page')(v.state, v.dispatch)).toBe(true);
    expect(v.state.selection.$from.nodeBefore?.attrs).toEqual({ target: 'q1', form: 'page' });
    expect(v.state.selection.$from.parent.type.name).toBe('figure');
  });

  it('a figure begins with what its image shows, and with nothing said of it: that is the document’s', () => {
    const v = editor();
    insertFigure({
      hash: HASH('a'),
      extension: 'png',
      name: 'vase.png',
      alt: 'A large vase',
    })(v.state, v.dispatch);
    const made = v.state.doc.firstChild!;
    expect(made.type.name).toBe('figure');
    expect(made.textContent).toBe('');
    expect(made.attrs.alt).toBe('A large vase');
    // The cursor is at the end of it, where the writing goes on.
    expect(v.state.selection.from).toBe(made.nodeSize - 1);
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
