import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PageMap } from '$lib/api/pages';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';

// The group is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    ['plain', 'novel', 'article', 'book'].map((id) => ({ id, name: id })),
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
const { chooseType } = await import('$lib/document/held-types.svelte');
const { choicesOf, designNow } = await import('$lib/document/held-choices');
const { valueAt } = await import('$lib/project/model/laid');
const { drawBox } = await import('../drawn-boxes');
const { all, clear, named, one, press, say, show, stubBrowser } = await import('../fields/testing');
const { Changing, optionChanged } = await import('./changing.svelte');
const { chooseTypeTold } = await import('./chosen');
const { default: Choices } = await import('./Choices.svelte');
const { default: OptionChanged } = await import('./OptionChanged.svelte');
stubBrowser();
afterEach(clear);

async function setUp(type = 'plain') {
  const project = new Project(null);
  project.begin('The sea');
  await chooseType(project, PROJECT, type);
  const changing = new Changing(project, PROJECT);
  show(Choices, { changing });
  show(OptionChanged, { changing, onkeys: () => {} });
  const step = (change: () => void) => {
    project.checkpoint();
    project.transact(change);
    project.checkpoint();
    flushSync();
  };
  return { project, changing, step };
}
/** What each choice is at, as its field shows it. */
const shown = () =>
  all<HTMLSelectElement>('select').map((field) => [
    field.getAttribute('aria-label'),
    field.selectedOptions[0]?.textContent,
  ]);
const add = (label: string) =>
  press(all('[data-add]').find((el) => el.textContent!.includes(label))!);
const pencil = (option: number) => press(all('[data-option-change]')[option]);
const choose = (choice: string, label: string) => {
  const field = named<HTMLSelectElement>(choice);
  field.value = [...field.options].find((option) => option.textContent === label)!.value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
};

describe('Choices, beside the pages', () => {
  it('are those of the type, and another option is chosen', async () => {
    const { project } = await setUp('novel');
    expect(shown().slice(0, 2)).toEqual([
      ['Page size', '125 × 195 mm'],
      ['Font', 'Libertinus Serif'],
    ]);
    choose('Page size', '6 × 9 in');
    expect(shown()[0]).toEqual(['Page size', '6 × 9 in']);
    expect(valueAt(designNow(project, PROJECT), 'pages/text/width')).toBe(432);
    project.undo();
    flushSync();
    expect(shown()[0]).toEqual(['Page size', '125 × 195 mm']);
  });

  it('are made, called something and changed: until Done all that is said is of that option alone', async () => {
    const { project, step } = await setUp();
    expect(shown()).toEqual([]);
    add('New choice');
    say(named('Name'), 'Page size');
    say(named('Option 1'), 'A5');
    add('New option');
    say(named('Option 2'), 'A4');
    expect(shown()).toEqual([['Page size', 'A5']]);
    pencil(1);
    expect(one('[data-option-changed]').textContent).toContain('Page size: A4');
    expect(shown()).toEqual([['Page size', 'A4']]);
    step(() => project.sayDesign(PROJECT, { 'pages/text/width': 595.28 }));
    // A box that is drawn meanwhile is of all pages made as that one, and not of that alone.
    const map = { boxes: [], design: 'text' } as unknown as PageMap;
    let box = '';
    step(() => (box = drawBox(project, PROJECT, map, { carries: 'nothing', top: 20 })!));
    expect(project.adjustedIn(PROJECT)).toEqual([]);
    press(one('[data-option-done]'));
    expect(all('[data-option-changed]')).toEqual([]);
    expect(shown()).toEqual([['Page size', 'A4']]);
    choose('Page size', 'A5');
    const now = () => designNow(project, PROJECT);
    expect(valueAt(now(), `pages/text/boxes/${box}`)).toBeUndefined();
    expect(valueAt(now(), 'pages/text/width')).toBeUndefined();
    choose('Page size', 'A4');
    expect(valueAt(now(), `pages/text/boxes/${box}/top`)).toBe(20);
    // Changed since, no option is shown.
    step(() => project.sayDesign(PROJECT, { 'pages/text/width': 600 }));
    expect(shown()).toEqual([['Page size', '']]);
    // And drawn when nothing is changed it is of its page alone.
    step(() => drawBox(project, PROJECT, map, { carries: 'nothing' }));
    expect(project.adjustedIn(PROJECT)).toHaveLength(1);
  });

  it('of a type of the program are changed in the same way, and options and choices are taken away', async () => {
    const { project, changing } = await setUp('novel');
    press(all('[data-choice-open]')[1]);
    say(named('Option 2'), 'With a nicer font');
    press(all('[data-option-remove]')[2]);
    expect(choicesOf(project, PROJECT)[1].options.map(({ id, name }) => [id, name])).toEqual([
      ['libertinus-serif', undefined],
      ['literata', 'With a nicer font'],
    ]);
    pencil(1);
    expect(one('[data-option-changed]').textContent).toContain('Font: With a nicer font');
    // Choosing another ends it, and the view that goes does too.
    choose('Font', 'Libertinus Serif');
    expect(changing.now).toBeNull();
    press(one('[data-choice-remove]'));
    expect(choicesOf(project, PROJECT).map(({ id }) => id)).toEqual([
      'page',
      'begins',
      'numbers',
      'head',
    ]);
  });

  it('are changed no more once the option is gone, and what is drawn is of its page alone again', async () => {
    const { project, step } = await setUp();
    add('New choice');
    add('New option');
    pencil(1);
    expect(optionChanged(project, PROJECT)).toBe(true);
    project.undo();
    flushSync();
    expect(all('[data-option-changed]')).toEqual([]);
    expect(optionChanged(project, PROJECT)).toBe(false);
    step(() =>
      drawBox(project, PROJECT, { boxes: [], design: 'text' } as unknown as PageMap, {
        carries: 'nothing',
      }),
    );
    expect(project.adjustedIn(PROJECT)).toHaveLength(1);
  });

  it('are those of the new type where another is chosen while an option is changed, which has nothing of the old', async () => {
    const { project, changing } = await setUp('article');
    changing.begin('numbers', 'foot');
    await chooseType(project, PROJECT, 'book');
    flushSync();
    expect(all('[data-option-changed]')).toEqual([]);
    expect(optionChanged(project, PROJECT)).toBe(false);
    changing.done();
    changing.choose('numbers', 'top');
    expect(valueAt(designNow(project, PROJECT), 'pages/text/width')).toBe(442.2);
  });

  it('are done with before the same type is taken anew, which keeps what was changed', async () => {
    const { project, changing, step } = await setUp('novel');
    changing.begin('numbers', 'none');
    step(() => project.sayDesign(PROJECT, { 'pages/text/bottom': 20 }));
    expect(await chooseTypeTold(project, PROJECT, 'novel')).toBe(true);
    flushSync();
    expect(changing.now).toBeNull();
    const bottom = () => valueAt(designNow(project, PROJECT), 'pages/text/bottom');
    changing.choose('numbers', 'foot');
    expect(bottom()).not.toBe(20);
    changing.choose('numbers', 'none');
    expect(bottom()).toBe(20);
  });
});
