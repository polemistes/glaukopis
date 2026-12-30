import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';

// The rows are mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    ['plain', 'novel'].map((id) => ({ id, name: id })),
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { paragraph } = await import('$lib/project/model/text');
const { chooseType } = await import('$lib/document/held-types.svelte');
const { kindBegins, kindKeysAt, kindSaid, kindsInMenu, sayKind, sayOrdinary } =
  await import('$lib/document/kinds-said');
const { kindsAt } = await import('$lib/project/model/document-kinds');
const { ordinaryIn } = await import('$lib/project/model/families');
const { makePortable, portableWhole } = await import('$lib/projects/portable');
const { clear, named, show, stubBrowser } = await import('../fields/testing');
const { default: KindRows } = await import('./KindRows.svelte');
stubBrowser();
afterEach(clear);

async function aDocument(type = 'novel') {
  const p = new Project(null);
  p.begin('The sea');
  p.setLanguage('nb');
  await chooseType(p, PROJECT, type);
  return p;
}

describe('what a document says of a kind of paragraph', () => {
  it('is what its type says of its keys and of the menu, and what the writer says otherwise', async () => {
    const p = await aDocument();
    expect(kindKeysAt(p, PROJECT)).toMatchObject({ '1': 'quote', '8': 'break' });
    const inMenu = (menu: 'paragraph' | 'words') =>
      kindsInMenu(p, PROJECT, menu, (id) => id).map(({ id }) => id);
    // As the type has them, one after another.
    const ofType = ['text', 'quote', 'epigraph', 'attribution', 'break', 'draft'];
    expect(inMenu('paragraph')).toEqual(ofType);
    expect(inMenu('words')).toEqual(['foreign', 'title']);
    expect(kindSaid(p, PROJECT, 'quote')).toMatchObject({ key: '1', menu: true });
    expect(kindSaid(p, PROJECT, 'title')).toMatchObject({ key: '', menu: false, wordsMenu: true });
    // A key that a kind is given is taken from the one that had it, and it has one alone.
    sayKind(p, PROJECT, 'quote', { key: '8', menu: false });
    expect(kindKeysAt(p, PROJECT)).toMatchObject({ '8': 'quote' });
    expect(kindKeysAt(p, PROJECT)).not.toHaveProperty('1');
    expect(kindSaid(p, PROJECT, 'break').key).toBe('');
    // One of the writer's own stands in the menu of what it was made for, until something is said of that.
    p.createPassageKind({ name: 'Letter', family: 'paragraph', basedOn: 'text' });
    const cry = p.createPassageKind({ name: 'Cry', family: 'words', basedOn: '' })!;
    const own = p.passageKinds[0].id;
    expect(inMenu('paragraph')).toEqual([...ofType.filter((id) => id !== 'quote'), own]);
    expect(new Set(inMenu('words'))).toEqual(new Set(['foreign', 'title', cry]));
    sayKind(p, PROJECT, 'quote', { key: '' });
    expect(Object.values(kindKeysAt(p, PROJECT))).not.toContain('quote');
    // The ordinary kind is as any other in this.
    sayKind(p, PROJECT, 'text', { key: '3', menu: false });
    expect(kindKeysAt(p, PROJECT)['3']).toBe('text');
    expect(inMenu('paragraph')).not.toContain('text');
  });

  it('is whether it is printed and kept as written and which menus it stands in, said where it is otherwise than without that', async () => {
    const p = await aDocument();
    const of = (kind: string) => {
      const { printed, asWritten, menu, wordsMenu } = kindSaid(p, PROJECT, kind);
      return { printed, asWritten, menu, wordsMenu };
    };
    const usual = { printed: true, asWritten: false, menu: true, wordsMenu: false };
    expect(of('quote')).toEqual(usual);
    expect(of('draft')).toEqual({ ...usual, printed: false });
    // What a kind is based on says it, until it says otherwise itself.
    const own = p.createPassageKind({ name: 'Aside', family: 'paragraph', basedOn: 'draft' })!;
    expect(of(own)).toEqual({ ...usual, printed: false });
    sayKind(p, PROJECT, own, { printed: true, asWritten: true, wordsMenu: true });
    expect(of(own)).toEqual({ ...usual, asWritten: true, wordsMenu: true });
    expect(p.designSaid(PROJECT)).toEqual({
      [`kinds/${own}/printed`]: true,
      [`kinds/${own}/asWritten`]: true,
      [`kinds/${own}/menu`]: true,
      [`kinds/${own}/wordsMenu`]: true,
    });
    // It stands in both, and in one of them alone.
    const inMenu = (menu: 'paragraph' | 'words') =>
      kindsInMenu(p, PROJECT, menu, (id) => id).some(({ id }) => id === own);
    expect([inMenu('paragraph'), inMenu('words')]).toEqual([true, true]);
    sayKind(p, PROJECT, own, { menu: false });
    expect([inMenu('paragraph'), inMenu('words')]).toEqual([false, true]);
    // As it is without a word, nothing is said.
    sayKind(p, PROJECT, own, { printed: false, asWritten: false, menu: true, wordsMenu: false });
    expect(p.designSaid(PROJECT)).toEqual({});
  });

  it('is which kind the ordinary paragraph is of, nothing where the type says the same', async () => {
    const p = await aDocument();
    sayOrdinary(p, PROJECT, 'quote');
    expect(p.designSaid(PROJECT)).toEqual({ ordinary: 'quote' });
    expect(ordinaryIn(kindsAt(p, PROJECT))).toBe('quote');
    expect(kindsInMenu(p, PROJECT, 'paragraph', (id) => id)[0].id).toBe('quote');
    sayOrdinary(p, PROJECT, 'text');
    expect(p.designSaid(PROJECT)).toEqual({});
    expect(ordinaryIn(kindsAt(p, PROJECT))).toBe('text');
  });

  it('is what a paragraph of it begins with, in the language of the document', async () => {
    const p = await aDocument();
    const id = p.createPassageKind({ name: 'Teorem', family: 'paragraph', basedOn: 'text' })!;
    expect(kindBegins(p, PROJECT, id)).toEqual([]);
    sayKind(p, PROJECT, id, { begins: { text: '@figure {count-i}.', kind: 'term' } });
    const marks = { kind: { name: 'term', lang: '' } };
    expect(kindBegins(p, PROJECT, id)).toMatchObject([
      { kind: 'text', text: 'Figur ', marks },
      { kind: 'field', says: 'count', written: 'i', marks },
      { kind: 'text', text: '.', marks },
      { kind: 'text', text: ' ', marks: {} },
    ]);
    sayKind(p, PROJECT, id, { begins: { text: '', kind: '' } });
    expect(p.designSaid(PROJECT)).toEqual({});
  });

  it('is of a caption said for what it is of, and nothing that stands at its kind is read', async () => {
    const p = await aDocument();
    const said = { begins: { text: 'Once {count}.', kind: '' } };
    for (const kind of ['caption', 'table-caption']) {
      p.sayDesign(PROJECT, { [`kinds/${kind}/begins`]: said.begins });
      expect(kindSaid(p, PROJECT, kind).begins).toEqual({ text: '', kind: '' });
      expect(kindBegins(p, PROJECT, kind)).toEqual([]);
      const before = p.designSaid(PROJECT);
      sayKind(p, PROJECT, kind, said);
      expect(p.designSaid(PROJECT)).toEqual(before);
    }
  });

  it('goes with the kind where the document is copied into another that has a kind of that name', async () => {
    const p = await aDocument();
    const id = p.createPassageKind({ name: 'Theorem', family: 'paragraph', basedOn: 'text' })!;
    sayKind(p, PROJECT, id, { key: '9', begins: { text: 'Theorem {count}.', kind: '' } });
    p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, [paragraph([], id)]));
    const there = new Project(null);
    there.begin('Another');
    there.createPassageKind({ name: 'Theorem', family: 'paragraph', basedOn: 'text' });
    const [copy] = makePortable(there, portableWhole(p), { under: PROJECT });
    const [kind] = there.passageKinds.filter(({ name }) => name === 'Theorem');
    expect(there.designSaid(copy)).toMatchObject({ 'keys/9': kind.id });
    expect(there.designSaid(copy)).toHaveProperty(`kinds/${kind.id}/begins`);
  });
});

