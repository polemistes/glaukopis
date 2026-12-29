import { beforeEach, describe, expect, it } from 'vitest';
import type { KindsOfType, Template, TemplateSummary } from '$lib/api/templates';
import { writeBody } from '$lib/project/model/blocks';
import { kindsAt } from '$lib/project/model/document-kinds';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { documents } from './documents.svelte';
import { typesetFrom } from './held-types.svelte';
import {
  bringKind,
  bringKindsOf,
  bringLooks,
  bringPasted,
  copiedFrom,
  kindsOfAllTypes,
  kindsOfOthers,
} from './kinds-of-types';
import { designOfType, KINDS, kindsOfTypes, typeOf } from './typed';

/** A type of the writer's own, whose kind it carries beside its design, which says how that looks. */
const OWN: KindsOfType = {
  id: 'own-libretto',
  design: {
    kinds: { k1: { printed: true, menu: true } },
    styles: { k1: { colour: '@song', indentStart: 20 }, 'k1-after-line': { before: 3 } },
    colours: { song: '#446688' },
  },
  ownKinds: [{ id: 'k1', name: 'Aria', family: 'paragraph', basedOn: 'text' }],
};

beforeEach(() => {
  documents.kindsOfTypes = [...kindsOfTypes(), OWN];
  documents.templates = [
    ...kindsOfTypes().map(({ id }) => ({ id, name: id, group: typeOf(id).group })),
    { id: OWN.id, name: 'Libretto', group: 'own' },
  ] as TemplateSummary[];
});

/** A project whose document holds a type, with an element in it. */
function aDocument(type = 'novel') {
  const p = new Project(null);
  p.begin('Wrath');
  p.holdType(PROJECT, { type: { ...typeOf(type) } as Template, design: designOfType(type) }, true);
  const one = p.addChild(PROJECT, { title: 'One' })!;
  p.checkpoint();
  return { p, one };
}
const ids = (p: Project, at: string) => kindsAt(p, at).map(({ id }) => id);

