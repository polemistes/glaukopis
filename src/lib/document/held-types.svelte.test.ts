import { describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designAt } from './designs';
import { makePortable, portable } from '$lib/projects/portable';
import { leanDocument } from '$lib/project/model/document';
import { kindsAt } from '$lib/project/model/document-kinds';
import { Project } from '$lib/project/model/project.svelte';
import { writeBody } from '$lib/project/model/blocks';
import { field, fillBody, paragraph } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';

/** A type as this computer has it, which a test may change, save or delete. */
const type = (id: string, more: Partial<Template> = {}): Template => ({
  id,
  name: id === 'plain' ? 'Plain document' : id,
  group: id === 'plain' ? 'plain' : 'own',
  description: '',
  contents: [{ part: 'body' }],
  kinds: [],
  passageKinds: [],
  requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
  outputs: [{ id: 'document', targets: ['pdf'] }],
  ...more,
});

/** The types of this computer, and how large the text is in the design of each. */
let types: Record<string, Template> = {};
let sizes: Record<string, number> = {};
/** What the captions of each begin with. */
let begins: Record<string, { figure?: string; equation?: string }> = {};
/** What the design of each says besides. */
let designs: Record<string, Record<string, unknown>> = {};

const mapped = <T, U>(of: Record<string, T>, to: (one: T) => U) =>
  Object.fromEntries(Object.entries(of).map(([id, one]) => [id, to(one)]));

function fresh() {
  types = { plain: type('plain'), journal: type('journal'), mine: type('mine') };
  sizes = { plain: 12, journal: 11, mine: 13 };
  begins = {};
  designs = {};
}
fresh();

// The watcher of an open document is tested, so with the browser's Svelte:
// the tests otherwise run with the server's, in which nothing is followed.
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

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    Object.values(types).map((t) => ({ id: t.id, name: t.name, group: t.group })),
  // A design that says the size of the text, as the type has it now.
  templatesDesign: async (id: string) => ({
    styles: { text: { size: sizes[id] } },
    ...(begins[id] ? { captions: mapped(begins[id], (text) => ({ text })) } : {}),
    ...designs[id],
  }),
  templatesGet: async (id: string) => {
    if (!types[id]) throw new Error(`the document type “${id}” is not there`);
    return structuredClone(types[id]);
  },
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
  stylesRead: async () => '<style/>',
}));

const { documents, documentRequest, isTypeset, templateName, typesetAt, typesetOver } =
  await import('./documents.svelte');
const { chooseType, goesWith, holdTypes, typesetFrom } = await import('./held-types.svelte');
const { designNow } = await import('./held-choices');
const { holdStyles } = await import('$lib/styles/held-styles.svelte');

/** Lets what was asked of the mocked core arrive, and what follows it run. */
async function settled() {
  for (let i = 0; i < 6; i++) {
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
  }
}

/** The computer's types are others, as with a new version of Glaukopis: they are read anew. */
const changedOnTheComputer = () => documents.reload();

/** How large the text is in the design that the pages of a document are asked for with. */
const sizeAt = (p: Project, at: string) => {
  const { design } = designAt(p, at, leanDocument(p, at));
  return (design as { styles: { text: { size: number } } }).styles.text.size;
};

/** A document of the type `id`, chosen for its top. */
async function aDocument(id: string) {
  const p = new Project(null);
  p.begin('Wrath');
  await chooseType(p, PROJECT, id);
  return p;
}

