import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('$lib/api/design', async () => {
  const { designShown } = await import('$lib/api/contract.generated');
  return { designShown: async () => designShown, designNumbers: () => new Promise(() => {}) };
});
const given: { text: string; html: string }[] = [];
vi.mock('$lib/references/copying', () => ({
  putWritten: async (written: Promise<{ text: string; html: string }>) =>
    void given.push(await written),
}));

import type { Block } from '$lib/api/text';
import { clipboard } from './clipboard.svelte';
import { elementsWritten, holdElements } from './copied-out';
import { writeBody } from './model/blocks';
import { Project } from './model/project.svelte';
import { paragraph } from './model/text';
import { PROJECT } from './model/types';

/** What elements that are copied give to other programs. */

const words = (text: string, name = 'text'): Block =>
  paragraph([{ kind: 'text', text, marks: { em: true } }], name);

function sea() {
  const project = new Project(null);
  project.begin('The sea');
  const add = (under: string, title: string, ...blocks: Block[]) => {
    const id = project.addChild(under, { title })!;
    if (blocks.length) writeBody(project.fragment(id, 'body')!, blocks);
    return id;
  };
  const north = add(PROJECT, 'The north', words('Cold.'), words('Ice', 'item'));
  const fjord = add(north, 'A fjord', words('Deep.'));
  const south = add(PROJECT, 'The south');
  return { project, north, fjord, south };
}

/** The elements of the HTML, each by its name and its words, without what is for other programs alone. */
function stands(html: string): string[] {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  return [...body.querySelectorAll('h1, h2, h3, p')].map(
    (el) => `${el.tagName.toLowerCase()} ${el.textContent}`,
  );
}

afterEach(() => void given.splice(0));

describe('elements that are copied, for other programs', () => {
  it('are their names as headings, by how deep they stand, and their texts, in the order of the text', async () => {
    const { project, north, south } = sea();
    // Chosen the other way about.
    const { html, text } = await elementsWritten(project, PROJECT, [south, north]);
    expect(stands(html)).toEqual([
      'h1 The north',
      'p Cold.',
      'p Ice',
      'h2 A fjord',
      'p Deep.',
      'h1 The south',
    ]);
    expect(html).toContain('<ul>');
    expect(html).toContain('<em>Cold.</em>');
    expect(text).toBe('The north\n\nCold.\n\n• Ice\n\nA fjord\n\nDeep.\n\nThe south');
  });

  it('stand as they do in the document that they are seen in, and as they were given where they lie on a surface', async () => {
    const { project, north, fjord, south } = sea();
    expect(stands((await elementsWritten(project, north, [fjord])).html)[0]).toBe('h1 A fjord');
    const given = await elementsWritten(project, PROJECT, [south, fjord], true);
    expect(given.text).toBe('The south\n\nA fjord\n\nDeep.');
  });

  it('are each as the kinds of its own document have it, also where nothing stands between two', async () => {
    const { project } = sea();
    const [one, chapter] = ['One', ''].map((title) => {
      const id = project.addChild(PROJECT, { title })!;
      writeBody(project.fragment(id, 'body')!, [words('Ice', 'note'), words('Snow', 'note')]);
      return id;
    });
    project.setDocument(chapter, { template: 'article' });
    project.sayDesign(PROJECT, { 'kinds/note/name': 'Note', 'kinds/note/basedOn': 'item' });
    const { html, text } = await elementsWritten(project, PROJECT, [one, chapter]);
    expect(text).toBe('One\n\n• Ice\n• Snow\n\nIce\n\nSnow');
    expect(html.match(/<li>/g)).toHaveLength(2);
  });

  it('are given as they are held, and only the last that were copied', async () => {
    const { project, north, fjord } = sea();
    holdElements(project, PROJECT, [north]);
    holdElements(project, PROJECT, [fjord]);
    expect(clipboard.held?.ids).toEqual([fjord]);
    await vi.waitFor(() => expect(given).toHaveLength(1));
    expect(given[0].text).toBe('A fjord\n\nDeep.');
  });
});
