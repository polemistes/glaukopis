import { describe, expect, it, vi } from 'vitest';
import type { DocumentFormat } from '$lib/api/documents';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { laidOver, type LookChanges } from '$lib/look/changes';
import { makePortable, portable } from '$lib/project/model/portable';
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

/** The types of this computer, and the writer's changes of the plain document. */
let types: Record<string, Template> = {};
let plainChanges: LookChanges | null = null;
const plainLook = (): DocumentFormat => ({
  ...laidOver({ ...structuredClone(manuscript) }, plainChanges ?? undefined),
  id: 'plain',
  name: 'Plain document',
  style: 'harvard',
});
/** What a type comes to, as the core works it out: its base's look with its own over it. */
function comeTo(id: string): DocumentFormat {
  const t = types[id];
  if (!t) throw new Error(`the document type “${id}” is not there`);
  if (id === 'plain') return plainLook();
  return { ...laidOver(comeTo(t.basedOn || 'plain'), t.look), id, name: t.name };
}

function fresh() {
  plainChanges = null;
  types = {
    plain: type('plain'),
    journal: type('journal', { look: { font: { family: 'Journal Serif' } } }),
    mine: type('mine', { basedOn: 'journal', look: { font: { size: 13 } } }),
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
    Object.values(types).map((t) => ({
      id: t.id,
      name: t.name,
      group: t.group,
      own: t.group === 'own',
    })),
  templatesPlainChanges: async () => plainChanges,
  templatesSavePlain: async (look: LookChanges) => {
    plainChanges = look;
  },
  templatesComeTo: async (id: string) => comeTo(id),
  templatesGet: async (id: string) => {
    if (!types[id]) throw new Error(`the document type “${id}” is not there`);
    return structuredClone(types[id]);
  },
  templatesSave: async (t: Template) => {
    types[t.id] = structuredClone(t);
    return structuredClone(t);
  },
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
  stylesRead: async () => '<style/>',
  toolsInfo: async () => ({ tools: {}, resources: '' }),
}));

const { documents, documentRequest, heldAt, templateName } = await import('./documents.svelte');
const { chooseType, holdTypes } = await import('./held-types.svelte');
const { holdStyles } = await import('./held-styles.svelte');
const { saveToType, changesOf } = await import('$lib/look/to-type');

/** Lets what was asked of the mocked core arrive, and what follows it run. */
async function settled() {
  for (let i = 0; i < 6; i++) {
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
  }
}

/** The computer's types changed: what the interface knows of them is read anew. */
async function changedOnTheComputer() {
  documents.forgetLooks();
  for (const id of Object.keys(types)) documents.forgetTemplate(id);
  await documents.reload();
}

/** A document of the type `id`, chosen for its top. */
async function aDocument(id: string) {
  const p = new Project(null);
  p.begin('Wrath');
  await chooseType(p, PROJECT, id, id);
  return p;
}

describe('a document holds its type as it was when it was chosen (record 0184)', () => {
  it('is given the plain document as it is when it is made, by the watcher of an open document', async () => {
    fresh();
    await changedOnTheComputer();
    const p = new Project(null);
    p.begin('Wrath');
    expect(p.node(PROJECT)!.heldType).toBeNull();
    const stop = holdTypes(p);
    await settled();
    expect(p.node(PROJECT)!.heldType?.type.id).toBe('plain');
    // The writer's plain document changed afterwards does not reach it.
    plainChanges = { font: { size: 14 } };
    await changedOnTheComputer();
    await settled();
    expect((await documents.formatFor(p, PROJECT)).font.size).toBe(manuscript.font.size);
    stop();
  });

  it('a type changed on the computer after it was chosen leaves the look as it was; chosen again, the look follows', async () => {
    fresh();
    await changedOnTheComputer();
    const p = await aDocument('mine');
    p.setDocument(PROJECT, { look: { font: { family: 'EB Garamond' } } });
    expect((await documents.formatFor(p, PROJECT)).font).toEqual({
      family: 'EB Garamond',
      size: 13,
    });
    types.mine = { ...types.mine, look: { font: { size: 15 } } };
    await changedOnTheComputer();
    expect((await documents.formatFor(p, PROJECT)).font.size).toBe(13);
    // The top of Look counts what the document sets otherwise than the type it holds.
    expect(changesOf(p, PROJECT).look).toBe(1);
    // The type it has chosen again: taken as it is now, the document's changes kept.
    await chooseType(p, PROJECT, 'mine', null);
    expect((await documents.formatFor(p, PROJECT)).font).toEqual({
      family: 'EB Garamond',
      size: 15,
    });
    expect(changesOf(p, PROJECT).look).toBe(1);
  });

  it('Save to the type changes the type and the document it is pressed in, and no other', async () => {
    fresh();
    await changedOnTheComputer();
    const here = await aDocument('mine');
    const other = await aDocument('mine');
    here.setDocument(PROJECT, { look: { font: { size: 16 } } });
    await saveToType(here, PROJECT);
    // The type: the change is in it.
    expect(types.mine.look).toEqual({ font: { size: 16 } });
    // This document: it holds the type as it is now, and looks as it did, with no change of its own.
    expect(heldAt(here)?.format.font.size).toBe(16);
    expect(here.node(PROJECT)!.document.look).toBeUndefined();
    expect((await documents.formatFor(here, PROJECT)).font.size).toBe(16);
    expect(changesOf(here, PROJECT).look).toBe(0);
    // The other document of the type: as it was.
    expect((await documents.formatFor(other, PROJECT)).font.size).toBe(13);
    // One step of undo takes it back.
    here.undo();
    expect(here.node(PROJECT)!.document.look).toEqual({ font: { size: 16 } });
    expect(heldAt(here)?.format.font.size).toBe(13);
  });

  it('a plain document putting its changes into the writer’s plain document holds it as it is now, and no other does', async () => {
    fresh();
    await changedOnTheComputer();
    const here = await aDocument('plain');
    const other = await aDocument('plain');
    here.setDocument(PROJECT, { look: { font: { size: 9 } } });
    await saveToType(here, PROJECT);
    expect(plainChanges).toEqual({ font: { size: 9 } });
    expect(heldAt(here)?.format.font.size).toBe(9);
    expect(here.node(PROJECT)!.document.look).toBeUndefined();
    expect((await documents.formatFor(other, PROJECT)).font.size).toBe(manuscript.font.size);
  });

  it('a type deleted from the computer is kept by the documents that hold it, named and set as before', async () => {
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
    // Its request for the pages: the type held, its look whole.
    const request = await documentRequest(p, 'wrath', PROJECT);
    expect(request.template?.id).toBe('mine');
    expect(request.format.font.size).toBe(13);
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
    types.journal = { ...types.journal, look: { font: { family: 'Later Serif' } } };
    await changedOnTheComputer();
    expect((await documentRequest(p, 'wrath', chapter)).format.font.family).toBe('Journal Serif');
    expect((await documentRequest(p, 'wrath', PROJECT)).format.font.family).not.toBe(
      'Journal Serif',
    );
    // Back to following the top: it says no type, and holds none.
    await chooseType(p, chapter, 'plain', undefined);
    expect(p.node(chapter)!.document.template).toBeUndefined();
    expect(p.node(chapter)!.heldType).toBeNull();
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
    p.setDocument(a, { look: { font: { size: 11 } } });
    await settled();
    expect(read).toHaveBeenCalled();
    expect(styled).toHaveBeenCalled();
    styled.mockRestore();
    types();
    styles();
  });
});
