/**
 * The places that a document keeps in its texts, of a comment and of what was adjusted on the pages,
 * where an editor writes the words they are at anew: as it does with the rest of a paragraph.
 */

import { updateYFragment, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Project } from './project.svelte';
import { bodySchema } from './schema';
import { anchored } from './spots';
import { PROJECT } from './types';

interface Json {
  type: string;
  attrs?: Record<string, unknown>;
  content?: Json[];
  text?: string;
}

const words = (text: string): Json => ({ type: 'text', text });
const citation: Json = { type: 'citation', attrs: { items: [{ id: 'nagy' }] } };
const note: Json = { type: 'footnote', content: [words('Cf. Homer.')] };
const para = (...content: (string | Json)[]): Json => ({
  type: 'paragraph',
  content: content.map((one) => (typeof one === 'string' ? words(one) : one)),
});

const TEXT = [
  para('Before it.'),
  para('We sailed at dawn. The harbour of Piraeus was empty', citation, ', and so was the sea.'),
  para('Then we went ashore.'),
];

/** A document with a comment on some words of its second paragraph, and what was adjusted at them. */
function setUp(on = 'harbour of Piraeus') {
  const project = new Project(null);
  project.begin('The journey');
  const body = project.fragment(PROJECT, 'body')!;
  const write = (blocks: Json[]) =>
    updateYFragment(project.doc, body, bodySchema.nodeFromJSON({ type: 'doc', content: blocks }), {
      mapping: new Map(),
      isOMark: new Map(),
    });
  write(structuredClone(TEXT));
  project.undoManager.stopCapturing();
  const line = body.get(1) as Y.XmlElement;
  const all = (line.get(0) as Y.XmlText).toString();
  const at = all.indexOf(on);
  const place = (so: number, end = false) => Y.encodeRelativePosition(anchored(line, so, end));
  project.comment(PROJECT, { from: place(at), to: place(at + on.length), text: on }, 'Was it?');
  const steps = [{ block: 1 }];
  const ends = { from: { steps, at }, to: { steps, at: at + on.length } };
  project.adjust(PROJECT, { on: 'words', ...ends, said: { tracking: 2 } });
  project.undoManager.stopCapturing();

  /** An editor makes the text another. */
  const edit = (change: (blocks: Json[]) => void) => {
    const doc = yXmlFragmentToProseMirrorRootNode(body, bodySchema).toJSON() as Json;
    change(doc.content!);
    write(doc.content!);
  };
  /** The words between two places as they are now, a bar where a paragraph ends. */
  const between = (from: Uint8Array, to: Uint8Array) => {
    const at = (encoded: Uint8Array) =>
      Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(encoded), project.doc)!;
    const [begins, ends] = [at(from), at(to)];
    let out = '';
    let within = false;
    for (const line of body.toArray() as Y.XmlElement[]) {
      for (const [n, part] of [...line.toArray(), null].entries()) {
        for (const [is, end] of [
          [begins, false],
          [ends, true],
        ] as const)
          if (is.type === (line as unknown) && is.index === n) within = !end;
        if (!(part instanceof Y.XmlText)) continue;
        const text = part.toString();
        const start = begins.type === (part as unknown) ? begins.index : within ? 0 : null;
        const stop = ends.type === (part as unknown) ? ends.index : text.length;
        if (start !== null) out += text.slice(start, stop);
        within = (within || start !== null) && ends.type !== (part as unknown);
      }
      if (within) out += '|';
    }
    return out;
  };
  const commented = () => {
    const { passage } = [...project.comments.values()][0];
    return between(passage!.from, passage!.to);
  };
  const adjusted = () => {
    const [key] = [...project.yNodes.get(PROJECT)!.keys()].filter((k) => k.startsWith('adjust:'));
    const { from, to } = project.yNodes.get(PROJECT)!.get(key) as Record<string, Uint8Array>;
    return between(from, to);
  };
  return { project, body, edit, commented, adjusted };
}

