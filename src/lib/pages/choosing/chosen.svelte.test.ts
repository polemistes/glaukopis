import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';
import type { Question } from '$lib/ui/confirm.svelte';

// What is asked is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    ['plain', 'novel', 'article'].map((id) => ({ id, name: id })),
  templatesKinds: async () => [],
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));
/** What is asked, and what the writer does with it before they answer. */
const asked = { all: [] as Question[], answer: (_: Question): boolean => true };
vi.mock('$lib/ui/confirm.svelte', async (original) => ({
  ...(await original<object>()),
  confirm: async (question: Question) => (asked.all.push(question), asked.answer(question)),
}));
vi.mock('$lib/styles/held-styles.svelte', () => ({ styleChosen: async () => {} }));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { chooseType } = await import('$lib/document/held-types.svelte');
const { clear, one, press, say, show, stubBrowser } = await import('../fields/testing');
const { chooseTypeTold } = await import('./chosen');
stubBrowser();
afterEach(() => {
  clear();
  Object.assign(asked, { all: [], answer: () => true });
});

/** A novel in which the writer has put an element among those of the type. */
async function novel() {
  const p = new Project(null);
  p.begin('The sea');
  p.addChild(PROJECT, { title: 'One', body: 'It rises.' });
  await chooseType(p, PROJECT, 'novel');
  const holds = p.ofTypeIn(PROJECT)!;
  const owl = p.addChild(holds, { title: 'An owl', body: 'Hoot.' })!;
  const cat = p.addChild(holds, { title: 'A cat', body: 'Miaow.' })!;
  /** What stands right under the document, and under those that are only in boxes. */
  const under = (id: string) => (p.tree().children.get(id) ?? []).map((of) => p.node(of)!.title);
  const stands = () =>
    (p.tree().children.get(PROJECT) ?? []).map((id) =>
      p.node(id)!.onlyInBoxes ? [p.node(id)!.title, ...under(id)] : p.node(id)!.title,
    );
  return { p, holds, owl, cat, stands };
}

describe('another type chosen, where the writer has something among what the old one brought', () => {
  it('asks what is to be kept, also where nothing else goes, and has it where new texts go, in one step of undo', async () => {
    const { p, owl, cat, stands } = await novel();
    const before = stands();
    asked.answer = ({ more, message }) => {
      expect(message).toBe('');
      show(more!.of, more!.props as Record<string, unknown>);
      expect(document.querySelectorAll('[data-kept] input:checked')).toHaveLength(2);
      press(one(`[data-kept="${cat}"] input`));
      say(one<HTMLInputElement>('[data-place-name]'), 'Beside the text');
      flushSync();
      return true;
    };
    expect(await chooseTypeTold(p, PROJECT, 'article')).toBe(true);
    expect(stands()).toContainEqual(['Beside the text', 'An owl']);
    expect([p.node(owl)?.title, p.node(cat)]).toEqual(['An owl', undefined]);
    p.undo();
    expect(stands()).toEqual(before);
  });

  it('asks no place where one is said, or where nothing is kept', async () => {
    const { p, cat, owl, stands } = await novel();
    const [chapter] = p.tree().children.get(PROJECT)!;
    p.setNewTextsIn(PROJECT, chapter);
    asked.answer = ({ more }) => {
      show(more!.of, more!.props as Record<string, unknown>);
      expect(document.querySelector('[data-kept-place]')).toBeNull();
      return true;
    };
    await chooseTypeTold(p, PROJECT, 'article');
    expect((p.tree().children.get(chapter) ?? []).map((id) => p.node(id)!.title)).toEqual([
      'An owl',
      'A cat',
    ]);
    p.undo();
    p.setNewTextsIn(PROJECT, null);
    clear();
    asked.answer = ({ more }) => {
      show(more!.of, more!.props as Record<string, unknown>);
      for (const id of [owl, cat]) press(one(`[data-kept="${id}"] input`));
      flushSync();
      expect(document.querySelector('[data-kept-place]')).toBeNull();
      return true;
    };
    await chooseTypeTold(p, PROJECT, 'article');
    expect(stands().filter((one) => Array.isArray(one))).toHaveLength(1);
    expect(p.node(PROJECT)!.newTextsIn).toBeNull();
  });

  it('asks nothing where all is as the type made it, and does nothing where it is given up', async () => {
    const { p, owl, cat, stands } = await novel();
    const before = stands();
    asked.answer = () => false;
    expect(await chooseTypeTold(p, PROJECT, 'article')).toBe(false);
    expect(stands()).toEqual(before);
    p.remove([owl, cat]);
    asked.all = [];
    expect(await chooseTypeTold(p, PROJECT, 'article')).toBe(true);
    expect(asked.all).toEqual([]);
  });
});
