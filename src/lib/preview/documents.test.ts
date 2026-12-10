import { describe, expect, it, vi } from 'vitest';
import type { DocumentFormat } from '$lib/api/documents';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template, TemplateSummary } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** What the core says each type comes to: the plain document, and a journal of the application. */
const comeTo: Record<string, DocumentFormat> = {
  plain: { ...structuredClone(manuscript), id: 'plain', name: 'Plain document', style: 'chicago' },
  journal: {
    ...structuredClone(manuscript),
    id: 'journal',
    name: 'Journal',
    style: 'apa',
    font: { family: 'Journal Serif', size: 10 },
  },
};
const asked: string[] = [];

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> => [
    { id: 'plain', group: 'plain' },
    { id: 'journal', group: 'journal' },
  ],
  templatesPlainChanges: async () => null,
  templatesComeTo: async (id: string) => {
    asked.push(id);
    if (!comeTo[id]) throw new Error(`the document type “${id}” is not there`);
    return structuredClone(comeTo[id]);
  },
  templatesGet: async (id: string) => ({ id }),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
  toolsInfo: async () => ({ tools: {}, resources: '' }),
}));

const { documents, documentRequest } = await import('./documents.svelte');

/** A type of the writer's own as a document holds it: the type, and what it came to. */
const held = (id: string, format: Partial<DocumentFormat>): HeldType => ({
  type: {
    id,
    name: id,
    group: 'own',
    description: '',
    basedOn: 'journal',
    contents: [],
    kinds: [],
    passageKinds: [],
    requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
    outputs: [{ id: 'document', targets: ['pdf'] }],
  } satisfies Template,
  format: { ...structuredClone(comeTo.journal), ...format, id, name: id },
});

describe('what a type comes to for a document (records 0149, 0184)', () => {
  it('is what the document holds, else the core’s, and a type found nowhere is the plain document', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const b = p.addChild(PROJECT, { title: 'B' })!;
    const c = p.addChild(PROJECT, { title: 'C' })!;
    p.setDocument(a, { template: 'mine' });
    p.holdType(a, held('mine', { font: { family: 'Journal Serif', size: 13 }, style: 'mla' }));
    p.setDocument(b, { template: 'journal' });
    p.setDocument(c, { template: 'gone' });
    const mine = await documents.typeFormatAt(p, a);
    expect(mine.id).toBe('mine');
    expect(mine.font).toEqual({ family: 'Journal Serif', size: 13 });
    expect(mine.style).toBe('mla');
    expect(asked).not.toContain('mine');
    // Where the document holds none yet: the type as this computer has it.
    expect((await documents.typeFormatAt(p, b)).font.family).toBe('Journal Serif');
    expect((await documents.typeFormatAt(p, c)).style).toBe('chicago');
    // An element held another type than it says: it is read as lacking.
    p.setDocument(a, { template: 'journal' });
    expect((await documents.typeFormatAt(p, a)).font.size).toBe(10);
  });

  it('takes the reference style from the document’s changes over its type', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    p.setDocument(a, { template: 'journal' });
    await documents.typeFormat('journal');
    expect(documents.choice(p, a)).toEqual({
      template: 'journal',
      style: 'apa',
    });
    p.setDocument(a, { look: { style: 'mla' } });
    expect(documents.choice(p, a).style).toBe('mla');
    expect((await documents.formatFor(p, a)).style).toBe('mla');
  });
});

describe('a type of its own for an element (record 0181)', () => {
  it('holds where the typesetting starts at the element, and not where it starts higher up', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    p.setDocument(chapter, { template: 'journal' });
    // Typeset from the chapter: the chapter's type, and its look.
    const fromChapter = await documentRequest(p, 'wrath', chapter);
    expect(fromChapter.template?.id).toBe('journal');
    expect(fromChapter.format.font.family).toBe('Journal Serif');
    expect(fromChapter.style).toBe('apa');
    // Typeset from the top: the top's type, and the chapter in the top's look, with none of its own.
    const fromTop = await documentRequest(p, 'wrath', PROJECT);
    expect(fromTop.template?.id).toBe('plain');
    expect(fromTop.format.font.family).not.toBe('Journal Serif');
    expect(fromTop.style).toBe('chicago');
    expect(fromTop.document.looks ?? []).toEqual([]);

    // With a change of its own in Look as well: from the top, its stretch has the top's
    // font and style with its own change over them; from the chapter, its type's.
    p.setDocument(chapter, { look: { font: { size: 14 } } });
    const top = await documentRequest(p, 'wrath', PROJECT);
    const stretch = top.document.looks?.find((l) => l.element === chapter)?.format;
    expect(stretch?.font).toEqual({ ...top.format.font, size: 14 });
    expect(stretch?.font.family).not.toBe('Journal Serif');
    expect(stretch?.style).toBe('chicago');
    const own = await documentRequest(p, 'wrath', chapter);
    expect(own.format.font).toEqual({ family: 'Journal Serif', size: 14 });
    expect(own.style).toBe('apa');
  });
});
