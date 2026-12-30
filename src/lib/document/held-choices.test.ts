import { describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from './typed';

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    ['plain', 'novel', 'poster'].map((id) => ({ id, name: id })),
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { chooseType } = await import('./held-types.svelte');
const { heldAt } = await import('./documents.svelte');
const { changedOption, optionIn } = await import('./choices');
const { choicesOf, designNow, newChoice, newOption, sayChoice, takeOption } =
  await import('./held-choices');
const { valueAt } = await import('$lib/project/model/laid');
const { newForBox } = await import('./boxes');

async function aDocument(id: string) {
  const p = new Project(null);
  p.begin('The sea');
  await chooseType(p, PROJECT, id);
  return p;
}
type P = InstanceType<typeof Project>;
const step = (p: P, change: () => void) => {
  p.checkpoint();
  p.transact(change);
  p.checkpoint();
};
const choice = (p: P, id: string) => choicesOf(p, PROJECT).find((one) => one.id === id)!;
const chosen = (p: P, id: string) => optionIn(choice(p, id), designNow(p, PROJECT))?.id;
const choose = (p: P, id: string, option: string) =>
  step(p, () => {
    const one = choice(p, id);
    takeOption(
      p,
      PROJECT,
      one,
      one.options.find((of) => of.id === option)!,
    );
  });
const inBoxes = (p: P) =>
  [p.ofTypeIn(PROJECT), p.node(PROJECT)!.newTextsIn]
    .flatMap((of) => p.tree(PROJECT).children.get(of ?? '') ?? [])
    .map((id) => p.node(id)!.title);

describe('the choices of a document', () => {
  it('are those of its type, of which another option is chosen after it, with what its boxes show', async () => {
    const p = await aDocument('novel');
    expect(chosen(p, 'head')).toBe('none');
    expect(inBoxes(p)).toEqual(['Page number']);
    choose(p, 'head', 'title');
    expect([chosen(p, 'head'), chosen(p, 'page')]).toEqual(['title', '125x195mm']);
    expect(inBoxes(p)).toEqual(['Page number', 'Title']);
    choose(p, 'numbers', 'none');
    expect(inBoxes(p)).toEqual(['Title']);
    expect(chosen(p, 'numbers')).toBe('none');
    choose(p, 'head', 'none');
    p.undo();
    p.undo();
    expect([chosen(p, 'head'), chosen(p, 'numbers')]).toEqual(['title', 'foot']);
  });

  it('show none as chosen where something was changed since, and choosing one takes that away and nothing else', async () => {
    const p = await aDocument('novel');
    step(p, () =>
      p.sayDesign(PROJECT, {
        'pages/text/width': 400,
        'styles/text/size': 12,
        'pages/text': { top: 30 },
      }),
    );
    expect(chosen(p, 'page')).toBeUndefined();
    choose(p, 'page', '6x9in');
    expect(chosen(p, 'page')).toBe('6x9in');
    expect(p.designSaid(PROJECT)).toMatchObject({ 'styles/text/size': 12 });
    expect(p.designSaid(PROJECT)).not.toHaveProperty('pages/text/width');
    // What was said of the page as a whole, with nothing of the choice in it, holds as it did.
    expect(valueAt(designNow(p, PROJECT), 'pages/text')).toMatchObject({ width: 432, top: 30 });
  });

  it('are made in any document, and an option has whatever was changed while it was', async () => {
    const p = await aDocument('plain');
    expect(choicesOf(p, PROJECT)).toEqual([]);
    let id = '';
    let two = '';
    step(p, () => (id = newChoice(p, PROJECT)!));
    step(p, () => (two = newOption(p, PROJECT, id)!));
    const was = designNow(p, PROJECT);
    let element = '';
    step(p, () => {
      element = newForBox(p, PROJECT, { name: 'Dedication' });
      p.sayDesign(PROJECT, {
        'pages/text/boxes/new': { carries: { element }, top: 20 },
        'pages/text/height': 500,
      });
    });
    step(p, () =>
      sayChoice(p, PROJECT, id, changedOption(choice(p, id), two, was, designNow(p, PROJECT))),
    );
    const [one] = choice(p, id).options;
    expect(chosen(p, id)).toBe(two);
    choose(p, id, one.id);
    expect(chosen(p, id)).toBe(one.id);
    expect(designNow(p, PROJECT)).toEqual(was);
    // What the writer has written for it stays, and is in the box when that comes back.
    expect(inBoxes(p)).toEqual(['Dedication']);
    choose(p, id, two);
    expect(valueAt(designNow(p, PROJECT), 'pages/text/boxes/new/carries')).toEqual({ element });
    // It is one of the document's own, and stays where the type is taken anew, but not with another type.
    await chooseType(p, PROJECT, 'plain');
    expect(choicesOf(p, PROJECT).map((of) => of.id)).toEqual([id]);
    await chooseType(p, PROJECT, 'novel');
    expect(choicesOf(p, PROJECT).map((of) => of.id)).toEqual(
      typeOf('novel').choices!.map((of) => of.id),
    );
    p.undo();
    expect(choicesOf(p, PROJECT).map((of) => of.id)).toEqual([id]);
    expect(heldAt(p, PROJECT)?.type.id).toBe('plain');
  });
});
