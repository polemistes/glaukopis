import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Inline } from '$lib/api/text';
import type { DesignNumbers } from '$lib/api/design';

// What a cross-reference says is followed, so with the browser's Svelte: the tests otherwise run with the server's.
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
const none = { elements: {}, things: {}, fields: {}, is: {}, made: {} };
vi.mock('$lib/api/design', () => ({
  designShown: () => new Promise(() => {}),
  designNumbers: () =>
    Promise.resolve({ ...none, notes: { at: 'foot', anew: [] } } as DesignNumbers),
}));

const { flushSync } = await import('svelte');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { numbering } = await import('./numbering.svelte');
const { pointerShown, pointerText, waysTo } = await import('./pointing');

const t = (text: string, target?: string): Inline => ({
  kind: 'text',
  text,
  marks: target ? { target: { id: target } } : {},
});
const br: Inline = { kind: 'break' };
const place = (numbering: string): Inline => ({ kind: 'place', numbering });

let stop = () => {};
afterEach(() => stop());

function written() {
  const project = new Project(null);
  project.begin('A project');
  const [one, two] = ['One', 'Two'].map((title) => project.addChild(PROJECT, { title })!);
  writeBody(project.fragment(one, 'body')!, [
    paragraph([place('C'), place('V'), t('Sing, '), t('goddess', 'goddess'), br, t('the wrath')]),
  ]);
  writeBody(project.fragment(two, 'body')!, [
    paragraph([t('that '), t('brought', 'brought'), br, place('V'), t('many '), t('woes', 'woes')]),
    paragraph([{ kind: 'footnote', content: [t('In a note', 'noted')] }, t('and hurled')]),
  ]);
  project.addNumberings(PROJECT, [
    { id: 'C', name: 'Chapter', numbers: 'places' },
    { id: 'V', name: 'Verse', numbers: 'places', refers: '%{C}:%n' },
    { id: 'L', name: 'Line', numbers: 'lines', refers: 'l. %n' },
    { id: 'P', name: 'Line of the page', numbers: 'page-lines' },
    { id: 'Q', name: 'Quotation', numbers: 'paragraphs', kinds: { text: false } },
  ]);
  const document = { project, at: PROJECT };
  const says = (target: string, id: string) =>
    pointerText(document, target, { form: 'numbering', numbering: id });
  return { project, document, one, two, says };
}

describe('a cross-reference to the number of a place', () => {
  it('says that of the line it is in, and the last place before it, also in an element before', () => {
    const { says } = written();
    expect(['goddess', 'brought', 'woes'].map((id) => says(id, 'L'))).toEqual([
      'l. 1',
      'l. 3',
      'l. 4',
    ]);
    expect(['goddess', 'brought', 'woes'].map((id) => says(id, 'V'))).toEqual([
      '1:1',
      '1:1',
      '1:2',
    ]);
    // Only the pages know the lines of theirs.
    expect(says('woes', 'P')).toBe('Line of the page at “woes”');
    // Words in a note have that of what the note is called from.
    expect(says('noted', 'L')).toBe('l. 5');
  });

  it('is nothing where there is no such number: the numbering is gone, or does not hold there', () => {
    const { project, two, says } = written();
    expect([says('goddess', 'gone'), says('goddess', 'Q')]).toEqual(['', '']);
    expect(says('not there', 'L')).toBe('');
    project.turnNumbering(two, 'L', false);
    expect([says('goddess', 'L'), says('woes', 'L')]).toEqual(['l. 1', '']);
    project.removeNumbering(PROJECT, 'V');
    expect(says('woes', 'V')).toBe('');
  });

  it('is one of the ways to point to words, each by the name of the numbering; a part has none of them', () => {
    const { document, two } = written();
    const { byId } = numbering.of(document.project, PROJECT);
    const ways = (id: string) =>
      waysTo(document, byId.get(id)!).map((way) => [way.label, way.shown.text]);
    expect(ways('woes')).toEqual([
      ['Its page number', 'page of “woes”'],
      ['Chapter', '1'],
      ['Verse', '1:2'],
      ['Line', 'l. 4'],
      ['Line of the page', 'Line of the page at “woes”'],
    ]);
    expect(ways(two).map(([label]) => label)).not.toContain('Line');
  });

  it('names several that have no name as the list of the element has them', () => {
    const { project, document, two } = written();
    project.addNumberings(PROJECT, [
      { id: 'L1', numbers: 'lines' },
      { id: 'L2', numbers: 'lines' },
      { id: 'P1', numbers: 'page-lines' },
      { id: 'P2', numbers: 'page-lines' },
    ]);
    for (const id of ['L1', 'P1']) project.turnNumbering(two, id, false);
    const { byId } = numbering.of(project, PROJECT);
    const ways = waysTo(document, byId.get('woes')!).slice(-2);
    expect(ways.map((way) => [way.label, way.shown.text])).toEqual([
      ['Lines (2)', '4'],
      ['Lines on the page (2)', 'Lines on the page (2) at “woes”'],
    ]);
  });

  it('follows the words to another line, and what is said of a number', async () => {
    const { project, document, one, two } = written();
    const said: string[] = [];
    const told = () => new Promise((done) => setTimeout(done, 5)).then(() => flushSync());
    stop = $effect.root(() => {
      $effect(() => {
        const { text } = pointerShown(document, 'woes', { form: 'numbering', numbering: 'L' });
        if (said.at(-1) !== text) said.push(text);
      });
    });
    flushSync();
    project.sayNumber(
      { element: one, steps: [{ block: 0 }], at: 0 },
      { id: 'L', numbers: 'lines' },
      { number: '10' },
    );
    await told();
    // Moved to the other line, no line has another number.
    writeBody(project.fragment(two, 'body')!, [
      paragraph([t('that '), t('woes', 'woes'), br, place('V'), t('many brought')]),
      paragraph([t('and hurled')]),
    ]);
    await told();
    expect(said).toEqual(['l. 4', 'l. 13', 'l. 12']);
  });
});