/** Puts something into the words of a paragraph, after some of them. */
const putIn = (block: Json, after: string, ...things: Json[]) => {
  const n = block.content!.findIndex((one) => one.text?.includes(after));
  const text = block.content![n].text!;
  const at = text.indexOf(after) + after.length;
  const parts = [text.slice(0, at), ...things, text.slice(at)].filter((one) => one !== '');
  block.content!.splice(n, 1, ...parts.map((one) => (typeof one === 'string' ? words(one) : one)));
};

/** Divides a paragraph after some of its words. */
const divide = (blocks: Json[], n: number, after: string) => {
  putIn(blocks[n], after);
  const at = blocks[n].content!.findIndex((one) => one.text?.endsWith(after)) + 1;
  blocks.splice(n + 1, 0, { ...blocks[n], content: blocks[n].content!.splice(at) });
};

describe('words that are commented on', () => {
  const HERE = 'harbour of Piraeus';
  const cases: [string, (blocks: Json[]) => void, string?][] = [
    ['the paragraph is divided before them', (t) => divide(t, 1, 'at dawn.')],
    ['the paragraph is divided right after them', (t) => divide(t, 1, 'of Piraeus')],
    ['it is divided among them', (t) => divide(t, 1, 'The harbour'), 'harbour| of Piraeus'],
    ['a note is put in before them', (t) => putIn(t[1], 'at dawn.', note)],
    ['a new line is put in before them', (t) => putIn(t[1], 'at dawn. ', { type: 'hard_break' })],
    [
      'the paragraph is joined to the one before it',
      (t) => void t.splice(0, 2, para('Before it.', ...t[1].content!)),
    ],
    [
      'the first and the last word of the paragraph are written otherwise at once',
      (t) => {
        t[1].content![0].text = 'They sailed at dawn. The harbour of Piraeus was bare';
      },
    ],
  ];

  it('keep it through one thing after another', () => {
    const set = setUp('empty');
    const steps: ((blocks: Json[]) => void)[] = [
      (t) => divide(t, 1, 'at dawn.'),
      (t) => putIn(t[2], 'Piraeus', note),
      (t) => putIn(t[2], 'The', { type: 'hard_break' }),
      // The note goes, and the two paragraphs are one again.
      (t) =>
        void t[2].content!.splice(
          t[2].content!.findIndex((one) => one.type === 'footnote'),
          1,
        ),
      (t) => void t[1].content!.push(...t.splice(2, 1)[0].content!),
    ];
    for (const step of steps) {
      set.edit(step);
      expect([set.commented(), set.adjusted()]).toEqual(['empty', 'empty']);
    }
  });

  it.each(cases)('keep their comment where %s, and what was adjusted', (_, change, is = HERE) => {
    const set = setUp();
    expect([set.commented(), set.adjusted()]).toEqual([HERE, HERE]);
    set.edit(change);
    expect([set.commented(), set.adjusted()]).toEqual([is, is]);
    // And as that is undone, and done again.
    set.project.undo();
    expect([set.commented(), set.adjusted()]).toEqual([HERE, HERE]);
    set.project.redo();
    expect([set.commented(), set.adjusted()]).toEqual([is, is]);
  });

  it('keep it where they stand at the end of a text, before a citation', () => {
    const set = setUp('was empty');
    set.edit((t) => putIn(t[1], 'at dawn.', note));
    expect(set.commented()).toBe('was empty');
  });

  it('do not take it to other words, where they are deleted, or written over', () => {
    for (const other of ['', 'gulf of Corinth']) {
      const set = setUp();
      set.edit((t) => {
        t[1].content![0].text = t[1].content![0].text!.replace(HERE, other);
        putIn(t[1], 'at dawn.', note);
      });
      expect(HERE).not.toContain(set.commented() || 'nothing');
    }
  });
});