describe('the rows of a kind', () => {
  it('say what one begins with as it is read, its key and a tick for all else', async () => {
    const p = await aDocument();
    const said: unknown[] = [];
    const props = {
      project: p,
      at: PROJECT,
      kind: 'quote',
      onsay: (now: unknown) => said.push(now),
    };
    const now = kindSaid(p, PROJECT, 'quote');
    show(KindRows, { ...props, said: { ...now, begins: { text: '@figure', kind: '' } } });
    expect(document.querySelector('[data-kind-begins]')!.textContent).toContain('Figur');
    const key = named<HTMLSelectElement>('Key');
    expect(key.selectedOptions[0].textContent).toBe('Ctrl+Alt+1');
    expect([...key.options].map((one) => one.textContent)).toContain('Ctrl+Alt+8 (Break)');
    key.value = '9';
    key.dispatchEvent(new Event('change', { bubbles: true }));
    const ticks = ['Printed', 'Kept as written', 'Paragraph kind menu', 'Words kind menu'];
    expect(ticks.map((name) => named(name).checked)).toEqual([true, false, true, false]);
    for (const name of ticks) named(name).click();
    flushSync();
    expect(said).toEqual([
      { key: '9' },
      ...[{ printed: false }, { asWritten: true }, { menu: false }, { wordsMenu: true }],
    ]);
  });

  it('have nothing that a paragraph begins with of a caption, and the menus alone of a kind of words', async () => {
    const p = await aDocument();
    const own = p.createPassageKind({ name: 'Map', family: 'paragraph', basedOn: 'caption' })!;
    const begins = (kind: string) => {
      show(KindRows, { project: p, at: PROJECT, kind, said: kindSaid(p, PROJECT, kind) });
      const there = ['begins', 'key'].filter((row) => document.querySelector(`[data-kind-${row}]`));
      const ticks = [...document.querySelectorAll<HTMLElement>('[data-kind-said]')];
      clear();
      return [...there, ...ticks.map(({ dataset }) => dataset.kindSaid)];
    };
    const ticks = ['printed', 'asWritten', 'menu', 'wordsMenu'];
    expect(begins('caption')).toEqual(['key', ...ticks]);
    expect(begins('table-caption')).toEqual(['key', ...ticks]);
    expect(begins(own)).toEqual(['begins', 'key', ...ticks]);
    expect(begins('title')).toEqual(['menu', 'wordsMenu']);
  });
});
