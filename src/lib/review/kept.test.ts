import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Accepted, Moment, Piece, Place } from '$lib/history/types';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { acceptBlock, acceptStretch, blockAt, itemsOf, textOf } from './accepting';
import { accept, forget, forgetAccepted, readReview, referenceOf, settle, REVIEWS } from './kept';

// ---- a text in a document ----

/** A paragraph of text, a citation, and text again; and a second paragraph with a note. */
function text() {
  const doc = new Y.Doc();
  const body = doc.getXmlFragment('body');
  const first = new Y.XmlElement('paragraph');
  const second = new Y.XmlElement('paragraph');
  body.insert(0, [first, second]);
  const before = new Y.XmlText('The black cat');
  const citation = new Y.XmlElement('citation');
  const after = new Y.XmlText(' sat.');
  first.insert(0, [before, citation, after]);
  const note = new Y.XmlElement('footnote');
  note.insert(0, [new Y.XmlText('A note.')]);
  second.insert(0, [new Y.XmlText('Second.'), note]);
  return { doc, body, first, second, before, citation, after, note };
}

function resolve(doc: Y.Doc, bytes: Uint8Array) {
  const found = Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(bytes), doc);
  if (!found) throw new Error('not found');
  return found;
}

const place = (path: Place['path']): Place => ({ element: 'e', part: 'body', path });

/** What is accepted of a part of a block, from one of its signs as it stands to another, and what was taken out of it. */
function accepted(
  block: Y.XmlElement | null,
  path: Place['path'],
  from = 0,
  to = 0,
  pieces: Piece[] = [],
) {
  const [before, after, word] = [true, !!block, '7:9'];
  const passage = { place: place(path), block: word, kind: 'paragraph', before, after, pieces };
  return acceptStretch(block, { passage, pieces, now: { from, to }, whole: !block });
}

/** A piece that was taken out: items of one copy, one after another. */
const takenOut = (client: number, clock: number, text: string): Piece => ({
  status: 'removed',
  text,
  marks: {},
  by: 'a',
  items: { [client]: [[clock, clock + text.length]] },
  runs: [[client, clock, text.length]],
});

describe('the block a place names', () => {
  it('is found down the tree of blocks, and a note by its number in the paragraph', () => {
    const { body, first, second, note } = text();
    expect(blockAt(body, place([0]))).toBe(first);
    expect(blockAt(body, place([1]))).toBe(second);
    expect(blockAt(body, place([1, 'note', 0]))).toBe(note);
    expect(blockAt(body, place([2]))).toBeNull();
    expect(blockAt(body, place([1, 'note', 1]))).toBeNull();
  });

  it('of a name is its one line, and of a table none', () => {
    const doc = new Y.Doc();
    const title = doc.getXmlFragment('title');
    const line = new Y.XmlElement('title');
    title.insert(0, [line]);
    expect(blockAt(title, { element: 'e', part: 'title', path: [] })).toBe(line);
    const body = doc.getXmlFragment('body');
    const tabular = new Y.XmlElement('tabular');
    tabular.insert(0, [new Y.XmlElement('table')]);
    body.insert(0, [tabular]);
    expect(blockAt(body, place([0]))).toBeNull();
  });

  it('has the text the history counts: a thing that is no text is one sign', () => {
    const { first, second } = text();
    expect(textOf(first)).toBe('The black cat￼ sat.');
    expect(textOf(second)).toBe('Second.￼');
  });
});

