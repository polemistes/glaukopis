import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Project } from './project.svelte';
import { moveSaidOfRest } from './things-said';
import type { Inline } from '$lib/api/text';
import { writeName } from './blocks';
import { blocksText, fillBody, readTitle } from './text';
import { PROJECT } from './types';

/** A document with a text at its top and two chapters, the first with a section in it. */
function aDocument() {
  const p = new Project(null);
  p.begin('Wrath');
  const one = p.addChild(PROJECT, { title: 'One', body: 'First.' })!;
  const scene = p.addChild(one, { title: 'Scene', body: 'A scene.' })!;
  const two = p.addChild(PROJECT, { title: 'Two', body: 'Second.\n\nMore of it.' })!;
  p.undoManager.clear();
  return { p, one, scene, two };
}

const lines = (p: Project, id: string) => blocksText(p.blocksOf(id)).split('\n').filter(Boolean);
const under = (p: Project, id: string) => p.tree().children.get(id) ?? [];

/** The paragraph of a text, and the words in it, for a comment on some of them. */
function passage(p: Project, id: string, block: number, from: number, to: number) {
  const paragraph = p.fragment(id, 'body')!.get(block) as Y.XmlElement;
  const words = paragraph.get(0) as Y.XmlText;
  const at = (index: number) =>
    Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(words, index));
  return { from: at(from), to: at(to), text: words.toString().slice(from, to) };
}
/** The words a comment's passage holds now. */
function held(p: Project, thread: string) {
  const { passage: on } = p.comments.get(thread)!;
  const place = (encoded: Uint8Array) =>
    Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(encoded), p.doc)!;
  const [a, b] = [place(on!.from), place(on!.to)];
  expect(a.type).toBe(b.type);
  return (a.type as Y.XmlText).toString().slice(a.index, b.index);
}

describe('an element deleted, and what is under its name kept', () => {
  it('has its text at the end of the last that stands before it, and one undo brings it back', () => {
    const { p, one, scene, two } = aDocument();
    expect(p.removeKeeping(two)).toBe(scene);
    expect(lines(p, scene)).toEqual(['A scene.', 'Second.', 'More of it.']);
    expect(under(p, PROJECT)).toEqual([one]);
    p.undo();
    expect(lines(p, scene)).toEqual(['A scene.']);
    expect(lines(p, two)).toEqual(['Second.', 'More of it.']);
  });

  it('has it at the end of the element over it where none is before it, and what is under it at its level', () => {
    const { p, one, scene, two } = aDocument();
    expect(p.removeKeeping(one)).toBe(PROJECT);
    // The top had nothing: no empty line is left over the text.
    expect(lines(p, PROJECT)).toEqual(['First.']);
    expect(p.fragment(PROJECT, 'body')!.length).toBe(1);
    expect(under(p, PROJECT)).toEqual([scene, two]);
  });

  it('is not deleted where its text has nowhere to go: the top, and after a clone', () => {
    const { p, one, scene, two } = aDocument();
    const clone = p.addChild(one, { title: 'Again' })!;
    p.setInclude(clone, two);
    expect(p.textGoesTo(two)).toBeNull();
    expect(p.removeKeeping(two)).toBeNull();
    expect(p.node(two)).toBeTruthy();
    expect(p.textGoesTo(clone)).toBe(scene);
    expect(p.removeKeeping(PROJECT)).toBeNull();
  });

  it('keeps the comments on its passages, each on its words, and lets those on itself go', () => {
    const { p, scene, two } = aDocument();
    const on = p.comment(two, passage(p, two, 1, 0, 4), 'Is it?')!;
    const itself = p.comment(two, null, 'All of it.')!;
    p.removeKeeping(two);
    expect(p.comments.get(on)?.element).toBe(scene);
    expect(held(p, on)).toBe('More');
    expect(p.comments.get(itself)).toBeUndefined();
  });
});

describe('elements joined', () => {
  it('keep the comments on all of them, those on a passage on its words', () => {
    const { p, scene, two } = aDocument();
    const on = p.comment(two, passage(p, two, 1, 0, 4), 'Is it?')!;
    const itself = p.comment(two, null, 'All of it.')!;
    const first = p.comment(scene, passage(p, scene, 0, 2, 7), 'Which?')!;
    p.undoManager.stopCapturing();
    p.joinElements([scene, two]);
    expect([on, itself, first].map((id) => p.comments.get(id)?.element)).toEqual([
      scene,
      scene,
      scene,
    ]);
    expect([held(p, on), held(p, first)]).toEqual(['More', 'scene']);
    p.undo();
    expect(p.comments.get(on)?.element).toBe(two);
    expect(held(p, on)).toBe('More');
  });
});