describe('the captions where another type is chosen', () => {
  const figure: Block = {
    kind: 'figure',
    id: 'f',
    file: 'f',
    extension: 'png',
    name: '',
    alt: '',
    width: 100,
  };
  const equation: Block = { kind: 'equation', id: 'e', tex: 'a = b' };
  /** What stands in the text: a thing by its id, a caption by what it says, a count by its id or as `#`. */
  const told = (p: Project, at = PROJECT) =>
    p
      .blocksOf(at)
      .map((b) =>
        b.kind === 'paragraph'
          ? b.content
              .map((i) => (i.kind === 'field' ? (i.id ?? '#') : i.kind === 'text' ? i.text : ''))
              .join('')
          : 'id' in b
            ? b.id
            : b.kind,
      );
  const said = (...content: (string | { id: string })[]) =>
    paragraph(
      content.map((one) =>
        typeof one === 'string'
          ? { kind: 'text' as const, text: one, marks: {} }
          : field({ says: 'count', ...one })!,
      ),
      'caption',
    );

  it('are begun anew where they are still as the type began them, go where the new says nothing, and are else the writer’s', async () => {
    fresh();
    begins = {
      journal: { figure: '@figure {count}.', equation: '({count})' },
      mine: { figure: 'Plate {count}:' },
    };
    await changedOnTheComputer();
    const p = await aDocument('journal');
    const text = [
      figure,
      said('Figure ', { id: '' }, '. '),
      figure,
      said('Figure ', { id: '' }, '. The sea'),
      figure,
      // Words refer to this one, and to the last.
      said('Figure ', { id: 'own' }, '.'),
      equation,
      said('(', { id: '' }, ')'),
      equation,
      said('(', { id: 'too' }, ')'),
      figure,
    ];
    p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, text));
    const before = told(p);
    await chooseType(p, PROJECT, 'mine');
    expect(told(p)).toEqual([
      'f',
      'Plate #: ',
      'f',
      'Figure #. The sea',
      'f',
      'Plate own: ',
      'e',
      'e',
      '(too)',
      'f',
    ]);
    p.undo();
    expect([told(p), p.node(PROJECT)!.heldType?.type.id]).toEqual([before, 'journal']);
    // With *Add captions* what has none gets one, in the same step.
    await chooseType(p, PROJECT, 'mine', {}, true);
    expect(told(p).slice(-2)).toEqual(['f', 'Plate #: ']);
    p.undo();
    expect(told(p)).toEqual(before);
  });

  it('are as they are in what is typeset by itself, and in what is typeset only now', async () => {
    fresh();
    begins = { journal: { figure: '@figure {count}.' }, mine: { figure: 'Plate {count}:' } };
    await changedOnTheComputer();
    const p = await aDocument('journal');
    const chapter = p.addChild(PROJECT, { title: 'A chapter' })!;
    const text = [figure, said('Figure ', { id: '' }, '. ')];
    p.transact(() => writeBody(p.fragment(chapter, 'body')!, text));
    await chooseType(p, chapter, 'plain');
    expect(told(p, chapter)).toEqual(['f', 'Figure #. ']);
    await chooseType(p, PROJECT, 'mine');
    expect(told(p, chapter)).toEqual(['f', 'Figure #. ']);
  });
});

