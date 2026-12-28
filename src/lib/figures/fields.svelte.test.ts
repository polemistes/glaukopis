import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanType } from '$lib/project/model/changing/held-types';
import type { Block, Inline } from '$lib/api/text';
import type { DesignNumbers, NumbersAsked } from '$lib/api/design';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { inlineText, paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { bodySchema } from '$lib/project/model/schema';

/** What was asked of the core, which says what fields say; here it knows the title, the names of sections and what stands before a count. */
const asked: NumbersAsked[] = [];
vi.mock('$lib/api/design', () => ({
  designShown: () => new Promise(() => {}),
  designNumbers: async (said: NumbersAsked): Promise<DesignNumbers> => {
    asked.push(said);
    const { sections, title } = said.document;
    const out: DesignNumbers = {
      elements: {},
      things: {},
      fields: {},
      is: {},
      notes: { at: 'foot', anew: [] },
      made: {},
    };
    const counted = new Map<string, number>();
    const line = (list: Inline[], name: string) => {
      let before = '';
      for (const i of list) {
        if (i.kind === 'text') before += i.text;
        else if (i.kind === 'footnote') line(i.content, name);
        else if (i.kind === 'field' && i.says === 'count') {
          const n = (counted.get(before) ?? 0) + 1;
          counted.set(before, n);
          const number = i.written === 'i' ? 'i'.repeat(n) : String(n);
          const called = `${before}${number}${before.startsWith('(') ? ')' : ''}`;
          out.things[i.id!] = { whole: called, called, number, label: before.trim() };
        } else if (i.kind === 'field')
          out.fields[i.id!] =
            i.says === 'name' ? name : i.says === 'title' ? inlineText(title!) : '';
      }
    };
    for (const { heading, blocks } of sections)
      for (const b of blocks)
        if (b.kind === 'paragraph') line(b.content, inlineText(heading ?? []));
        // The images here have no captions: of these it is told what such things are called.
        else if (b.kind === 'figure')
          out.things[b.id] = { whole: '', called: 'Figure', number: '', label: '' };
    return out;
  },
}));

// What an editor shows follows what is told, so with the browser's Svelte: the tests otherwise run with the server's.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
const { flushSync } = await import('svelte');
const { insertField } = await import('$lib/editor/base/commands');
const { editorUi, hooksOf } = await import('$lib/editor/base/ui.svelte');
const { setProject } = await import('$lib/editor/base/references.svelte');
const { seenText, copiedOf } = await import('$lib/editor/clipboard');
const { bodyPlugins } = await import('$lib/editor/plugins');
const { FootnoteView } = await import('$lib/editor/views.svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { fieldItems, fieldsShown, FieldView } = await import('./field-view.svelte');
const { fieldName, fieldsThere } = await import('./fields');
const { blocksHtml } = await import('./html');
const { CrossRefView } = await import('./views.svelte');
const { hydrate } = await import('./hydrate.svelte');
const { numbering, pointerShown, pointerText } = await import('./numbering.svelte');
const { inBrackets } = await import('./counted');

const t = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const field = (says: string, more: object = {}) => ({ kind: 'field', says, ...more }) as Inline;
const count = (more: object = {}) => field('count', more);

/** A novel of two chapters, the levels called as the writer calls them. */
function novel(first: Block[], second: Block[] = []) {
  const p = new Project(null);
  p.begin('Library');
  const top = p.addChild(PROJECT, { title: 'The owl' })!;
  const [a, b] = ['Waves', 'Tides'].map((title) => p.addChild(top, { title })!);
  const design = { levels: ['chapter', 'section'], parts: { section: { called: 'Scene' } } };
  p.holdType(PROJECT, {
    type: cleanType({ id: 'novel', name: 'Novel' })!,
    design: design as never,
  });
  writeBody(p.fragment(a, 'body')!, first);
  writeBody(p.fragment(b, 'body')!, second);
  setProject(p);
  return { p, top, a, b };
}

let undone: (() => void)[] = [];
beforeEach(() => (asked.length = 0));
afterEach(() => {
  for (const undo of undone) undo();
  undone = [];
  setProject(null);
});

/** An editor of the text of an element, as the text view has one. */
function edited(p: Project, element: string, at: string): EditorView {
  const state = EditorState.create({
    schema: bodySchema,
    plugins: bodyPlugins(bodySchema, {} as never),
  });
  const holder = document.createElement('div');
  holder.innerHTML = '';
  const view = new EditorView(document.body.appendChild(holder), {
    state,
    nodeViews: {
      field: (node, v, getPos) => new FieldView(node, v, getPos),
      crossref: (node, v, getPos) => new CrossRefView(node, v, getPos),
      footnote: (node, v, getPos) => new FootnoteView(node, v, getPos),
    },
  });
  hooksOf.set(view, { undo: () => {}, redo: () => {}, element, at });
  view.dispatch(
    view.state.tr.replaceWith(0, view.state.doc.content.size, docOf(p.blocksOf(element)).content),
  );
  undone.push(() => view.destroy());
  return view;
}

const inline = (i: Inline): ReturnType<typeof bodySchema.text> => {
  if (i.kind === 'text') return bodySchema.text(i.text);
  if (i.kind === 'footnote') return bodySchema.nodes.footnote.create(null, i.content.map(inline));
  const { kind, ...attrs } = i;
  return bodySchema.nodes[kind].create(attrs);
};
const docOf = (blocks: Block[]) =>
  bodySchema.node(
    'doc',
    null,
    blocks.map((b) =>
      bodySchema.nodes.paragraph.create(null, b.kind === 'paragraph' ? b.content.map(inline) : []),
    ),
  );

/** What was asked for is told, however soon after the last. */
const told = async () => {
  flushSync();
  await new Promise((done) => setTimeout(done, 200));
  flushSync();
};
const fieldsOf = (root: Element) =>
  [...root.querySelectorAll('.doc-field')].map(
    (el) => `${el.classList.contains('named') ? '~' : ''}${el.textContent}`,
  );

const CAPTIONS = [
  paragraph([t('Figure '), count(), t('. An owl.')]),
  paragraph([
    field('name', { of: 'chapter' }),
    t(' in '),
    field('title'),
    t(', '),
    field('page'),
    t(' of '),
    field('author'),
  ]),
  paragraph([t('See'), { kind: 'footnote', content: [t('Figure '), count()] }]),
  paragraph([t('Figure '), count()]),
];

describe('what a field is called', () => {
  it('is by what the document calls the level, and by none that it has not', () => {
    const { p, top } = novel([]);
    const document = { project: p, at: top };
    expect(fieldName({ says: 'page' })).toBe('Page number');
    expect(fieldName({ says: 'name', of: 'section' }, document)).toBe('Scene name');
    expect(fieldName({ says: 'number', of: 'chapter' }, document)).toBe('Chapter number');
    expect(fieldName({ says: 'name', of: '2' })).toBe('Level 2 name');
    // One that was made up in another document is not shown by its id.
    expect(fieldName({ says: 'name', of: 'x7Fq2' }, document)).toBe('Name');
    const names = (of: typeof document | null) =>
      fieldsThere(of)
        .at(-1)!
        .map((f) => fieldName(f, of));
    expect(names(document)).toEqual([
      'Chapter name',
      'Chapter number',
      'Scene name',
      'Scene number',
    ]);
    expect(names(null)).toEqual(['Level 1 name', 'Level 1 number']);
  });
});

describe('a field in a text', () => {
  const said = ['1', 'Waves', 'The owl', '~Page number', '~Author', '2', '3'];

  it('shows what it says as the core tells it, and else what it is called, in an editor and in the drawn text', async () => {
    const { p, top, a, b } = novel(CAPTIONS, [paragraph([t('Figure '), count({ written: 'i' })])]);
    const view = edited(p, a, top);
    const drawn = document.body.appendChild(document.createElement('div'));
    const html = blocksHtml(p.blocksOf(b));
    drawn.innerHTML = html;
    const follows = hydrate(drawn, { html, project: p, element: b, at: top });
    undone.push(follows.destroy);
    flushSync();
    expect(fieldsOf(view.dom)[0]).toBe('~Count');
    await told();
    expect(fieldsOf(view.dom)).toEqual(said);
    expect(fieldsOf(drawn)).toEqual(['iiii']);
    // Asked with what fields ask for, and with no other words.
    expect(JSON.stringify(asked.at(-1)!.document)).not.toContain('An owl');
    // What is written elsewhere asks for nothing, and one count more is told of.
    const before = asked.length;
    writeBody(p.fragment(b, 'body')!, [paragraph([t('Words.')]), ...p.blocksOf(b)]);
    await told();
    expect(asked.length).toBe(before);
    writeBody(p.fragment(a, 'body')!, [CAPTIONS[0], ...CAPTIONS]);
    await told();
    expect(fieldsOf(drawn)).toEqual(['iiiii']);
  });

  it('has the words that go with it where it says something, and where only the pages know', async () => {
    const { p, top, a } = novel([
      paragraph([
        field('title', { before: '“', after: '”' }),
        field('author', { before: ', by ' }),
        field('page', { before: ', p. ', after: '.' }),
      ]),
    ]);
    const view = edited(p, a, top);
    await told();
    const shown = ['“The owl”', '~Author', '~, p. Page number.'];
    expect(fieldsOf(view.dom)).toEqual(shown);
    const html = blocksHtml(p.blocksOf(a));
    const drawn = document.body.appendChild(document.createElement('div'));
    drawn.innerHTML = html;
    const follows = hydrate(drawn, { html, project: p, element: a, at: top });
    undone.push(follows.destroy);
    await told();
    expect(fieldsOf(drawn)).toEqual(shown);
    // They are asked for from its menu, with their spaces, and nothing written is none.
    view.dom.querySelectorAll<HTMLElement>('.doc-field')[1].click();
    const words = menuState.current!.items.find(
      (i) => 'label' in i && i.label === 'Before and after…',
    );
    if (words && 'action' in words) words.action();
    expect(editorUi.wording).toMatchObject({ name: 'Author', before: ', by ', after: '' });
    editorUi.wording!.onset({ before: '', after: ' wrote it' });
    expect(view.state.doc.firstChild!.child(1).attrs).toMatchObject({
      says: 'author',
      before: null,
      after: ' wrote it',
    });
  });

  it('is copied as what it says or is called', async () => {
    const { p, top, a } = novel(CAPTIONS);
    const view = edited(p, a, top);
    await told();
    const { doc } = view.state;
    view.dispatch(view.state.tr.setSelection(TextSelection.create(doc, 1, doc.content.size - 1)));
    const slice = view.state.selection.content();
    const field = fieldsShown(view);
    expect(seenText(slice, { language: 'en', field })).toBe(
      'Figure 1. An owl.\n\nWaves in The owl, Page number of Author\n\nSee [Figure 2]\n\nFigure 3',
    );
    const { html } = copiedOf(slice, { language: 'en', field });
    expect(html).toContain('<span data-field="count" class="doc-field">1</span>');
  });

  it('is put in from the menu, with what it is of', async () => {
    const { p, top, a } = novel([paragraph([t('Words')])]);
    const view = edited(p, a, top);
    const items = fieldItems(view);
    const put = items.find((i) => 'label' in i && i.label === 'Scene number');
    if (put && 'action' in put) put.action();
    expect(view.state.doc.firstChild!.lastChild!.attrs).toMatchObject({
      says: 'number',
      of: 'section',
    });
    expect(insertField({ says: 'page' })(view.state)).toBe(true);
  });

  it('has a menu of how a count is written, and of what else it can be', async () => {
    const { p, top, a } = novel(CAPTIONS);
    const view = edited(p, a, top);
    const press = () => view.dom.querySelector<HTMLElement>('.doc-field')!.click();
    const choose = (label: string) => {
      const all = menuState.current!.items.flatMap((i) => (i.kind === 'submenu' ? i.items : [i]));
      const item = all.find((i) => 'label' in i && i.label === label);
      if (item && 'action' in item) item.action();
    };
    press();
    expect(view.state.selection).toBeInstanceOf(NodeSelection);
    choose('i, ii, iii');
    const now = () => view.state.doc.firstChild!.child(1).attrs;
    expect(now()).toMatchObject({ says: 'count', written: 'i' });
    press();
    choose('Number of pages');
    // What was said of the count goes with it.
    expect(now()).toMatchObject({ says: 'pages', written: null });
    press();
    choose('Remove');
    expect(view.state.doc.firstChild!.textContent).toBe('Figure . An owl.');
  });
});

describe('the number of a count where one writes', () => {
  it('is told from the words about it, in a field and in what refers to it, and is no other text', async () => {
    const plate = [
      t('See plate '),
      count({ id: 'plate', before: 'no. ', after: ', ' }),
      t('here.'),
    ];
    const { p, top, a, b } = novel(CAPTIONS, [paragraph(plate)]);
    const view = edited(p, a, top);
    const drawn = document.body.appendChild(document.createElement('div'));
    const refers = (target: string, form: string) => ({ kind: 'crossref', target, form }) as Inline;
    const html =
      blocksHtml(p.blocksOf(b)) +
      blocksHtml([
        paragraph([
          ...['full', 'number', 'page'].map((form) => refers('plate', form)),
          refers(b, 'full'),
        ]),
      ]);
    drawn.innerHTML = html;
    const follows = hydrate(drawn, { html, project: p, element: b, at: top });
    undone.push(follows.destroy);
    await told();
    const counted = (root: Element, css: string) =>
      [...root.querySelectorAll(css)].map((el) => [
        el.textContent!.replaceAll('\u00a0', ' '),
        [...el.querySelectorAll('.counted')].map((one) => one.textContent).join(),
      ]);
    // The three of the text and that in a note, and none of what else is there.
    expect(counted(view.dom, '.doc-field').filter(([, number]) => number)).toEqual([
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
    ]);
    expect(counted(drawn, '.doc-field')).toEqual([['no. 1, ', '1']]);
    const [full, number, page, chapter] = counted(drawn, '.crossref');
    expect([full, number]).toEqual([
      ['See plate 1', '1'],
      ['1', '1'],
    ]);
    expect(page).toEqual(['page of See plate 1', '1']);
    expect(chapter[1]).toBe('');
    const pointed = numbering.of(p, top).byId.get('plate');
    expect(inBrackets(pointerShown(pointed, 'full'))).toBe('See\u00a0plate\u00a0[1]');
  });
});

describe('words that point to a count', () => {
  it('say what stands before it with it, or the number alone, and give it an id when they first do', async () => {
    const { p, top, a } = novel(CAPTIONS, [paragraph([t('('), count({ written: 'i' }), t(')')])]);
    const stop = $effect.root(() => {
      $effect(() => void numbering.of(p, top));
    });
    undone.push(stop);
    await told();
    const counts = () => numbering.of(p, top).all.filter((one) => one.kind === 'count');
    expect(counts().map((one) => [one.called, one.id, one.words])).toEqual([
      ['Figure\u00a01', '', 'An owl.'],
      ['Figure\u00a02', '', ''],
      ['Figure\u00a03', '', ''],
      ['(i)', '', ''],
    ]);
    const { element, nth } = counts()[1];
    const id = p.countId(element, nth!)!;
    expect(p.countId(element, nth!)).toBe(id);
    expect([element, p.countId(a, 9)]).toEqual([a, null]);
    await told();
    const pointed = numbering.of(p, top).byId.get(id);
    expect([pointerText(pointed, 'full'), pointerText(pointed, 'number')]).toEqual([
      'Figure\u00a02',
      '2',
    ]);
  });
});

describe('a cross-reference to an image that has no number', () => {
  it('shows the word for such things, and that it finds nothing where the number alone is to stand there', async () => {
    const image = { kind: 'figure', id: 'owl', file: 'f', extension: 'png', name: '', alt: '' };
    const refers = (target: string, form: string) => ({ kind: 'crossref', target, form }) as Inline;
    const line = [refers('owl', 'full'), refers('owl', 'number'), refers('gone', 'number')];
    const { p, top, b } = novel([{ ...image, width: 50 } as Block], [paragraph(line)]);
    const view = edited(p, b, top);
    const shown = () =>
      [...view.dom.querySelectorAll<HTMLElement>('.crossref')].map((el) => [
        el.textContent,
        ...(el.classList.contains('missing') ? [el.title] : []),
      ]);
    const gone = ['?', 'What this refers to is no longer in the document'];
    // Until the numbers are told it is not known that it has none.
    flushSync();
    expect(shown()).toEqual([['Figure'], ['Figure'], gone]);
    await told();
    expect(shown()).toEqual([['Figure'], ['?', 'What this refers to has no number'], gone]);
  });
});
