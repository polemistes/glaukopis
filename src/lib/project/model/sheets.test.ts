import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { migrate, needsMigration } from './migrate';
import { blocksText, readBody } from './text';
import { PROJECT } from './types';

const element = (
  name: string,
  attrs: Record<string, unknown>,
  ...children: (Y.XmlElement | Y.XmlText)[]
) => {
  const el = new Y.XmlElement(name);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value as string);
  el.insert(0, children);
  return el;
};
const words = (...runs: [string, Record<string, unknown>?][]) => {
  const text = new Y.XmlText();
  let at = 0;
  for (const [run, marks] of runs) {
    text.insert(at, run, marks ?? {});
    at += run.length;
  }
  return text;
};

/** A project as an earlier version kept it: a text with a sheet of rich text between two paragraphs, and a comment on words in it. */
function earlier() {
  const doc = new Y.Doc();
  const nodes = doc.getMap<Y.Map<unknown>>('nodes');
  const comments = doc.getMap<Y.Map<unknown>>('comments');
  doc.transact(() => {
    const n = new Y.Map<unknown>();
    n.set('parent', null);
    n.set('order', 'a0');
    n.set('title', new Y.XmlFragment());
    n.set('body', new Y.XmlFragment());
    nodes.set(PROJECT, n);
    (n.get('body') as Y.XmlFragment).insert(0, [
      element('paragraph', { kind: 'text' }, words(['Before'])),
      element(
        'rich',
        {},
        element(
          'paragraph',
          { kind: 'quote', indent: 1, hand: { align: 'center' } },
          words(
            ['Dear '],
            ['all', { size: { pt: 20 }, font: { family: 'Futura' }, strong: {} }],
            ['!', { colour: { value: '#a02020' }, ground: { value: '#ffe066' } }],
          ),
        ),
        element('paragraph', { kind: 'text' }, words(['An owl is here'])),
      ),
      element('paragraph', { kind: 'text' }, words(['After'])),
    ]);
  });
  const sheet = body(doc).get(1) as Y.XmlElement;
  const owl = (sheet.get(1) as Y.XmlElement).get(0) as Y.XmlText;
  const place = (index: number) =>
    Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(owl, index));
  doc.transact(() => {
    const thread = new Y.Map<unknown>();
    thread.set('element', PROJECT);
    thread.set('passage', { from: place(3), to: place(6), text: 'owl' });
    comments.set('c', thread);
  });
  return doc;
}

const body = (doc: Y.Doc) =>
  doc.getMap<Y.Map<unknown>>('nodes').get(PROJECT)!.get('body') as Y.XmlFragment;
const convert = (doc: Y.Doc) => doc.transact(() => migrate(doc, 'A project'));
const copy = (doc: Y.Doc) => {
  const other = new Y.Doc();
  Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
  return other;
};

/** The words a comment is on, as its places say. */
function commented(doc: Y.Doc): string {
  const passage = doc.getMap<Y.Map<unknown>>('comments').get('c')!.get('passage') as {
    from: Uint8Array;
    to: Uint8Array;
  };
  const [from, to] = [passage.from, passage.to].map((p) =>
    Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(p), doc)!,
  );
  expect(from.type).toBe(to.type);
  return (from.type as Y.XmlText).toString().slice(from.index, to.index);
}

describe('a sheet of rich text of an earlier version', () => {
  it('becomes ordinary text where it stood, its paragraphs kept and what was set by hand gone', () => {
    const doc = earlier();
    expect(needsMigration(doc)).toBe(true);
    const read = blocksText(readBody(body(doc)));
    convert(doc);
    expect(needsMigration(doc)).toBe(false);
    expect(
      body(doc)
        .toArray()
        .map((e) => (e as Y.XmlElement).nodeName),
    ).toEqual(Array(4).fill('paragraph'));
    expect(blocksText(readBody(body(doc)))).toBe(read);
    expect(readBody(body(doc))[1]).toEqual({
      kind: 'paragraph',
      name: 'quote',
      indent: 1,
      content: [
        { kind: 'text', text: 'Dear ', marks: {} },
        { kind: 'text', text: 'all', marks: { strong: {} } },
        { kind: 'text', text: '!', marks: { ground: { value: '#ffe066' } } },
      ],
    });
    expect(JSON.stringify(body(doc).toJSON())).not.toMatch(/hand|size|font|colour=|rich/);
  });

  it('keeps the comments on the words they are on', () => {
    const doc = earlier();
    expect(commented(doc)).toBe('owl');
    convert(doc);
    expect(commented(doc)).toBe('owl');
  });

  it('stands once where two computers made it ordinary text before they met', () => {
    const one = earlier();
    const other = copy(one);
    convert(one);
    convert(other);
    // Written on in both, after it.
    ((body(one).get(0) as Y.XmlElement).get(0) as Y.XmlText).insert(0, 'Long ');
    ((body(other).get(2) as Y.XmlElement).get(0) as Y.XmlText).insert(9, ' still');
    const numbers = [one.clientID, other.clientID];
    Y.applyUpdate(one, Y.encodeStateAsUpdate(other));
    Y.applyUpdate(other, Y.encodeStateAsUpdate(one));
    for (const doc of [one, other]) {
      expect(blocksText(readBody(body(doc)))).toBe(
        'Long Before\nDear all!\nAn owl is still here\nAfter',
      );
      expect(commented(doc)).toBe('owl');
    }
    // And each still writes under its own number.
    expect([one.clientID, other.clientID]).toEqual(numbers);
  });
});