describe('a name that becomes a paragraph', () => {
  const name: Inline[] = [
    { kind: 'text', text: 'The ', marks: {} },
    { kind: 'text', text: 'Iliad', marks: { em: {} } },
    { kind: 'text', text: ' and H', marks: {} },
    { kind: 'text', text: '2', marks: { sub: {} } },
    { kind: 'text', text: 'O', marks: {} },
  ];
  /** The second chapter, with a name that is not plain. */
  function named() {
    const all = aDocument();
    const { p, two } = all;
    p.transact(() => writeName(p.fragment(two, 'title')!, name));
    return all;
  }

  it('keeps how its words look, where an element is joined to the one before it or to others', () => {
    const joined = [
      ({ p, scene, two }: ReturnType<typeof aDocument>) => p.moveText(two, scene, { named: true }),
      ({ p, scene, two }: ReturnType<typeof aDocument>) => p.joinElements([scene, two]),
    ].map((join) => {
      const all = named();
      join(all);
      return all.p.blocksOf(all.scene)[1];
    });
    const paragraph = { kind: 'paragraph', name: 'text', indent: 0, content: name };
    expect(joined).toEqual([paragraph, paragraph]);
  });

  it('or is the name of the first, where that had none', () => {
    const { p, scene, two } = named();
    p.setTitle(scene, '');
    p.joinElements([scene, two]);
    expect(readTitle(p.fragment(scene, 'title')!)).toEqual(name);
  });
});

describe('a text moved', () => {
  it('goes with its name and every comment where the element is joined', () => {
    const { p, scene, two } = aDocument();
    const on = p.comment(two, passage(p, two, 0, 0, 6), 'Why?')!;
    const itself = p.comment(two, null, 'All of it.')!;
    p.moveText(two, scene, { named: true });
    expect(lines(p, scene)).toEqual(['A scene.', 'Two', 'Second.', 'More of it.']);
    expect(held(p, on)).toBe('Second');
    expect(p.comments.get(itself)?.element).toBe(scene);
    expect(p.node(two)?.empty).toBe(true);
  });

  it('is made an element without a name, first under its own, where there is any', () => {
    const { p, one, two } = aDocument();
    expect(p.textToElement(PROJECT)).toBeNull();
    const made = p.textToElement(one)!;
    expect(p.node(one)?.empty).toBe(true);
    expect(p.node(made)).toMatchObject({ title: '' });
    expect(under(p, one)[0]).toBe(made);
    expect(lines(p, made)).toEqual(['First.']);
    expect(under(p, PROJECT)).toEqual([one, two]);
  });
});

/** What is said on the pages of an element's text: at which block, from which letter to which, and what. */
const adjusted = (p: Project, id: string) =>
  p
    .adjustmentsOf(id)
    .map(({ from, to, said }) => [JSON.stringify(from?.steps), from?.at, to?.at, said])
    .sort();