describe('a document holds its type as it was when it was chosen', () => {
  it('is given the design of its pages where it was held before types had any, and is else as it was', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    const { type } = p.node(PROJECT)!.heldType!;
    p.holdType(PROJECT, { type });
    expect(p.node(PROJECT)!.heldType!.design).toBeUndefined();
    // The type is another on the computer by now, and only its design is new to the document.
    sizes.mine = 15;
    types.mine.style = 'another';
    await changedOnTheComputer();
    const stop = holdTypes(p);
    await settled();
    const held = p.node(PROJECT)!.heldType!;
    expect(held.design).toEqual({ styles: { text: { size: 15 } } });
    expect(held.type.style).toBeUndefined();
    stop();
  });

  it('is given the plain document as it is when it is made, by the watcher of an open document', async () => {
    fresh();
    await changedOnTheComputer();
    const p = new Project(null);
    p.begin('Wrath');
    expect(p.tree().sequence).toEqual([PROJECT]);
    expect(p.node(PROJECT)!.heldType).toBeNull();
    const stop = holdTypes(p);
    await settled();
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('plain');
    // The plain document changed afterwards does not reach it.
    sizes.plain = 14;
    await changedOnTheComputer();
    await settled();
    expect(sizeAt(p, PROJECT)).toBe(12);
    stop();
  });

  it('a type changed on the computer after it was chosen leaves the look as it was; chosen again, the look follows', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    p.setDocument(PROJECT, { style: 'apa' });
    sizes.mine = 15;
    await changedOnTheComputer();
    expect(sizeAt(p, PROJECT)).toBe(13);
    // The type it has chosen again: taken as it is now, the document's own style kept.
    await chooseType(p, PROJECT, 'mine');
    expect(sizeAt(p, PROJECT)).toBe(15);
    expect(documents.choice(p, PROJECT).style).toBe('apa');
  });

  it('a type the computer has no more is kept by the documents that hold it, named and set as before', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    delete types.mine;
    await changedOnTheComputer();
    expect(documents.templateSummary('mine')).toBeUndefined();
    expect(sizeAt(p, PROJECT)).toBe(13);
    expect(templateName(p, 'mine')).toBe('mine');
    // What a file is made of it with: the type held.
    const request = await documentRequest(p, 'wrath', PROJECT);
    expect(request.template?.id).toBe('mine');
    // The watcher has nothing to take: it holds what it says.
    const stop = holdTypes(p);
    await settled();
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('mine');
    stop();
  });

  it('an element under the top holds its own type, read where the typesetting starts there', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    await chooseType(p, chapter, 'journal');
    expect(p.node(chapter)!.heldType?.type.id).toBe('journal');
    sizes.journal = 17;
    await changedOnTheComputer();
    expect((await documentRequest(p, 'wrath', chapter)).template?.id).toBe('journal');
    expect((await documentRequest(p, 'wrath', PROJECT)).template?.id).toBe('plain');
    expect((await documentRequest(p, 'wrath', chapter)).design).toEqual(
      p.node(chapter)!.heldType?.design,
    );
    // Its pages are made by the design it holds, with what is said of them, in the text under it too.
    p.sayDesign(chapter, { 'styles/text/size': 9 });
    sizes.journal = 20;
    const size = (n: number) => ({ styles: { text: { size: n } } });
    const asked = (at: string) => designAt(p, at, leanDocument(p, at));
    const own = { design: size(11), changes: [{ 'styles/text/size': 9 }] };
    expect(asked(chapter)).toEqual(own);
    expect(asked(p.addChild(chapter)!)).toEqual(own);
    // On the pages of the whole it says nothing, and is told of for a box that shows it.
    expect(asked(PROJECT)).toEqual({ design: size(12), types: { [chapter]: own } });
  });

  it('*Typeset from here* gives an element a plain document, and taken off keeps what it held and what was said of its pages', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('journal');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    const scene = p.addChild(chapter, { title: 'A scene' })!;
    const now = (id: string) => [p.node(id)!.document.template, p.node(id)!.heldType?.type.id];
    expect([typesetAt(p, scene), isTypeset(p, chapter)]).toEqual([PROJECT, false]);
    await typesetFrom(p, chapter, true);
    expect(now(chapter)).toEqual(['plain', 'plain']);
    expect([typesetAt(p, scene), typesetOver(p, chapter)]).toEqual([chapter, PROJECT]);
    // Both are one step of undo.
    p.undo();
    expect(now(chapter)).toEqual([undefined, undefined]);
    p.redo();
    await chooseType(p, chapter, 'mine');
    p.sayDesign(chapter, { 'styles/text/size': 8 });
    // The type is another on the computer by now, and this one is as it was held.
    sizes.mine = 20;
    await typesetFrom(p, chapter, false);
    expect(now(chapter)).toEqual([undefined, 'mine']);
    expect(typesetAt(p, scene)).toBe(PROJECT);
    expect(designAt(p, chapter, leanDocument(p, chapter)).changes).toBeUndefined();
    p.undo();
    expect(now(chapter)).toEqual(['mine', 'mine']);
    p.redo();
    await typesetFrom(p, chapter, true);
    expect(designAt(p, chapter, leanDocument(p, chapter))).toEqual({
      design: { styles: { text: { size: 13 } } },
      changes: [{ 'styles/text/size': 8 }],
    });
    // The top always is, and nothing is said of it.
    await typesetFrom(p, PROJECT, false);
    expect(now(PROJECT)).toEqual(['journal', 'journal']);
  });

  it('another type chosen lets go of what was said of the design it had, as one step of undo, and of nothing else', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    const size = (n: number) => ({ 'styles/text/size': n });
    p.sayDesign(PROJECT, size(11));
    p.sayWithin(chapter, size(9));
    const from = { steps: [{ block: 0 }], at: 0 };
    p.adjust(chapter, { on: 'paragraph', from, said: { size: 12 } });
    const said = () => [p.designSaid(PROJECT), p.withinSaid(chapter), p.adjustedIn(chapter).length];
    // The same type taken anew is the same design.
    await chooseType(p, PROJECT, 'plain');
    expect(said()).toEqual([size(11), size(9), 1]);
    await chooseType(p, PROJECT, 'journal');
    expect(said()).toEqual([{}, size(9), 1]);
    p.undo();
    expect(said()).toEqual([size(11), size(9), 1]);
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('plain');
    // Of a chapter that is typeset by itself, what is said of its own pages goes, and what holds within it in the whole stays.
    await chooseType(p, chapter, 'plain');
    p.sayDesign(chapter, size(8));
    await chooseType(p, chapter, 'plain');
    expect(p.designSaid(chapter)).toEqual(size(8));
    await chooseType(p, chapter, 'mine');
    expect([p.designSaid(chapter), ...said()]).toEqual([{}, size(11), size(9), 1]);
    // Put aside, the type it had is the one that another is told from.
    p.sayDesign(chapter, size(7));
    await typesetFrom(p, chapter, false);
    await chooseType(p, chapter, 'mine');
    expect(p.designSaid(chapter)).toEqual(size(7));
    await typesetFrom(p, chapter, false);
    await chooseType(p, chapter, 'journal');
    expect(p.designSaid(chapter)).toEqual({});
  });

  it('goes with the elements copied into another document, and the copy is set the same', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    await chooseType(p, chapter, 'mine');
    const q = new Project(null);
    q.begin('Another');
    const [copy] = makePortable(q, portable(p, [chapter]), { under: PROJECT });
    expect(q.node(copy)!.heldType).toEqual(p.node(chapter)!.heldType);
    delete types.mine;
    await changedOnTheComputer();
    expect(sizeAt(q, copy)).toBe(13);
  });
});

