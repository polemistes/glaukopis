import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import type { Block, FigureBlock } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { onlyPicture, topIntoPart } from '$lib/notebook/one-picture';
import { deletePicture, picturesIn } from './pictures';

const words = (text: string): Block => paragraph([{ kind: 'text', text, marks: {} }]);
const picture = (file: string): FigureBlock => ({
  kind: 'figure',
  id: `f-${file}`,
  file,
  extension: 'jpg',
  name: `${file}.jpg`,
  alt: '',
  width: 100,
});

/** A document with a text for its top and one for each part, the parts named by the order they come in. */
function made(top: Block[], parts: Block[][] = []): Project {
  const p = new Project(null);
  p.begin('2026-12-11 14.22');
  const body = (id: string) => p.yNodes.get(id)!.get('body') as Y.XmlFragment;
  if (top.length) p.transact(() => writeBody(body(PROJECT), top));
  // One after another, each placed after the one before.
  parts.forEach((blocks, i) => {
    const id = p.addChild(PROJECT, { title: `part ${i + 1}` })!;
    if (blocks.length) p.transact(() => writeBody(body(id), blocks));
  });
  return p;
}

const files = (p: Project) => picturesIn(p)?.map((x) => x.figure.file) ?? null;

describe('a document of pictures', () => {
  it('is one whose every text holds one picture and nothing else, the top’s text possibly empty', () => {
    expect(files(made([picture('a')]))).toEqual(['a']);
    expect(files(made([], [[picture('a')], [picture('b')]]))).toEqual(['a', 'b']);
    expect(files(made([words('')], [[picture('a')]]))).toEqual(['a']);
  });

  it('is not one where a text holds words, or a part holds nothing, or there is no picture', () => {
    expect(files(made([words('A letter')]))).toBeNull();
    expect(files(made([picture('a'), words('said of it')]))).toBeNull();
    expect(files(made([], [[picture('a')], [words('words')]]))).toBeNull();
    expect(files(made([], [[picture('a')], []]))).toBeNull();
    expect(files(made([]))).toBeNull();
  });

  it('reads one picture alone in a text, empty paragraphs beside it left out', () => {
    expect(onlyPicture([words(''), picture('a'), words(' ')])?.file).toBe('a');
    expect(onlyPicture([picture('a'), picture('b')])).toBeNull();
  });

  it('moves the top’s one picture into a part of its own, named as the top, before another is added', () => {
    const p = made([picture('a')]);
    p.yNodes.get(PROJECT)!.set('made', '2026-12-11T14:22:00.000Z');
    expect(topIntoPart(p)).toBe(true);
    const [part] = p.tree().children.get(PROJECT)!;
    expect(p.node(part)?.title).toBe('2026-12-11 14.22');
    expect(p.yNodes.get(part)!.get('made')).toBe('2026-12-11T14:22:00.000Z');
    expect(picturesIn(p)?.map((x) => [x.element, x.figure.file])).toEqual([[part, 'a']]);
    // Once moved, there is nothing more to move.
    expect(topIntoPart(p)).toBe(false);
  });

  it('leaves a document whose pictures are parts already as it is', () => {
    const p = made([], [[picture('a')], [picture('b')]]);
    expect(topIntoPart(p)).toBe(false);
    expect(p.tree().children.get(PROJECT)).toHaveLength(2);
  });

  it('deletes a picture, a part or the top’s own, and says how many are left', () => {
    const p = made([], [[picture('a')], [picture('b')]]);
    const [first] = p.tree().children.get(PROJECT)!;
    expect(deletePicture(p, first)).toBe(1);
    expect(files(p)).toEqual(['b']);
    const q = made([picture('a')]);
    expect(deletePicture(q, PROJECT)).toBe(0);
    expect(q.blocksOf(PROJECT).every((b) => b.kind === 'paragraph')).toBe(true);
  });
});
