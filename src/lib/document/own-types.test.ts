import { describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import type { Design, DesignChanges } from '$lib/api/pages';
import type { Block, Inline } from '$lib/api/text';

/** A type as this computer has it. */
const type = (id: string, more: Partial<Template> = {}): Template => ({
  id,
  name: id,
  group: id === 'plain' ? 'plain' : 'other',
  description: '',
  contents: [{ part: 'title-page' }, { part: 'body' }],
  kinds: ['abstract'],
  passageKinds: ['quote'],
  kindKeys: { '1': 'quote' },
  requirements: { words: 8000, abstractWords: null, keywords: null, anonymous: false, note: '' },
  outputs: [{ id: 'document', targets: ['pdf'] }],
  style: 'harvard-cite-them-right',
  ...more,
});

/** The types of this computer, and what the core was asked. */
const core = vi.hoisted(() => ({
  types: {} as Record<string, Template>,
  designs: {} as Record<string, Design>,
  saved: [] as Template[],
  fonts: [] as string[][],
}));

function fresh() {
  core.types = {
    plain: type('plain'),
    manuscript: type('manuscript', {
      source: { name: 'x', url: '', checked: '', confidence: '', notes: '' },
      choices: [{ id: 'page', options: [{ id: 'a4', design: {} }] }],
    }),
  };
  core.designs = {
    plain: { styles: { text: { size: 10 } } },
    manuscript: { styles: { text: { size: 12 } }, single: true },
  };
  core.saved = [];
  core.fonts = [];
}
fresh();

/** Changes laid over a design by their paths, as the core lays them: enough for what is said here. */
function laid(design: Design, changes: DesignChanges[]): Design {
  const out = structuredClone(design) as Record<string, unknown>;
  for (const said of changes)
    for (const [path, value] of Object.entries(said)) {
      const names = path.split('/');
      let at = out;
      for (const name of names.slice(0, -1)) at = (at[name] ??= {}) as Record<string, unknown>;
      at[names.at(-1)!] = value;
    }
  return out;
}

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    Object.values(core.types).map((t) => ({ id: t.id, name: t.name, group: t.group })),
  templatesDesign: async (id: string) =>
    structuredClone(core.types[id]?.design ?? core.designs[id]),
  templatesGet: async (id: string) => {
    if (!core.types[id]) throw new Error(`no type “${id}”`);
    return structuredClone(core.types[id]);
  },
  templatesDesignForType: async (design: Design | null, changes: DesignChanges[]) => {
    const whole = laid(design ?? {}, changes) as Record<string, unknown>;
    const uses = (whole.uses ?? {}) as Record<string, unknown>;
    const kept = '#one' in uses ? { 'uses/#one': uses['#one'] } : {};
    delete uses['#one'];
    return { design: whole, kept };
  },
  templatesSaveOwn: async (template: Template) => {
    const id = template.id || `own-${template.name.toLowerCase().replace(/\W+/g, '-')}`;
    const saved = { ...structuredClone(template), id, group: 'own' as const };
    core.saved.push(saved);
    core.types[id] = saved;
    return { id, name: saved.name, group: 'own' };
  },
  templatesDeleteOwn: async (id: string) => {
    delete core.types[id];
  },
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));
vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  fontsOfLibrary: async (hashes: string[]) => {
    core.fonts.push(hashes);
    return hashes.map((hash) => ({
      hash,
      from: `/library/${hash}`,
      name: 'Garamond.ttf',
      extension: 'ttf',
      families: ['EB Garamond'],
    }));
  },
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { kindsAt, ordinaryKindAt } = await import('$lib/project/model/document-kinds');
const { documents } = await import('./documents.svelte');
const { designOf } = await import('./designs');
const { chooseType } = await import('./held-types.svelte');
const { newForBox } = await import('./boxes');
const { levelsAt } = await import('./levels');
const { changedOption } = await import('./choices');
const { choicesOf, designNow, newChoice, newOption, sayChoice } = await import('./held-choices');
const {
  documentAsType,
  elementsOffered,
  ownTypeOf,
  partsForType,
  renameOwnType,
  saveOwnType,
  deleteOwnType,
  ownTypeNamed,
} = await import('./own-types');

