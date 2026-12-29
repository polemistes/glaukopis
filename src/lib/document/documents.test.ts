import { describe, expect, it, vi } from 'vitest';
import type { DesignSaid, DesignShown } from '$lib/api/design';
import type { Template, TemplateSummary } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** The reference style of each type there is; any other id the core answers with the plain document. */
const styleOf: Record<string, string> = { plain: 'chicago', journal: 'apa' };
const asked: string[] = [];
/** The designs of which was asked what a text shows, each told with a step of Tab of its own. */
const shown: DesignSaid[] = [];

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> => [
    { id: 'plain', group: 'plain' },
    { id: 'journal', group: 'journal' },
  ],
  templatesGet: async (id: string) => {
    asked.push(id);
    const known = styleOf[id] ? id : 'plain';
    return { id: known, style: styleOf[known] };
  },
  templatesDesign: async () => ({}),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

vi.mock('$lib/api/design', () => ({
  designShown: async (said: DesignSaid): Promise<Partial<DesignShown>> => {
    shown.push(said);
    return { step: 40 + shown.length };
  },
}));

const { documents, documentRequest, typeAt } = await import('./documents.svelte');

/** A type of the writer's own as a document holds it. */
const held = (id: string, style: string): HeldType => ({
  type: {
    id,
    name: id,
    group: 'own',
    description: '',
    basedOn: 'journal',
    style,
    contents: [],
    kinds: [],
    passageKinds: [],
    requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
    outputs: [{ id: 'document', targets: ['pdf'] }],
  } satisfies Template,
});

describe('the type of a document', () => {
  it('is what the document holds, else the core’s, and a type found nowhere is the plain document', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const b = p.addChild(PROJECT, { title: 'B' })!;
    const c = p.addChild(PROJECT, { title: 'C' })!;
    p.setDocument(a, { template: 'mine' });
    p.holdType(a, held('mine', 'mla'));
    p.setDocument(b, { template: 'journal' });
    p.setDocument(c, { template: 'gone' });
    expect(await typeAt(p, a)).toMatchObject({ id: 'mine', style: 'mla' });
    expect(asked).not.toContain('mine');
    // Where the document holds none yet: the type as this computer has it.
    expect((await typeAt(p, b)).style).toBe('apa');
    expect((await typeAt(p, c)).style).toBe('chicago');
    // An element held another type than it says: it is read as lacking.
    p.setDocument(a, { template: 'journal' });
    expect((await typeAt(p, a)).style).toBe('apa');
  });

  it('is asked once what a text shows of its design, and what was told is kept until the new is there', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const told = () => new Promise((done) => setTimeout(done, 0));
    p.holdType(PROJECT, { ...held('mine', 'mla'), design: { styles: {} } });
    expect(documents.shownAt(p, a)).toBeUndefined();
    documents.shownAt(p, PROJECT);
    await told();
    expect(shown).toEqual([{ design: { styles: {} } }]);
    expect(documents.shownAt(p, a)?.step).toBe(41);
    // An element is in the document of what is typeset over it.
    p.sayDesign(PROJECT, { 'styles/text/size': 9 });
    expect(documents.shownAt(p, a)?.step).toBe(41);
    await told();
    expect(shown.at(-1)).toEqual({
      design: { styles: {} },
      changes: [{ 'styles/text/size': 9 }],
    });
    expect(documents.shownAt(p, a)?.step).toBe(42);
  });

  it('is asked with the kinds that the document has, each with what its design says of it', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const chapter = p.addChild(PROJECT, { title: 'A chapter' })!;
    p.setDocument(chapter, { template: 'journal' });
    const own = p.createPassageKind({ name: 'Letter', family: 'paragraph', basedOn: 'quote' })!;
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside', [`kinds/${own}/printed`]: false });
    const letter = { id: own, name: 'Letter', family: 'paragraph', basedOn: 'quote' };
    const ofBook = [
      { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: '' },
      { ...letter, printed: false },
    ];
    for (const [at, kinds] of [
      [PROJECT, ofBook],
      [chapter, [letter]],
    ] as const) {
      await documents.shownFor(p, at);
      expect(shown.at(-1)?.kinds).toEqual(kinds);
      expect((await documentRequest(p, 'wrath', at)).document.kinds).toEqual(kinds);
    }
  });

  it('takes the reference style the document says, its own or that of an element over it, else its type’s', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    p.setDocument(a, { template: 'journal' });
    await documents.templateOf('journal');
    expect(documents.choice(p, a)).toEqual({
      template: 'journal',
      style: 'apa',
    });
    p.setDocument(PROJECT, { style: 'theirs' });
    expect(documents.choice(p, a).style).toBe('theirs');
    p.setDocument(a, { style: 'mla' });
    expect(documents.choice(p, a).style).toBe('mla');
  });
});

describe('a type of its own for an element', () => {
  it('holds where the typesetting starts at the element, and not where it starts higher up', async () => {
    const p = new Project(null);
    p.begin('Wrath');
    const chapter = p.addChild(PROJECT, { title: 'A chapter', body: 'Its text.' })!;
    p.setDocument(chapter, { template: 'journal' });
    // Typeset from the chapter: the chapter's type.
    const fromChapter = await documentRequest(p, 'wrath', chapter);
    expect(fromChapter.template?.id).toBe('journal');
    expect(fromChapter.style).toBe('apa');
    // Typeset from the top: the top's type, and nothing of the chapter's own.
    const fromTop = await documentRequest(p, 'wrath', PROJECT);
    expect(fromTop.template?.id).toBe('plain');
    expect(fromTop.style).toBe('chicago');
  });
});