describe('what is adjusted on the pages within a text', () => {
  const at = (block: number, letter: number) => ({ steps: [{ block }], at: letter });

  it('goes with the text where the element is joined to the one before it, and one undo brings it back', () => {
    const { p, scene, two } = aDocument();
    p.adjust(two, { on: 'paragraph', from: at(0, 0), said: { size: 12 } });
    p.adjust(two, { on: 'words', from: at(1, 0), to: at(1, 4), said: { italic: true } });
    p.adjust(two, { on: 'paragraph', from: { steps: ['name'], at: 0 }, said: { size: 30 } });
    p.undoManager.stopCapturing();
    p.removeKeeping(two);
    // After the one paragraph that was there; what was said of the name goes with the name.
    expect(adjusted(p, scene)).toEqual([
      ['[{"block":1}]', 0, undefined, { size: 12 }],
      ['[{"block":2}]', 0, 4, { italic: true }],
    ]);
    p.undo();
    expect(adjusted(p, scene)).toEqual([]);
    expect(adjusted(p, two)).toHaveLength(3);
  });

  it('stands under the name that becomes a paragraph, and is tied to what it was tied to', () => {
    const { p, one, scene, two } = aDocument();
    const half = (of: string) => ({ tie: 't', with: of });
    p.adjust(two, { on: 'tie', from: at(1, 0), to: at(1, 4), said: half(one) });
    p.adjust(one, { on: 'tie', from: at(0, 0), to: at(0, 5), said: half(two) });
    p.moveText(two, scene, { named: true });
    expect(adjusted(p, two)).toEqual([]);
    expect(adjusted(p, scene)).toEqual([['[{"block":3}]', 0, 4, half(one)]]);
    expect(adjusted(p, one)).toEqual([['[{"block":0}]', 0, 5, half(scene)]]);
  });

  it('goes with each of the texts that several elements are joined of', () => {
    const { p, scene, two } = aDocument();
    p.adjust(two, { on: 'paragraph', from: at(1, 0), said: { size: 9 } });
    p.adjust(scene, { on: 'paragraph', from: at(0, 0), said: { size: 12 } });
    expect(p.joinElements([scene, two])).toBe(scene);
    // Under the one paragraph of the first stands the name of the other, and then its text.
    expect(adjusted(p, scene)).toEqual([
      ['[{"block":0}]', 0, undefined, { size: 12 }],
      ['[{"block":3}]', 0, undefined, { size: 9 }],
    ]);
  });

  it('goes with the rest of a text that is made an element, from the letter it is divided at', () => {
    const { p, two } = aDocument();
    p.adjust(two, { on: 'paragraph', from: at(0, 0), said: { size: 12 } });
    p.adjust(two, { on: 'words', from: at(0, 3), to: at(0, 5), said: { italic: true } });
    p.adjust(two, { on: 'paragraph', from: at(1, 0), said: { size: 9 } });
    const made = p.addChild(two, { title: 'Sec' })!;
    // Divided after the third letter of its first paragraph: what comes after that is there as well now.
    fillBody(p.fragment(made, 'body')!, 'ond.\n\nMore of it.');
    moveSaidOfRest(p, two, made);
    expect(adjusted(p, two)).toEqual([['[{"block":0}]', 0, undefined, { size: 12 }]]);
    expect(adjusted(p, made)).toEqual([
      ['[{"block":0}]', 0, 2, { italic: true }],
      ['[{"block":1}]', 0, undefined, { size: 9 }],
    ]);
  });
});

describe('a text that undo or redo brings back', () => {
  const at = (block: number, letter: number) => ({ steps: [{ block }], at: letter });
  /** The document as it is when it is opened again. */
  const opened = (p: Project) => {
    const again = new Project(null);
    again.load(Y.encodeStateAsUpdate(p.doc), []);
    return again;
  };

  it.each<[string, (p: Project, two: string, scene: string) => void]>([
    ['the element was removed', (p, two) => p.remove([two])],
    ['it was joined to another', (p, two, scene) => p.joinElements([scene, two])],
    ['its text was moved', (p, two) => p.removeKeeping(two)],
    ['a paragraph of it was deleted', (p, two) => p.fragment(two, 'body')!.delete(1, 1)],
  ])('has its comments and what was adjusted in it, also after closing: %s', (_, change) => {
    const { p, scene, two } = aDocument();
    const words = p.comment(two, passage(p, two, 1, 0, 4), 'Is it?')!;
    p.adjust(two, { on: 'paragraph', from: at(1, 0), said: { size: 12 } });
    p.adjust(two, { on: 'words', from: at(1, 0), to: at(1, 4), said: { italic: true } });
    const before = adjusted(p, two);
    expect(before).toHaveLength(2);
    // Twice, since what is brought back is another each time.
    for (let round = 0; round < 2; round++) {
      p.checkpoint();
      p.transact(() => change(p, two, scene));
      p.undo();
      const again = opened(p);
      expect(adjusted(again, two)).toEqual(before);
      expect(held(again, words)).toBe('More');
    }
  });

  it('leaves the steps of undo as they were: what was adjusted before it is taken back and done again', () => {
    const { p, two } = aDocument();
    const size = () => p.adjustmentsOf(two).map((one) => one.said.size);
    const id = p.adjust(two, { on: 'paragraph', from: at(1, 0), said: { size: 12 } })!;
    p.checkpoint();
    p.adjust(two, { on: 'paragraph', from: at(1, 0), said: { size: 14 } }, id);
    p.checkpoint();
    p.transact(() => p.fragment(two, 'body')!.delete(1, 1));
    for (let round = 0; round < 2; round++) {
      p.undo();
      expect(size()).toEqual([14]);
      p.undo();
      expect(size()).toEqual([12]);
      p.undo();
      expect(size()).toEqual([]);
      p.redo();
      expect(size()).toEqual([12]);
      p.redo();
      expect(size()).toEqual([14]);
      expect(adjusted(opened(p), two)).toEqual(adjusted(p, two));
      p.redo();
      expect(size()).toEqual([]);
    }
  });
});