const HASH = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

/** A manuscript made into what a journal asks for: its text larger, its lines numbered, a kind of its own, a font carried. */
async function aManuscript() {
  fresh();
  await documents.reload();
  const p = new Project(null);
  p.begin('On the north');
  await chooseType(p, PROJECT, 'manuscript');
  p.sayDesign(PROJECT, {
    'styles/text/size': 11,
    'styles/text/font': 'EB Garamond',
    'pages/page-a': { own: true },
    'uses/#one': { page: 'opening' },
  });
  p.setDocument(PROJECT, { style: 'my-journal' });
  const kind = p.createPassageKind({
    name: 'Verse',
    family: 'paragraph',
    basedOn: 'quote',
  })!;
  p.keepFonts([
    { hash: HASH, name: 'Garamond.ttf', extension: 'ttf', families: ['EB Garamond'] },
    { hash: OTHER, name: 'Other.ttf', extension: 'ttf', families: ['Nothing Named'] },
  ]);
  return { p, kind };
}

describe('a type of the writer’s own (step 22 of the typesetting)', () => {
  it('is what the document has: its type, its style, its design whole, its kinds and the fonts its design names', async () => {
    const { p, kind } = await aManuscript();
    const of = await documentAsType(p, PROJECT);
    expect(of.style).toBe('my-journal');
    expect(of.design).toEqual({
      styles: { text: { size: 11, font: 'EB Garamond' } },
      single: true,
      pages: { 'page-a': { own: true } },
      uses: {},
    });
    expect(of.kept).toEqual({ 'uses/#one': { page: 'opening' } });
    expect(of.kinds).toEqual([{ id: kind, name: 'Verse', family: 'paragraph', basedOn: 'quote' }]);
    expect(of.fonts).toEqual([HASH]);

    const made = ownTypeOf(of, '  The Journal of   Northern Studies ');
    expect(made).toMatchObject({
      id: '',
      name: 'The Journal of Northern Studies',
      group: 'own',
      basedOn: 'manuscript',
      style: 'my-journal',
      contents: core.types.manuscript.contents,
      kinds: ['abstract'],
      // Which kinds are in hand, and their keys, its design says.
      passageKinds: [],
      choices: core.types.manuscript.choices,
      fonts: [HASH],
      ownKinds: of.kinds,
    });
    expect(made.source).toBeUndefined();
    // One saved of a document that holds a type of one's own is made from what that was made from.
    const again = ownTypeOf({ ...of, type: { ...made, id: 'own-x' } }, 'Again', 'own-x');
    expect([again.id, again.basedOn]).toEqual(['own-x', 'manuscript']);
  });

  it('is what the document holds once it is saved, with its pages as they were, in one step of undo', async () => {
    const { p } = await aManuscript();
    const before = designOf(p, PROJECT);
    const id = await saveOwnType(p, PROJECT, 'The Journal of Northern Studies');
    expect(id).toBe('own-the-journal-of-northern-studies');
    expect(documents.templateSummary(id)?.group).toBe('own');
    const top = p.node(PROJECT)!;
    expect([top.document.template, top.heldType?.type.id]).toEqual([id, id]);
    // The design is the type's now, and nothing of it is said twice: only what is of its own pages alone.
    expect(p.designSaid(PROJECT)).toEqual({ 'uses/#one': { page: 'opening' } });
    const now = designOf(p, PROJECT);
    expect(laid(now.design!, now.changes ?? [])).toEqual(
      laid(before.design!, before.changes ?? []),
    );
    p.undo();
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('manuscript');
    expect(designOf(p, PROJECT)).toEqual(before);
  });

  it('takes along the numberings that are ticked, which are then the type’s with all that is said of them', async () => {
    const { p } = await aManuscript();
    p.sayDesign(PROJECT, { 'numberings/t': { numbers: 'page-lines' } });
    p.addNumbering(PROJECT, { numbers: 'places', look: { font: 'EB Garamond' } }, 'c');
    p.addNumbering(PROJECT, { numbers: 'lines', again: { at: 'c' } }, 'l');
    p.addNumbering(PROJECT, { numbers: 'paragraphs' }, 'q');
    p.turnNumbering(PROJECT, 't', false);
    const part = p.addChild(PROJECT, { title: 'One', body: 'Its text.' })!;
    p.turnNumbering(part, 'l', false);
    expect((await documentAsType(p, PROJECT)).fonts).toEqual([HASH]);
    const id = await saveOwnType(p, PROJECT, 'Verses', undefined, undefined, '', ['c', 'l']);
    // They keep their ids, by which the texts say something of them, and stand in their order.
    expect(core.types[id].design!.numberings).toEqual({
      c: { numbers: 'places', look: { font: 'EB Garamond' }, order: 1 },
      l: { numbers: 'lines', again: { at: 'c' }, order: 2 },
    });
    const top = p.node(PROJECT)!;
    expect([top.numberings.map((of) => of.id), top.numberingsOff]).toEqual([['q'], []]);
    expect(p.node(part)!.numberingsOff).toEqual(['l']);
    // Without a word of which, it has all of them.
    expect(ownTypeOf(await documentAsType(p, PROJECT), 'All').design!.numberings).toHaveProperty(
      'q.order',
      3,
    );
  });

  it('given to another document carries its kinds and its fonts', async () => {
    const { p, kind } = await aManuscript();
    p.sayDesign(PROJECT, {
      ordinary: 'speech',
      'kinds/speech/name': 'Speech',
      [`kinds/${kind}/printed`]: false,
    });
    const id = await saveOwnType(p, PROJECT, 'Northern');
    const other = new Project(null);
    other.begin('Another');
    await chooseType(other, PROJECT, id);
    expect(other.passageKind(kind)).toMatchObject({ name: 'Verse', basedOn: 'quote' });
    // Those of its design too, and all that the document said of either.
    expect(kindsAt(other, PROJECT)).toEqual(kindsAt(p, PROJECT));
    expect(kindsAt(other, PROJECT)).toMatchObject([{ name: 'Speech' }, { printed: false }]);
    expect(ordinaryKindAt(other, PROJECT)).toBe('speech');
    await vi.waitFor(() => expect(other.fonts.map((f) => f.hash)).toEqual([HASH]));
    expect(core.fonts).toEqual([[HASH]]);
    expect(designOf(other, PROJECT).design).toEqual(core.types[id].design);
    // Chosen again, nothing is given twice; undone, the kinds go with it.
    await chooseType(other, PROJECT, id);
    expect(other.passageKinds).toHaveLength(1);
    other.undo();
    other.undo();
    expect(other.passageKind(kind)).toBeUndefined();
  });

  it('takes the elements along that its boxes show and that are there for them, and has a box wait for one where it showed another', async () => {
    const { p } = await aManuscript();
    const page = { kind: 'field' as const, says: 'page' as const };
    const text = (...content: Inline[]): Block => ({
      kind: 'paragraph',
      name: 'text',
      indent: 0,
      content,
    });
    // What the type brought, a text of the writer's own with an image in it and one under it, and one in the document.
    const brought = { id: 'number', name: '@page-number', blocks: [text(page)] };
    core.types.manuscript.elements = [
      brought,
      { id: 'title', name: '@title', blocks: [text({ kind: 'field', says: 'title' })] },
    ];
    core.types.manuscript.choices = [
      { id: 'head', options: [{ id: 'title', design: { x: { carries: { element: 'title' } } } }] },
    ];
    const shows = (element: string) => ({ carries: { element } });
    core.designs.manuscript = {
      pages: { text: { boxes: { number: shows('number') }, left: { boxes: {} } } },
    };
    await documents.reload();
    await chooseType(p, PROJECT, 'manuscript');
    const image = {
      kind: 'figure' as const,
      id: 'f',
      file: HASH,
      extension: 'png',
      name: 'Owl',
      alt: '',
      caption: [],
      width: 50,
    };
    const owl = newForBox(p, PROJECT, { name: 'Owl', blocks: [image] });
    p.addChild(owl, { title: 'Its wings' });
    const chapter = p.addChild(PROJECT, { title: 'One' })!;
    p.sayDesign(PROJECT, {
      'pages/text/boxes/owl': shows(owl),
      'pages/text/left/boxes/owl': shows(owl),
      'pages/text/boxes/chapter': shows(chapter),
      'pages/text/boxes/image': { carries: { figure: 'in-the-text' } },
    });
    const before = designOf(p, PROJECT);
    // What is offered are those that the type has not: a chapter that a box shows is not there for boxes.
    expect(elementsOffered(p, PROJECT)).toEqual([
      { id: chapter, isForBoxes: false },
      { id: owl, isForBoxes: true },
    ]);
    const id = await saveOwnType(p, PROJECT, 'Owls');
    // They are the type's from then on, in its element, which is called as the type is.
    const holds = p.ofTypeIn(PROJECT)!;
    expect(p.node(holds)!.title).toBe('Owls');
    expect(
      p
        .tree()
        .children.get(holds)!
        .map((of) => p.node(of)!.title),
    ).toEqual(['Page number', 'Owl']);
    expect(elementsOffered(p, PROJECT)).toEqual([{ id: chapter, isForBoxes: false }]);

    const { elements, design } = core.types[id];
    // What an option of it shows comes along too.
    expect(elements).toMatchObject([
      { ...brought, blocks: [{ content: [page] }] },
      { id: owl, name: 'Owl', blocks: [{ file: HASH }], under: [{ name: 'Its wings' }] },
      { id: 'title', name: '@title' },
    ]);
    expect(design!.pages).toMatchObject({
      text: {
        boxes: {
          number: shows('number'),
          owl: shows(owl),
          chapter: shows(''),
          image: { carries: { figure: '' } },
        },
        left: { boxes: { owl: shows(owl) } },
      },
    });
    // The document it was saved of has what it had.
    const now = designOf(p, PROJECT);
    const flat = (d: typeof before) => laid(d.design!, d.changes ?? []).pages;
    expect(flat(now)).toEqual(flat(before));

    const other = new Project(null);
    other.begin('Another');
    await chooseType(other, PROJECT, id);
    const made = other.givenIn(PROJECT);
    expect([...made.keys()]).toEqual(['number', owl]);
    expect(other.node(made.get(owl)!)?.title).toBe('Owl');
    expect(other.usedPictures().map((one) => one.hash)).toEqual([HASH]);
  });

  it('has the choices of the document, with what their boxes show, and the document keeps what its own do', async () => {
    const { p } = await aManuscript();
    core.types.manuscript.choices = undefined;
    await documents.reload();
    await chooseType(p, PROJECT, 'manuscript');
    const owl = newForBox(p, PROJECT, { name: 'Owl' });
    const chapter = p.addChild(PROJECT, { title: 'One' })!;
    const id = newChoice(p, PROJECT)!;
    const other = newOption(p, PROJECT, id)!;
    const [choice] = choicesOf(p, PROJECT);
    const was = designNow(p, PROJECT);
    const now = structuredClone(was) as { pages: Record<string, unknown>; uses?: unknown };
    now.pages = {
      text: { boxes: { a: { carries: { element: owl } }, b: { carries: { element: chapter } } } },
    };
    now.uses = { '#one': { page: 'text' } };
    sayChoice(p, PROJECT, id, changedOption(choice, other, was, now)!);
    const saved = await saveOwnType(p, PROJECT, 'Owls', undefined, undefined, ' For owls ');
    const { choices, elements, description } = core.types[saved];
    expect(description).toBe('For owls');
    expect(elements).toMatchObject([{ id: owl, name: 'Owl' }]);
    const boxes = (of: typeof choices) => of![0].options[1].design;
    expect(boxes(choices)).toEqual({
      pages: {
        text: { boxes: { a: { carries: { element: owl } }, b: { carries: { element: '' } } } },
      },
      uses: {},
    });
    // None is more the writer's than another in a type; and that of the document is as it was.
    expect(choices![0]).not.toHaveProperty('own');
    expect(boxes([...choicesOf(p, PROJECT)])).toMatchObject({
      pages: { text: { boxes: { b: { carries: { element: chapter } } } } },
    });
  });

  it('takes those of its elements that the writer ticks, of a document whose type brings none', async () => {
    const { p } = await aManuscript();
    const [owl, wings] = ['Owl', 'Its wings'].map((name) => newForBox(p, PROJECT, { name }));
    p.move([wings], owl);
    const chapter = p.addChild(PROJECT, { title: 'One' })!;
    for (const [name, element] of Object.entries({ owl, wings, chapter }))
      p.sayDesign(PROJECT, { [`pages/text/boxes/${name}`]: { carries: { element } } });
    expect(p.ofTypeIn(PROJECT)).toBeNull();
    const ticked = [wings, chapter];
    const id = await saveOwnType(p, PROJECT, 'Owls', undefined, undefined, '', [], ticked);
    expect(core.types[id].elements).toMatchObject([{ name: 'Its wings' }, { name: 'One' }]);
    const boxes = (core.types[id].design!.pages as Record<string, { boxes: object }>).text.boxes;
    expect(boxes).toMatchObject({
      ...{ owl: { carries: { element: '' } }, wings: { carries: { element: wings } } },
      chapter: { carries: { element: chapter } },
    });
    // The element of the type is made for them, and the box of the other shows what it did in this document.
    const holds = p.ofTypeIn(PROJECT)!;
    expect(p.node(holds)).toMatchObject({ title: 'Owls', onlyInBoxes: true, collapsed: true });
    expect(p.tree().children.get(holds)).toEqual([wings, chapter]);
    expect(designNow(p, PROJECT)).toMatchObject({
      pages: { text: { boxes: { owl: { carries: { element: owl } } } } },
    });
    // Another type takes them away again where the writer has not changed them, and undo brings all back.
    p.undo();
    expect([p.ofTypeIn(PROJECT), p.tree().parent.get(chapter)]).toEqual([null, PROJECT]);
  });

  it('has the fonts for single scripts, and brings them with their files', async () => {
    const { p } = await aManuscript();
    const text = { family: 'Literata', scripts: { Grek: 'Nothing Named' } };
    p.sayDesign(PROJECT, { 'fonts/text': text });
    const id = await saveOwnType(p, PROJECT, 'Greek');
    const other = new Project(null);
    other.begin('Another');
    await chooseType(other, PROJECT, id);
    expect(designOf(other, PROJECT).design!.fonts).toEqual({ text });
    await vi.waitFor(() => expect(other.fonts.map((f) => f.hash)).toEqual([HASH, OTHER]));
  });

  it('has the fonts that only another option of a choice names', async () => {
    const { p } = await aManuscript();
    const id = newChoice(p, PROJECT)!;
    const other = newOption(p, PROJECT, id)!;
    const [choice] = choicesOf(p, PROJECT).filter((one) => one.id === id);
    const was = designNow(p, PROJECT);
    const now = { ...was, fonts: { text: 'Nothing Named' } };
    sayChoice(p, PROJECT, id, changedOption(choice, other, was, now)!);
    expect((await documentAsType(p, PROJECT)).fonts).toEqual([HASH, OTHER]);
  });

  it('calls the bibliography what the document does, by its word where that is what it comes to', async () => {
    const { p } = await aManuscript();
    const called = async () => ownTypeOf(await documentAsType(p, PROJECT), 'Mine').called;
    expect(await called()).toBeUndefined();
    const works = p.addChild(PROJECT, { title: 'Litteratur' })!;
    p.setAs([works], 'bibliography');
    p.setLanguage('nb');
    expect(await called()).toBeUndefined();
    p.setTitle(works, 'Verk det er vist til');
    expect(await called()).toEqual({ bibliography: 'Verk det er vist til' });
    core.types.manuscript.called = { bibliography: 'References' };
    await documents.reload();
    await chooseType(p, PROJECT, 'manuscript');
    p.setTitle(works, 'Referanser');
    expect(await called()).toEqual({ bibliography: 'References' });
  });

  it('is renamed where no other of the writer’s own has the name, and deleted with the documents that hold it as they were', async () => {
    const { p } = await aManuscript();
    const one = await saveOwnType(p, PROJECT, 'One');
    const two = await saveOwnType(p, PROJECT, 'Two');
    expect(ownTypeNamed(' one ')?.id).toBe(one);
    expect(await renameOwnType(two, 'ONE')).toBe(false);
    expect(await renameOwnType(two, 'Three')).toBe(true);
    expect(documents.templateSummary(two)?.name).toBe('Three');
    const held = structuredClone(p.node(PROJECT)!.heldType);
    await deleteOwnType(two);
    expect(documents.templateSummary(two)).toBeUndefined();
    expect(p.node(PROJECT)!.heldType).toEqual(held);
  });

  it('comes with the other parts that are checked, in the order they stand, those of the type the document lacks unchecked', async () => {
    const { p } = await aManuscript();
    p.sayDesign(PROJECT, { levels: ['chapter'], others: ['preface', 'dedication', 'contents'] });
    const [contents, one, preface] = ['Contents', 'One', 'Before'].map((title) =>
      p.addChild(PROJECT, { title })!,
    );
    const is = { [contents]: 'contents', [one]: 'chapter', [preface]: 'preface' };
    const { parts, order } = partsForType(p, PROJECT, is);
    expect(parts.map(({ id, has }) => [id, has])).toEqual([
      ['contents', true],
      ['preface', true],
      ['dedication', false],
    ]);
    expect(order).toEqual(['contents', 'body', 'preface', 'dedication']);
    // The dedication left unchecked is none of its parts.
    const made = ownTypeOf(await documentAsType(p, PROJECT), 'Mine', '', [
      'contents',
      'body',
      'preface',
    ]);
    expect(made.design?.others).toEqual(['contents', 'preface']);
    expect(made.contents).toEqual([{ part: 'contents' }, { part: 'body' }, { kind: 'preface' }]);
  });

  it('has the parts that stand under a chapter, and those that are not printed: the document keeps them', async () => {
    const { p } = await aManuscript();
    p.sayDesign(PROJECT, { levels: ['chapter'], others: ['preface', 'k3x9', 'afterword'] });
    const one = p.addChild(PROJECT, { title: 'One' })!;
    const exercises = p.addChild(one, { title: 'Exercises' })!;
    const after = p.addChild(PROJECT, { title: 'After' })!;
    p.setAs([exercises], 'k3x9');
    p.setAs([after], 'afterword');
    p.setExcluded(after, true);
    const { parts, order } = partsForType(p, PROJECT, { [one]: 'chapter', [exercises]: 'k3x9' });
    expect(parts.map(({ id, has }) => [id, has])).toEqual([
      ['k3x9', true],
      ['afterword', true],
      ['preface', false],
    ]);
    expect(order).toEqual(['body', 'k3x9', 'afterword', 'preface']);
    const checked = order.filter((id) => !parts.some((part) => part.id === id && !part.has));
    await saveOwnType(p, PROJECT, 'Textbook', undefined, checked);
    const { has } = levelsAt(p, PROJECT);
    expect(['k3x9', 'afterword', 'preface'].map(has)).toEqual([true, true, false]);
  });
});
