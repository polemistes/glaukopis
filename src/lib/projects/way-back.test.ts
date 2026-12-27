import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { changed, takeBack } from './way-back';

/** A project opened anew, as it is on the disk. */
function openedAnew(p: Project): Project {
  const again = new Project(null);
  again.load(Y.encodeStateAsUpdate(p.doc), []);
  return again;
}

describe('the way back of a change', () => {
  it('gives back what was taken away, with all that hung on it, in the project as it is opened anew', () => {
    const p = new Project(null);
    p.begin('Iliad');
    const book = p.addChild(PROJECT, { title: 'Book one' })!;
    const a = p.addChild(book, { title: 'Achilles', body: 'Sing, goddess, the wrath' })!;
    const son = p.addChild(a, { title: 'Peleus' })!;
    const h = p.addChild(book, { title: 'Hector' })!;
    const text = (p.fragment(a, 'body')!.get(0) as Y.XmlElement).get(0) as Y.XmlText;
    const place = (index: number, assoc: number) =>
      Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(text, index, assoc));
    p.comment(a, { from: place(6, 0), to: place(13, -1), text: 'goddess' }, 'Who?');
    p.comment(h, null, 'Look here');
    const link = p.addLink(h, a)!;
    const lanes = [{ element: a }, { element: h }];
    p.setTimeline(book, { lanes });
    const said = p.blocksOf(a);

    const back = changed(p, () => p.remove([a]));
    expect(p.node(a)).toBeUndefined();
    expect(p.links).toEqual([]);
    expect(p.node(book)?.timeline.lanes).toEqual([{ element: h }]);

    const again = openedAnew(p);
    again.addChild(book, { title: 'Written since' });
    again.transact(() => again.setTitle(h, 'Hector, son of Priam'));
    again.undoManager.clear();
    takeBack(again, back);
    expect(again.tree().children.get(book)?.slice(0, 2)).toEqual([a, h]);
    expect(again.tree().children.get(a)).toEqual([son]);
    expect(again.blocksOf(a)).toEqual(said);
    expect(again.links.map((l) => l.id)).toEqual([link]);
    expect(again.node(book)?.timeline.lanes).toEqual(lanes);
    expect(again.node(h)?.title).toBe('Hector, son of Priam');
    // It is no step of its own undo.
    expect(again.canUndo).toBe(false);
    // The comment is on the words it was on.
    const passage = again.comments.on(a)[0].passage!;
    const body = again.fragment(a, 'body')!.get(0) as Y.XmlElement;
    const at = (bytes: Uint8Array) => {
      const now = Y.createAbsolutePositionFromRelativePosition(
        Y.decodeRelativePosition(bytes),
        again.doc,
      );
      return [now?.type === body.get(0), now?.index];
    };
    expect([at(passage.from), at(passage.to)]).toEqual([
      [true, 6],
      [true, 13],
    ]);

    // Given back twice, or where it was never gone, it is left as it is.
    again.transact(() => again.setTitle(a, 'Achilles, son of Peleus'));
    takeBack(again, back);
    expect(again.node(a)?.title).toBe('Achilles, son of Peleus');
  });
});
