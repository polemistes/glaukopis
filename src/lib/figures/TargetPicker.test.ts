import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NumbersAsked } from '$lib/api/design';

// The picker is mounted and used, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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
// The popover watches its own size; jsdom has nothing that does.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
Element.prototype.scrollIntoView = () => {};

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { paragraph } = await import('$lib/project/model/text');
const { default: TargetPicker } = await import('./TargetPicker.svelte');

let done = () => {};
afterEach(() => done());

/** The picker over a document with one part, and what is picked in it. */
function setUp(form?: 'page') {
  const project = new Project(null);
  project.begin('The sea');
  const tides = project.addChild(PROJECT, { title: 'The tides', body: 'Twice a day.' })!;
  const picked: unknown[] = [];
  const target = document.body.appendChild(document.createElement('div'));
  const anchor = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0 };
  const picker = mount(TargetPicker, {
    target,
    props: {
      project,
      request: {
        anchor,
        at: PROJECT,
        by: form && { form },
        onpick: (one, by) => picked.push([one.id, by.numbering ?? by.form]),
      },
      onclose: () => {},
    },
  });
  flushSync();
  done = () => {
    void unmount(picker);
    target.remove();
  };
  const byPage = document.querySelector<HTMLInputElement>('[data-by-page]')!;
  return {
    project,
    tides,
    picked,
    byPage,
    row: () => document.querySelector<HTMLElement>('[data-index]')!,
  };
}

/** The core tells the numbers: here every count is the first of its label. */
vi.mock('$lib/api/design', () => ({
  // Its document type has no numbering, and it is not told how it looks.
  designShown: () => new Promise(() => {}),
  designNumbers: async ({ document }: NumbersAsked) => {
    const line = document.sections.flatMap((s) => s.blocks);
    const things = line.flatMap((b) => {
      if (b.kind !== 'paragraph') return [];
      const label = b.content[0]?.kind === 'text' ? b.content[0].text : '';
      return b.content.flatMap((i) =>
        i.kind === 'field' && i.id
          ? [[i.id, { whole: `${label}1`, called: `${label}1`, number: '1', label: label.trim() }]]
          : [],
      );
    });
    return {
      elements: {},
      things: Object.fromEntries(things),
      fields: {},
      is: {},
      notes: { at: 'foot', anew: [] },
      made: {},
    };
  },
}));

describe('choosing what the text points to', () => {
  it('has the counts under what they count, and gives one an id when it is first pointed to', async () => {
    const { project, tides, picked } = setUp();
    const count = { kind: 'field' as const, says: 'count' as const };
    const text = (text: string) => ({ kind: 'text' as const, text, marks: {} });
    writeBody(project.fragment(tides, 'body')!, [
      paragraph([text('Plate '), count, text('. The moon.')]),
      paragraph([text('('), count, text(')')]),
    ]);
    await new Promise((done) => setTimeout(done, 200));
    flushSync();
    const headings = [...document.querySelectorAll('.targets .heading')].map((h) => h.textContent);
    expect(headings).toEqual(['Plate', 'Count', 'Parts of the document']);
    const plate = document.querySelector<HTMLElement>('[data-kind="count"]')!;
    expect(plate.textContent?.replace(/\s+/g, ' ').trim()).toBe('Plate 1 The moon.');
    plate.click();
    const [id] = project.node(tides)!.set.map((s) => s.id);
    expect(id).toBeTruthy();
    expect(picked).toEqual([[id, 'full']]);
  });

  it('points as the document calls it, or by the number of its page where that is ticked', () => {
    const { tides, picked, byPage, row } = setUp();
    expect(byPage.checked).toBe(false);
    row().click();
    byPage.click();
    flushSync();
    row().click();
    expect(picked).toEqual([
      [tides, 'full'],
      [tides, 'page'],
    ]);
  });

  it('has the image of an element that was made of one, beside the element', async () => {
    const { project, tides } = setUp();
    const vase = { hash: 'a'.repeat(64), extension: 'jpg', name: 'vase.jpg' };
    const made = project.addPicture(vase, { under: tides }, { name: 'vase.jpg' });
    const body = project.fragment(made, 'body')!;
    const caption = [
      { kind: 'text' as const, text: 'Figure ', marks: {} },
      { kind: 'field' as const, says: 'count' as const },
      { kind: 'text' as const, text: '. A vase', marks: {} },
    ];
    writeBody(body, [...project.blocksOf(made), paragraph(caption, 'caption')]);
    await new Promise((done) => setTimeout(done, 200));
    flushSync();
    const kinds = [...document.querySelectorAll<HTMLElement>('[data-index]')].map((row) => [
      row.dataset.kind,
      row.textContent?.replace(/\s+/g, ' ').trim(),
    ]);
    expect(kinds).toEqual([
      ['figure', 'Figure A vase'],
      ['part', 'The tides'],
      ['part', 'vase.jpg'],
    ]);
  });

  it('has the words that are made a target by themselves, and points to them by their page', async () => {
    const { project, tides, picked, byPage } = setUp();
    const target = { id: 'moon' };
    writeBody(project.fragment(tides, 'body')!, [
      paragraph([
        { kind: 'text', text: 'Drawn by ', marks: {} },
        { kind: 'text', text: 'the ', marks: { target } },
        { kind: 'text', text: 'moon', marks: { em: true, target } },
      ]),
    ]);
    await new Promise((done) => setTimeout(done, 200));
    flushSync();
    const headings = [...document.querySelectorAll('.targets .heading')].map((h) => h.textContent);
    expect(headings).toEqual(['Parts of the document', 'Places in the text']);
    const words = document.querySelector<HTMLElement>('[data-kind="words"]')!;
    expect(words.textContent?.trim()).toBe('the moon');
    words.dispatchEvent(new PointerEvent('pointerenter'));
    flushSync();
    expect([byPage.checked, byPage.disabled]).toEqual([true, true]);
    words.click();
    expect(picked).toEqual([['moon', 'page']]);
  });

  it('points to words by the number that a numbering gives them, where one is chosen', async () => {
    const { project, tides, picked } = setUp();
    writeBody(project.fragment(tides, 'body')!, [
      paragraph([
        { kind: 'text', text: 'Drawn by', marks: {} },
        { kind: 'break' },
        { kind: 'text', text: 'the moon', marks: { target: { id: 'moon' } } },
      ]),
    ]);
    project.addNumberings(PROJECT, [{ id: 'L', name: 'Line', numbers: 'lines' }]);
    await new Promise((done) => setTimeout(done, 200));
    flushSync();
    const words = document.querySelector<HTMLElement>('[data-kind="words"]')!;
    words.dispatchEvent(new PointerEvent('pointerenter'));
    flushSync();
    const by = document.querySelector<HTMLSelectElement>('[data-by-numbering]')!;
    expect([...by.options].map((one) => one.textContent)).toEqual(['Its page number', 'Line: 2']);
    words.click();
    by.value = 'L';
    by.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
    words.click();
    expect(picked).toEqual([
      ['moon', 'page'],
      ['moon', 'L'],
    ]);
  });

  it('keeps to the page where what is replaced did, and is taken by Enter from there too', () => {
    const { tides, picked, byPage } = setUp('page');
    expect(byPage.checked).toBe(true);
    byPage.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(picked).toEqual([[tides, 'page']]);
  });
});