describe('the kinds that the types bring', () => {
  it('are each there once for a text in no document, one of a type of the writer’s own by its name', () => {
    const all = kindsOfAllTypes();
    expect(new Set(all.map(({ id }) => id))).toEqual(new Set([...KINDS.map(({ id }) => id), 'k1']));
    expect(all).toHaveLength(KINDS.length + 1);
    expect(all.find(({ id }) => id === 'k1')?.name).toBe('Aria');
  });

  it('are offered by type where the document lacks them, those of each menu by themselves', () => {
    const { p, one } = aDocument();
    const offered = (menu: 'paragraph' | 'words') =>
      Object.fromEntries(
        kindsOfOthers(p, one, menu).map(({ id, kinds }) => [id, kinds.map((kind) => kind.id)]),
      );
    const ofParagraphs = offered('paragraph');
    expect(ofParagraphs.poems).toEqual(['line']);
    expect(new Set(ofParagraphs.play)).toEqual(new Set(['line', 'speaker', 'direction']));
    expect(ofParagraphs[OWN.id]).toEqual(['k1']);
    // A type that has nothing which the document lacks is not among them.
    expect(ofParagraphs).not.toHaveProperty('manuscript');
    const ofWords = offered('words');
    expect(new Set(ofWords.article)).toEqual(new Set(['term', 'mention']));
    expect(new Set(ofWords.play)).toEqual(new Set(['speaker', 'direction']));
  });

  it('are brought whole, with what they are based on and what their look names, in one step of undo', () => {
    const { p, one } = aDocument('letter');
    bringKind(p, one, 'novel', ['epigraph']);
    expect(ids(p, one)).toEqual(expect.arrayContaining(['epigraph', 'quote']));
    const said = p.designSaid(PROJECT);
    expect(said['kinds/epigraph/basedOn']).toBe('quote');
    expect(said['styles/epigraph']).toEqual(
      (designOfType('novel').styles as Record<string, unknown>).epigraph,
    );
    expect(Object.keys(said).some((path) => path.startsWith('keys/'))).toBe(false);
    p.undo();
    expect(p.designSaid(PROJECT)).toEqual({});

    bringKind(p, one, OWN.id, ['k1']);
    expect(p.passageKind('k1')?.name).toBe('Aria');
    expect(p.designSaid(PROJECT)).toMatchObject({
      'styles/k1': { colour: '@song', indentStart: 20 },
      'styles/k1-after-line': { before: 3 },
      'colours/song': '#446688',
    });
  });

  it('come with what is read in, but not one that the document has, or is to have of its type, or that nobody knows', () => {
    const { p, one } = aDocument();
    const of = ['quote', 'line', 'gone'];
    p.transact(() =>
      writeBody(
        p.fragment(one, 'body')!,
        of.map((kind) => paragraph([], kind)),
      ),
    );
    bringKindsOf(p, [one]);
    expect(ids(p, one)).toContain('line');
    expect(ids(p, one)).not.toContain('gone');
    // The quotation stays as the type of the document has it.
    expect(Object.keys(p.designSaid(PROJECT)).filter((path) => path.includes('quote'))).toEqual([]);

    // A document that has not been given its type yet has what that brings.
    const chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
    p.setDocument(chapter, { template: 'poems' });
    p.transact(() =>
      writeBody(p.fragment(chapter, 'body')!, [paragraph([], 'line'), paragraph([], 'code')]),
    );
    bringKindsOf(p, [chapter]);
    expect(ids(p, chapter)).toEqual(expect.arrayContaining(['code']));
    expect(p.designSaid(chapter)).not.toHaveProperty('kinds/line/name');
  });

  it('have the look that a type gives them where a document names them and says nothing of it', () => {
    const { p } = aDocument('letter');
    p.sayDesign(PROJECT, {
      'kinds/line/name': '@editor-verse',
      'kinds/speaker/name': '@editor-speaker',
      'styles/speaker/size': 9,
    });
    bringLooks(p, PROJECT);
    const { line, 'line-after-speaker': after } = designOfType('play').styles as Record<
      string,
      unknown
    >;
    const said = p.designSaid(PROJECT);
    expect([said['styles/line'], said['styles/line-after-speaker']]).toEqual([line, after]);
    // What the writer said of one stays, and nothing is said of what the type of the document has.
    expect(Object.keys(said).filter((path) => path.startsWith('styles/speaker'))).toEqual([
      'styles/speaker/size',
    ]);
    const novel = aDocument('novel').p;
    novel.sayDesign(PROJECT, { 'kinds/quote/name': '@editor-quotation' });
    bringLooks(novel, PROJECT);
    expect(Object.keys(novel.designSaid(PROJECT))).toEqual(['kinds/quote/name']);
  });

  it('go along with a chapter that is typeset by itself no more, and with one that is so from then on', async () => {
    const { p } = aDocument('letter');
    const chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
    p.setDocument(chapter, { template: 'poems' });
    p.holdType(chapter, { type: typeOf('poems'), design: designOfType('poems') }, true);
    p.transact(() => writeBody(p.fragment(chapter, 'body')!, [paragraph([], 'line')]));
    await typesetFrom(p, chapter, false);
    expect(ids(p, PROJECT)).toContain('line');
    p.undo();
    expect(ids(p, PROJECT)).not.toContain('line');

    const { p: poems, one } = aDocument('poems');
    poems.transact(() => writeBody(poems.fragment(one, 'body')!, [paragraph([], 'line')]));
    poems.holdType(one, { type: typeOf('letter'), design: designOfType('letter') }, true);
    await typesetFrom(poems, one, true);
    expect(poems.pagesOf(one)).toBe(one);
    expect(ids(poems, one)).toContain('line');
  });

  it('come with what is pasted, as the document has them that it was copied from, and else of a type', () => {
    const from = aDocument('poems');
    from.p.sayDesign(PROJECT, { 'styles/line/colour': '#aa0000' });
    const mine = from.p.createPassageKind({
      name: 'Refrain',
      family: 'paragraph',
      basedOn: 'line',
    })!;
    copiedFrom(from.p, from.one);
    const { p, one } = aDocument('letter');
    bringPasted(p, one, [mine, 'speaker', 'gone']);
    expect(p.passageKind(mine)).toMatchObject({ name: 'Refrain', basedOn: 'line' });
    expect(p.designSaid(PROJECT)['styles/line/colour']).toBe('#aa0000');
    expect(ids(p, one)).toEqual(expect.arrayContaining(['line', 'speaker', mine]));
    expect(ids(p, one)).not.toContain('gone');
  });
});
