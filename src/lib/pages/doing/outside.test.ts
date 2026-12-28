import { describe, expect, it, vi } from 'vitest';
import type { NumbersAsked } from '$lib/api/design';
import type { Block } from '$lib/api/text';

/** What the core tells of the numbers, in a text where every image has a count in its caption: that stands right after it. */
vi.mock('$lib/api/design', async () => {
  const { designShown } = await import('$lib/api/contract.generated');
  const figure = (_all: object, id: string | symbol) => {
    const number = String((Number(String(id).split('#')[1]) + 1) / 2);
    return { number, whole: number, called: `Figure ${number}`, label: 'Figure' };
  };
  return {
    designShown: async () => designShown,
    designNumbers: async (_: NumbersAsked) => ({
      ...{ elements: {}, fields: {}, is: {}, made: {}, notes: { at: 'foot', anew: [] } },
      things: new Proxy({}, { get: figure }),
    }),
  };
});
/** What was put on the clipboard of the system. */
const given: { text: string; html: string }[] = [];
vi.mock('$lib/references/copying', async (original) => ({
  ...(await original<object>()),
  putWritten: async (written: Promise<{ text: string; html: string }>) =>
    void given.push(await written),
}));

import { newCaption } from '$lib/document/captions';
import { numbering } from '$lib/figures/numbering.svelte';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { elementWith } from '../adding/picture';
import { thingCopied } from '../writing/copying';
import { copyForTexts } from './copying';
import { outsideOf } from './outside';

/** A paste as the web view hands it over. */
const pasted = (files: File[], said: Record<string, string> = {}) =>
  ({ files, getData: (type: string) => said[type] ?? '' }) as unknown as DataTransfer;

describe('what was copied elsewhere and is pasted on the pages', () => {
  const image = new File(['a'], 'Harbour.png', { type: 'image/png' });

  it('is an image, but not where there is text beside it, nor a file of another kind', () => {
    expect(outsideOf(pasted([image]))?.sign).toBe('Harbour.png 1');
    expect(outsideOf(pasted([image], { 'text/plain': 'The harbour' }))).toBeNull();
    expect(outsideOf(pasted([new File(['a'], 'a.pdf', { type: 'application/pdf' })]))).toBeNull();
    expect(outsideOf(pasted([], { 'text/html': '<p>The harbour</p>' }))).toBeNull();
  });

  it('is an image file of a file manager that says where it is as text beside it', () => {
    const path = '/home/me/Harbour.png';
    const file = new File([], 'Harbour.png', { type: 'image/png' });
    const said = { 'application/x-glaukopis-picture-paths': JSON.stringify([path]) };
    for (const text of ['', path, `file://${path}`])
      expect(outsideOf(pasted([file], { ...said, 'text/plain': text }))?.sign).toBe(path);
    expect(outsideOf(pasted([file], { ...said, 'text/plain': `See ${path}` }))).toBeNull();
  });

  it('is one image of a text of Glaukopis with its caption, and nothing where more was copied with it', async () => {
    const project = new Project(null);
    project.begin('The North');
    const picture = { hash: 'a'.repeat(64), name: 'owl.png', extension: 'png' };
    const [figure] = elementWith(picture).blocks;
    const caption = newCaption(project, PROJECT, 'figure');
    const words = paragraph([{ kind: 'text', text: 'The owl.', marks: {} }]);
    const blocks: Block[] = [figure, { ...caption, content: words.content }];
    writeBody(project.fragment(PROJECT, 'body')!, blocks);
    const place = { element: PROJECT, steps: [{ block: 0 }] };
    const { html } = await thingCopied(project, PROJECT, place);
    const found = outsideOf(pasted([], { 'text/html': html }));
    const id = 'id' in figure ? figure.id : '';
    expect(found).toMatchObject({ sign: id, id });
    expect(await found!.read()).toMatchObject([[{ kind: 'figure', id }, { name: 'caption' }]]);
    expect(outsideOf(pasted([], { 'text/html': `${html}<p>The owl.</p>` }))).toBeNull();
  });
});

describe('an image that is selected on the pages and copied', () => {
  /** The second image of a text, copied: its caption has its number in bold and a cross-reference in it. */
  async function copied() {
    const project = new Project(null);
    project.begin('The North');
    const storms = project.addChild(PROJECT, { title: 'Storms' })!;
    const id = project.addChild(PROJECT, { title: 'Ports' })!;
    const image = (n: string) =>
      elementWith({ hash: n.repeat(64), name: 'owl.png', extension: 'png' }).blocks[0];
    const words = (text: string) => ({ kind: 'text' as const, text, marks: {} });
    const caption = (...says: string[]) =>
      paragraph(
        [
          words('Figure '),
          { kind: 'field', says: 'count', marks: { strong: true } },
          ...says.map(words),
          { kind: 'crossref', target: storms, form: 'full' },
        ],
        'caption',
      );
    const [first, second] = [caption('. Quay, see '), caption('.\tHarbour,  see ')];
    writeBody(project.fragment(id, 'body')!, [image('a'), first, image('b'), second]);
    // What the numbers are is told a moment after they are asked for.
    numbering.of(project, PROJECT);
    await new Promise((done) => setTimeout(done, 250));
    given.length = 0;
    const thing = { kind: 'picture' as const, place: { element: id, steps: [{ block: 2 }] } };
    const way = { page: 1, box: { name: 'text', nth: 0 }, thing };
    copyForTexts({ project, at: PROJECT } as never, way as never);
    await vi.waitFor(() => expect(given).toHaveLength(1));
    return { caption: second, given: given[0] };
  }

  it('has its caption as it is read, with its own number and what it points to, for other programs', async () => {
    const { text, html } = (await copied()).given;
    const { body } = new DOMParser().parseFromString(html, 'text/html');
    const says = 'Figure 2.\tHarbour,  see Storms';
    expect(text).toBe(says);
    expect(body.textContent!.trim()).toBe(says);
    expect(body.querySelector('strong')?.textContent).toBe('2');
  });

  it('has the same caption where it is pasted on the pages, its marks, tabs and spaces too', async () => {
    const { caption, given } = await copied();
    const [blocks] = await outsideOf(pasted([], { 'text/html': given.html }))!.read();
    expect(blocks[1]).toEqual(caption);
  });
});