describe('the kinds of a document that is given another type', () => {
  it('are those of the new type in full, and each that this has not stays as it was, in one step of undo', async () => {
    fresh();
    const aside = { italic: true, colour: '@pale' };
    designs = {
      journal: {
        colours: { pale: '#ccc' },
        keys: { '1': 'aside' },
        kinds: {
          quote: { name: 'Quotation', menu: true },
          aside: { name: 'Aside', basedOn: 'quote', printed: false },
        },
        styles: { quote: { size: 9 }, aside, 'aside-after-quote': { before: 4 } },
      },
      mine: {
        kinds: { quote: { name: 'Quote', asWritten: true } },
        // It says something of the one that it has not.
        styles: { quote: { size: 8 }, aside: { weight: 700 }, 'aside-sign': { size: 6 } },
      },
    };
    await changedOnTheComputer();
    const p = await aDocument('journal');
    const lament = p.createPassageKind({ name: 'Lament', family: 'paragraph', basedOn: 'aside' })!;
    const goes = { 'styles/quote/size': 11, 'kinds/quote/printed': false, 'keys/2': 'aside' };
    p.sayDesign(PROJECT, {
      ...goes,
      'styles/aside/size': 10,
      'kinds/aside/menu': true,
      [`styles/${lament}/italic`]: true,
    });
    const said = () => [kindsAt(p, PROJECT), designNow(p, PROJECT)];
    const before = said();
    expect(await goesWith(p, PROJECT, 'mine')).toEqual(goes);

    await chooseType(p, PROJECT, 'mine');
    expect(kindsAt(p, PROJECT)).toEqual([
      { id: 'quote', name: 'Quote', family: 'paragraph', basedOn: '', asWritten: true },
      { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: 'quote', printed: false },
      p.passageKinds[0],
    ]);
    const now = designNow(p, PROJECT);
    expect(now).toMatchObject({ colours: { pale: '#ccc' }, kinds: { aside: { menu: true } } });
    expect(now.keys).toBeUndefined();
    expect(now.styles).toEqual({
      quote: { size: 8 },
      aside: { ...aside, size: 10 },
      'aside-sign': {},
      'aside-after-quote': { before: 4 },
      [lament]: { italic: true },
    });
    p.undo();
    expect(said()).toEqual(before);

    // Back to the type that has it, all of it is that of the type, and only what was adjusted is told of.
    p.redo();
    expect(await goesWith(p, PROJECT, 'journal')).toEqual({
      'styles/aside/size': 10,
      'kinds/aside/menu': true,
    });
    await chooseType(p, PROJECT, 'journal');
    expect(p.designSaid(PROJECT)).toEqual({ [`styles/${lament}/italic`]: true });
  });
});

describe('the watchers of an open document', () => {
  it('are not run again by a text written', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const a = p.addChild(PROJECT, { title: 'A', body: 'Words.' })!;
    const types = holdTypes(p);
    const styles = holdStyles(p);
    await settled();
    // Each watcher goes through the elements that say anything of their documents, and the styles they come to.
    const read = vi.spyOn(p, 'documentElements');
    const styled = vi.spyOn(documents, 'styleKnown');
    for (let i = 0; i < 5; i++) {
      fillBody(p.fragment(a, 'body')!, `Words, ${i} times.`);
      p.setTitle(a, `A ${i}`);

      fillBody(p.fragment(PROJECT, 'body')!, `The top, ${i} times.`);
      await settled();
    }
    expect(read).not.toHaveBeenCalled();
    expect(styled).not.toHaveBeenCalled();
    // What an element says of its document runs them.
    p.setDocument(a, { date: 'May' });
    await settled();
    expect(read).toHaveBeenCalled();
    expect(styled).toHaveBeenCalled();
    styled.mockRestore();
    types();
    styles();
  });
});