describe('a stretch accepted', () => {
  it('goes from its first sign to its last, and holds what is to be seen', () => {
    const { doc, first, before } = text();
    const [one, ...more] = accepted(first, [0], 4, 10);
    expect(more).toEqual([]);
    expect(resolve(doc, one.from)).toMatchObject({ type: before, index: 4 });
    expect(resolve(doc, one.to)).toMatchObject({ type: before, index: 10 });
    const start = before._start!.id.clock;
    expect(one.visible).toEqual({ [doc.clientID]: [[start + 4, start + 10]] });
  });

  it('takes in what was deleted of it, and not what was deleted beside it', () => {
    const { doc, first, before } = text();
    const start = before._start!.id.clock;
    before.delete(4, 6); // "The cat", with "black " deleted where the stretch begins
    const clocks = (of: Accepted[]) =>
      of.map((a) => [a.from, a.to].map((p) => Y.decodeRelativePosition(p).item!.clock - start));
    expect(clocks(accepted(first, [0], 4, 7))).toEqual([[10, 12]]);
    const black = takenOut(doc.clientID, start + 4, 'black ');
    const [one, ...more] = accepted(first, [0], 4, 7, [black]);
    expect(more).toEqual([]);
    expect(clocks([one])).toEqual([[4, 12]]);
    expect(one.visible).toEqual({ [doc.clientID]: [[start + 10, start + 13]] });
  });

  it('of a whole block goes from its beginning to its end', () => {
    const { doc, first } = text();
    const one = acceptBlock(first, place([0]));
    expect(resolve(doc, one.from)).toMatchObject({ type: first, index: 0 });
    expect(resolve(doc, one.to)).toMatchObject({ type: first, index: first.length });
  });

  it('over a citation holds the citation, and what it says', () => {
    const { first, citation } = text();
    citation.setAttribute('mode', 'intext');
    const { visible } = accepted(first, [0], 10, 15)[0];
    for (const { client, clock } of [citation._item!.id, citation._map.get('mode')!.id])
      expect(visible[client].some(([a, b]) => clock >= a && clock < b)).toBe(true);
  });

  it('of a block that is gone is the block, and nothing in it is seen', () => {
    const [one, ...more] = accepted(null, [3], 0, 0, [
      takenOut(7, 10, 'Gone'),
      takenOut(7, 20, ' too'),
    ]);
    expect(more).toEqual([]);
    for (const end of [one.from, one.to])
      expect(Y.decodeRelativePosition(end).type).toMatchObject({ client: 7, clock: 9 });
    expect(one.visible).toEqual({});
  });

  it('of a block that is gone and held nothing is nothing: there is nothing to accept', () => {
    expect(accepted(null, [3])).toEqual([]);
  });

  it('counts items as the history does, in ranges for each copy', () => {
    expect(
      itemsOf([
        { client: 1, clock: 5 },
        { client: 1, clock: 6 },
        { client: 2, clock: 1 },
        { client: 1, clock: 9 },
        { client: 1, clock: 9 },
      ]),
    ).toEqual({
      1: [
        [5, 7],
        [9, 10],
      ],
      2: [[1, 2]],
    });
  });
});

// ---- what is kept ----

function moment(doc: Y.Doc, time: number): Moment {
  return { snapshot: Y.encodeSnapshot(Y.snapshot(doc)), time };
}

function stretch(n: number): Accepted {
  return {
    place: place([n]),
    from: new Uint8Array([n]),
    to: new Uint8Array([n + 1]),
    visible: { 1: [[n, n + 1]] },
  };
}

