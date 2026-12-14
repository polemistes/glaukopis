import { describe, expect, it, vi } from 'vitest';
import type { DocumentFormat } from '$lib/api/documents';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designAt } from './designs';
import { makePortable, portable } from '$lib/project/model/portable';
import { leanDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { fillBody } from '$lib/project/model/text';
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

/** The types of this computer, and the font each comes to. */
let types: Record<string, Template> = {};
let fonts: Record<string, DocumentFormat['font']> = {};
/** What a type comes to, as the core works it out. */
function comeTo(id: string): DocumentFormat {
  if (!types[id]) throw new Error(`the document type “${id}” is not there`);
  return {
    ...structuredClone(manuscript),
    font: { ...fonts[id] },
    id,
    name: types[id].name,
    style: 'harvard',
  };
}

function fresh() {
  types = { plain: type('plain'), journal: type('journal'), mine: type('mine') };
  fonts = {
    plain: { ...manuscript.font },
    journal: { family: 'Journal Serif', size: manuscript.font.size },
    mine: { family: 'Journal Serif', size: 13 },
  };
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
  templatesComeTo: async (id: string) => comeTo(id),
  // A design that says the size of the text, as the type has it now.
  templatesDesign: async (id: string) => ({ styles: { text: { size: fonts[id].size } } }),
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

const { documents, documentRequest, templateName } = await import('./documents.svelte');
const { chooseType, holdTypes } = await import('./held-types.svelte');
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

/** A document of the type `id`, chosen for its top. */
async function aDocument(id: string) {
  const p = new Project(null);
  p.begin('Wrath');
  await chooseType(p, PROJECT, id, id);
  return p;
}

describe('a document holds its type as it was when it was chosen (record 0184)', () => {
  it('is given the design of its pages where it was held before types had any, and is else as it was', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    const { type, format } = p.node(PROJECT)!.heldType!;
    p.holdType(PROJECT, { type, format });
    expect(p.node(PROJECT)!.heldType!.design).toBeUndefined();
    // The type is another on the computer by now, and only its design is new to the document.
    fonts.mine = { family: 'Another', size: 15 };
    await changedOnTheComputer();
    const stop = holdTypes(p);
    await settled();
    const held = p.node(PROJECT)!.heldType!;
    expect(held.design).toEqual({ styles: { text: { size: 15 } } });
    expect(held.format.font).toEqual({ family: 'Journal Serif', size: 13 });
    stop();
  });

  it('is given the plain document as it is when it is made, by the watcher of an open document', async () => {
    fresh();
    await changedOnTheComputer();
    const p = new Project(null);
    p.begin('Wrath');
    expect(p.node(PROJECT)!.heldType).toBeNull();
    const stop = holdTypes(p);
    await settled();
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('plain');
    // The plain document changed afterwards does not reach it.
    fonts.plain.size = 14;
    await changedOnTheComputer();
    await settled();
    expect((await documents.formatFor(p, PROJECT)).font.size).toBe(manuscript.font.size);
    stop();
  });

  it('a type changed on the computer after it was chosen leaves the look as it was; chosen again, the look follows', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    p.setDocument(PROJECT, { style: 'apa' });
    fonts.mine.size = 15;
    await changedOnTheComputer();
    expect((await documents.formatFor(p, PROJECT)).font.size).toBe(13);
    // The type it has chosen again: taken as it is now, the document's own style kept.
    await chooseType(p, PROJECT, 'mine', null);
    const now = await documents.formatFor(p, PROJECT);
    expect(now.font).toEqual({ family: 'Journal Serif', size: 15 });
    expect(now.style).toBe('apa');
  });

  it('a type the computer has no more is kept by the documents that hold it, named and set as before', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    delete types.mine;
    await changedOnTheComputer();
    expect(documents.templateSummary('mine')).toBeUndefined();
    expect((await documents.formatFor(p, PROJECT)).font).toEqual({
      family: 'Journal Serif',
      size: 13,
    });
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
    await chooseType(p, chapter, 'journal', 'journal');
    expect(p.node(chapter)!.heldType?.type.id).toBe('journal');
    fonts.journal.family = 'Later Serif';
    await changedOnTheComputer();
    expect((await documentRequest(p, 'wrath', chapter)).template?.id).toBe('journal');
    expect((await documentRequest(p, 'wrath', PROJECT)).template?.id).toBe('plain');
    expect((await documentRequest(p, 'wrath', chapter)).design).toEqual(
      p.node(chapter)!.heldType?.design,
    );
    // Its pages are made by the design it holds, with what is said otherwise there and nowhere else.
    p.sayDesign(chapter, { 'styles/text/size': 9 });
    fonts.journal.size = 20;
    const size = { styles: { text: { size: manuscript.font.size } } };
    const asked = (at: string) => designAt(p, at, leanDocument(p, at));
    expect(asked(chapter)).toEqual({ design: size, changes: [{ 'styles/text/size': 9 }] });
    expect(asked(p.addChild(chapter)!)).toEqual(asked(chapter));
    expect(asked(PROJECT)).toEqual({ design: size });
    // Back to following the top: it says no type, and holds none.
    await chooseType(p, chapter, 'plain', undefined);
    expect(p.node(chapter)!.document.template).toBeUndefined();
    expect(p.node(chapter)!.heldType).toBeNull();
  });

  it('another type chosen lets go of what was said of the design it had, as one step of undo, and of nothing else', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    const size = (n: number) => ({ 'styles/text/size': n });
    p.sayDesign(PROJECT, size(11));
    p.sayDesign(chapter, size(9));
    const from = { steps: [{ block: 0 }], at: 0 };
    p.adjust(chapter, { on: 'paragraph', from, said: { size: 12 } });
    const said = () => [p.designSaid(PROJECT), p.designSaid(chapter), p.adjustedIn(chapter).length];
    // The same type taken anew is the same design.
    await chooseType(p, PROJECT, 'plain', null);
    expect(said()).toEqual([size(11), size(9), 1]);
    await chooseType(p, PROJECT, 'journal', 'journal');
    expect(said()).toEqual([{}, size(9), 1]);
    p.undo();
    expect(said()).toEqual([size(11), size(9), 1]);
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('plain');
    // A chapter that comes to have a type of its own, and to have none again.
    await chooseType(p, chapter, 'plain', 'plain');
    expect(p.designSaid(chapter)).toEqual(size(9));
    await chooseType(p, chapter, 'mine', 'mine');
    expect(said()).toEqual([size(11), {}, 1]);
    p.sayDesign(chapter, size(8));
    await chooseType(p, chapter, 'mine', undefined);
    expect(said()).toEqual([size(11), {}, 1]);
  });

  it('goes with the elements copied into another document, and the copy is set the same', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('plain');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    await chooseType(p, chapter, 'mine', 'mine');
    const q = new Project(null);
    q.begin('Another');
    const [copy] = makePortable(q, portable(p, [chapter]), { under: PROJECT });
    expect(q.node(copy)!.heldType).toEqual(p.node(chapter)!.heldType);
    delete types.mine;
    await changedOnTheComputer();
    expect((await documents.formatFor(q, copy)).font).toEqual({
      family: 'Journal Serif',
      size: 13,
    });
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
