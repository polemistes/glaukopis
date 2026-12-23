import { describe, expect, it } from 'vitest';
import type { Design } from '$lib/api/pages';
import type { Template } from '$lib/api/templates';
import { portable, portableWhole } from '$lib/projects/portable';
import { Project } from '../project.svelte';
import { PROJECT } from '../types';
import { ownPicturesIn } from './design-pictures';

const A = 'a'.repeat(64);
const B = 'b'.repeat(64);
const C = 'c'.repeat(64);

const image = (file: string, alt = '') => ({ image: { file, extension: 'svg', alt } });
const boxes = (file: string) => ({
  pages: { text: { boxes: { mark: { carries: image(file) } } } },
});
const type = (id: string) => ({ id, name: id }) as unknown as Template;

/** A document whose type has a mark on its pages, and what is said otherwise and of one page. */
function letter() {
  const project = new Project(null);
  project.begin('A letter');
  const first = project.addChild(PROJECT, { title: 'First' })!;
  const second = project.addChild(PROJECT, { title: 'Second' })!;
  project.holdType(PROJECT, { type: type('letter'), design: boxes(A) as unknown as Design });
  return { project, first, second, used: () => project.usedPictures().map((one) => one.hash) };
}

describe('the pictures that designs hold of their own', () => {
  it('are found wherever a box is said to carry one', () => {
    const found = (value: unknown, key?: string) =>
      ownPicturesIn(value, key).map((one) => one.file);
    expect(found(boxes(A))).toEqual([A]);
    expect(found({ left: { boxes: { mark: { carries: image(A) } } } }, 'design:pages/x')).toEqual([
      A,
    ]);
    // By the path of what is said, too.
    expect(found({ carries: image(B, 'The owl') }, 'design:pages/text/boxes/mark')).toEqual([B]);
    expect(found(image(B), 'design:pages/text/boxes/mark/carries')).toEqual([B]);
    // Something else by such a name is none.
    expect(found(image(B), 'design:styles/text')).toEqual([]);
    expect(found({ carries: { words: '{page}' } })).toEqual([]);
    expect(found({ carries: 'picture' })).toEqual([]);
  });

  it('are the pictures of the project, until nothing says them', () => {
    const { project, first, used } = letter();
    expect(used()).toEqual([A]);
    expect(project.summary().pictures).toEqual([A]);
    const path = 'pages/text/boxes/behind';
    project.sayDesign(PROJECT, { [path]: { carries: image(B, 'A cloud'), order: -1 } });
    expect(project.usedPictures()).toEqual([
      { hash: A, extension: 'svg', name: '' },
      { hash: B, extension: 'svg', name: 'A cloud' },
    ]);
    const id = project.adjust(first, {
      on: 'box',
      box: 'mark',
      from: { steps: ['name'], at: 0 },
      said: { carries: image(C) },
    });
    expect(used()).toEqual([A, B, C]);
    // What is said of a page of one element is that of it alone.
    expect(project.usedPictures(first).map((one) => one.hash)).toEqual([C]);
    project.letAdjustmentGo(first, id!);
    project.checkpoint();
    project.sayDesign(PROJECT, { [path]: undefined });
    expect(used()).toEqual([A]);
    project.undo();
    expect(used()).toEqual([A, B]);
  });

  it('go with an element that says them, with what is known of their files', () => {
    const { project, first } = letter();
    project.holdFile({ hash: A, name: 'owl.svg', extension: 'svg' }, null);
    project.holdFile({ hash: B, name: 'cloud.svg', extension: 'svg' }, null);
    project.sayDesign(first, { 'pages/text/boxes/behind/carries': image(B) });
    const named = (of: ReturnType<typeof portable>) => of.files?.map((file) => file.name).sort();
    expect(named(portable(project, [first]))).toEqual(['cloud.svg']);
    expect(named(portableWhole(project))).toEqual(['cloud.svg', 'owl.svg']);
  });

  it('are another where a picture is put in the place of one, and nothing else is', () => {
    const { project, first, used } = letter();
    const from = { steps: ['name' as const], at: 0 };
    const said = { carries: image(A, 'The owl'), showX: 0 };
    project.adjust(first, { on: 'box', box: 'mark', from, said });
    project.sayDesign(PROJECT, { 'pages/text/boxes/behind': { carries: image(B), order: -1 } });
    const undone = project.canUndo;
    expect(project.swapPicture(A, { hash: C, extension: 'png', name: 'owl.png' })).toBe(2);
    expect(used()).toEqual([C, B]);
    expect(project.adjustmentsOf(first)).toMatchObject([
      {
        box: 'mark',
        from,
        said: { carries: { image: { file: C, extension: 'png', alt: 'The owl' } } },
      },
    ]);
    expect(project.adjustmentsOf(first)[0].said.showX).toBe(0);
    expect(project.canUndo).toBe(undone);
    expect(project.swapPicture(A, { hash: C, extension: 'png', name: '' })).toBe(0);
  });
});