describe('what a person has reviewed', () => {
  it('begins with what they first accept, at the moment the changes were compared with', () => {
    const doc = new Y.Doc();
    expect(readReview(doc, 'anna')).toBeNull();
    const then = moment(doc, 1000);
    accept(doc, 'anna', then, [stretch(1)]);
    const review = readReview(doc, 'anna')!;
    expect(review.moment).toEqual(then.snapshot);
    expect(review.time).toBe(1000);
    expect(review.accepted).toEqual([stretch(1)]);
    expect(referenceOf(review)).toEqual({ moment: then.snapshot, accepted: [stretch(1)] });
  });

  it('never keeps an acceptance of nowhere, and passes over one an earlier version kept', () => {
    const doc = new Y.Doc();
    const empty: Accepted = {
      place: place([1]),
      from: new Uint8Array(),
      to: new Uint8Array(),
      visible: {},
    };
    accept(doc, 'anna', moment(doc, 1000), [empty]);
    expect(readReview(doc, 'anna')).toBeNull();
    accept(doc, 'anna', moment(doc, 1000), [stretch(1), empty]);
    expect(readReview(doc, 'anna')!.accepted).toEqual([stretch(1)]);
    // Written straight in, as before.
    const kept = doc.getMap<Y.Map<unknown>>(REVIEWS).get('anna')!;
    (kept.get('accepted') as Y.Array<Accepted>).push([empty]);
    expect(readReview(doc, 'anna')!.accepted).toEqual([stretch(1)]);
  });

  it('can forget what was accepted, and keep the moment it reviews from', () => {
    const doc = new Y.Doc();
    const then = moment(doc, 1000);
    accept(doc, 'anna', then, [stretch(1)], [{ key: 'k', state: 's' }]);
    forgetAccepted(doc, 'anna');
    expect(readReview(doc, 'anna')).toEqual({
      moment: then.snapshot,
      time: 1000,
      accepted: [],
      settled: [],
    });
    // One who has not begun has nothing to forget.
    forgetAccepted(doc, 'bo');
    expect(readReview(doc, 'bo')).toBeNull();
  });

  it('keeps each acceptance after the others, and from the moment it began', () => {
    const doc = new Y.Doc();
    accept(doc, 'anna', moment(doc, 1000), [stretch(1)]);
    accept(doc, 'anna', moment(doc, 2000), [stretch(2), stretch(3)]);
    const review = readReview(doc, 'anna')!;
    expect(review.time).toBe(1000);
    expect(review.accepted.map((a) => a.place.path[0])).toEqual([1, 2, 3]);
  });

  it('replaces what lies within what is accepted, where not all of a block can be counted', () => {
    const { doc, first, before, citation } = text();
    // A citation deleted: its content is collected, and what it held could be counted no more.
    first.delete(1, 1);
    expect(citation._item!.content).toBeInstanceOf(Y.ContentDeleted);
    const then = moment(doc, 1000);
    before.insert(4, 'very ');
    const [inner] = accepted(first, [0], 4, 9);
    accept(doc, 'anna', then, [inner]);
    // Apart from it, so not within: kept beside it.
    const [apart] = accepted(first, [0], 15, 17);
    accept(doc, 'anna', then, [apart]);
    expect(readReview(doc, 'anna')!.accepted).toEqual([inner, apart]);
    // Around the first: it replaces it.
    const [outer] = accepted(first, [0], 2, 12);
    accept(doc, 'anna', then, [outer]);
    expect(readReview(doc, 'anna')!.accepted).toEqual([apart, outer]);
  });

  it('keeps a change to an element once, as it was last accepted', () => {
    const doc = new Y.Doc();
    accept(doc, 'anna', moment(doc, 1), [], [{ key: 'element:x:moved', state: 'a' }]);
    accept(
      doc,
      'anna',
      moment(doc, 1),
      [],
      [
        { key: 'element:x:moved', state: 'b' },
        { key: 'element:y:added', state: '' },
      ],
    );
    expect(readReview(doc, 'anna')!.settled).toEqual([
      { key: 'element:x:moved', state: 'b' },
      { key: 'element:y:added', state: '' },
    ]);
  });

  it('becomes the present moment when nothing is left, with nothing accepted since', () => {
    const doc = new Y.Doc();
    accept(doc, 'anna', moment(doc, 1000), [stretch(1)], [{ key: 'k', state: 's' }]);
    doc.getMap('other').set('x', 1);
    const now = moment(doc, 5000);
    settle(doc, 'anna', now);
    expect(readReview(doc, 'anna')).toEqual({
      moment: now.snapshot,
      time: 5000,
      accepted: [],
      settled: [],
    });
  });

  it('is each person’s own, and is known to every copy of the project', () => {
    const doc = new Y.Doc();
    accept(doc, 'anna', moment(doc, 1000), [stretch(1)]);
    accept(doc, 'bo', moment(doc, 2000), [stretch(2)]);
    const copy = new Y.Doc();
    Y.applyUpdate(copy, Y.encodeStateAsUpdate(doc));
    expect(readReview(copy, 'anna')!.accepted).toEqual([stretch(1)]);
    expect(readReview(copy, 'bo')!.accepted).toEqual([stretch(2)]);
    forget(copy, 'anna');
    expect(readReview(copy, 'anna')).toBeNull();
  });

  it('is not undone with the writing of the project, and is saved with it', () => {
    const saved: Uint8Array[] = [];
    const p = new Project({
      append: async (u) => void saved.push(u),
      saveState: async () => {},
    });
    p.begin('Wrath');
    const element = p.addChild(PROJECT, { title: 'Mênis' })!;
    p.checkpoint();
    accept(p.doc, 'anna', moment(p.doc, 1), [stretch(1)]);
    p.undo();
    expect(p.node(element)).toBeUndefined();
    expect(readReview(p.doc, 'anna')!.accepted).toHaveLength(1);
  });
});
