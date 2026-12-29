import { describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> => [{ id: 'play', name: 'play' }],
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { chooseType } = await import('$lib/document/held-types.svelte');
const { stylesOf } = await import('./styles');

describe('the styles of a document', () => {
  it('are all that its design has, each once and by what it is, with every kind that it has', async () => {
    const p = new Project(null);
    p.begin('The sea');
    await chooseType(p, PROJECT, 'play');
    const cry = p.createPassageKind({ name: 'Cry', family: 'words', basedOn: '' })!;
    const steps = p.createPassageKind({ name: 'Steps', family: 'paragraph', basedOn: 'numbered' })!;
    p.sayDesign(PROJECT, { 'styles/Pull quote/based': 'text' });
    const all = stylesOf(p, PROJECT);
    const styles = Object.keys(designOfType('play').styles as object);
    expect(styles.filter((name) => !all.some(({ kind }) => kind.id === name))).toEqual([]);
    const of = (id: string) => {
      const found = all.filter(({ kind }) => kind.id === id);
      return [found.length, found[0]?.kind.family, found[0]?.label];
    };
    expect(of('endnote-sign')).toEqual([1, 'words', 'Endnote, number']);
    // Those of lists are there though nothing is said of them.
    expect(of('item-sign')).toEqual([1, 'words', 'List, bullet']);
    expect(of('numbered-sign')).toEqual([1, 'words', 'Numbered list, number']);
    expect(of('todo-done-sign')).toEqual([1, 'words', 'To do, done, bullet']);
    expect(of(`${steps}-sign`)).toEqual([1, 'words', 'Steps, number']);
    expect(of('line-after-speaker')).toEqual([1, 'paragraph', 'Verse after Speaker']);
    expect(of('item-2')).toEqual([1, 'paragraph', 'List, level 2']);
    expect(of('heading')).toEqual([1, 'paragraph', 'All names']);
    expect(of('heading-1')).toEqual([1, 'paragraph', 'All names, level 1']);
    expect(of('heading-act')).toEqual([1, 'paragraph', 'Act, name']);
    expect(of('text')).toEqual([1, 'paragraph', 'Text']);
    expect(of('strong')).toEqual([1, 'words', 'Bold']);
    expect(of('code')).toEqual([1, 'words', 'Code in the line']);
    // A kind of another type is not there, and has no look here.
    for (const id of ['term', 'quote', 'epigraph']) expect(of(id)[0], id).toBe(0);
    expect(of('number-margin')).toEqual([1, 'words', 'Number in the margin']);
    expect(of('number-text')).toEqual([1, 'words', 'Number in the text']);
    expect(of(cry)).toEqual([1, 'words', 'Cry']);
    expect(of('Pull quote')).toEqual([1, 'paragraph', 'Pull quote']);
    // None is called as another.
    const labels = all.map(({ label }) => label);
    const twice = labels.filter((label, i) => labels.indexOf(label) !== i);
    expect(twice).toEqual([]);
  });

  it('have the kinds that this document says itself, and none that another of the project does', () => {
    const p = new Project(null);
    p.begin('The sea');
    const chapter = p.addChild(PROJECT, { title: 'Winds' })!;
    p.setDocument(chapter, { template: 'play' });
    p.sayDesign(chapter, { 'kinds/shout/name': 'Shout', 'kinds/shout/basedOn': 'numbered' });
    p.sayDesign(chapter, { 'kinds/ship/name': 'Ship', 'kinds/ship/wordsMenu': true });
    const said = (at: string) =>
      stylesOf(p, at).flatMap(({ kind: { id, family }, label }) =>
        /^(shout|ship)/.test(id) ? [`${label}: ${family}`] : [],
      );
    expect(said(chapter)).toEqual(['Ship: words', 'Shout: paragraph', 'Shout, number: words']);
    expect(said(PROJECT)).toEqual([]);
  });
});
