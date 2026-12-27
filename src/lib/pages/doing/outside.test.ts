import { describe, expect, it } from 'vitest';
import type { Block } from '$lib/api/text';
import { newCaption } from '$lib/document/captions';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { elementWith } from '../adding/picture';
import { blocksCopied } from '../writing/copying';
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

  it('is one image of a text of Glaukopis with its caption, and nothing where more was copied with it', async () => {
    const project = new Project(null);
    project.begin('The North');
    const picture = { hash: 'a'.repeat(64), name: 'owl.png', extension: 'png' };
    const [figure] = elementWith(picture).blocks;
    const caption = newCaption(project, PROJECT, 'figure');
    const words = paragraph([{ kind: 'text', text: 'The owl.', marks: {} }]);
    const blocks: Block[] = [figure, { ...caption, content: words.content }];
    const html = async (all: Block[]) => ({
      'text/html': (await blocksCopied(project, PROJECT, all)).html,
    });
    const found = outsideOf(pasted([], await html(blocks)));
    const id = 'id' in figure ? figure.id : '';
    expect(found).toMatchObject({ sign: id, id });
    expect(await found!.read()).toMatchObject([[{ kind: 'figure', id }, { name: 'caption' }]]);
    expect(outsideOf(pasted([], await html([...blocks, words])))).toBeNull();
  });
});
