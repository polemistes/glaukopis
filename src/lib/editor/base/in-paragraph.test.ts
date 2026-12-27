import { EditorState, type Command, type Transaction } from 'prosemirror-state';
import { describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { bodyPlugins } from '../plugins';
import { edgeOf, insertCitation, insertFootnote, setKind, toggle } from './commands';

/** What is done where a text begins or ends with an image, and the cursor is in no paragraph. */

const { nodes, marks } = bodySchema;
const image = () => nodes.figure.create({ id: 'f', file: 'a'.repeat(64), extension: 'png' });

/** Does a command at an edge of a text that is an image alone: the state after it, in one change, and what stands in it. */
function done(edge: 'start' | 'end', command: Command) {
  const doc = bodySchema.node('doc', null, [image()]);
  const state = EditorState.create({
    doc,
    selection: edgeOf(doc, edge),
    plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
  });
  expect(command(state)).toBe(true);
  const all: Transaction[] = [];
  expect(command(state, (tr) => all.push(tr))).toBe(true);
  expect(all).toHaveLength(1);
  const after = state.apply(all[0]);
  const stands = after.doc.children.map((node) => [
    node.type.name,
    ...node.children.map((child) => child.type.name),
  ]);
  return { after, stands };
}

describe('at an image that is all a text has', () => {
  it('a citation is put in a paragraph, before the image or after it, and one goes on after it', () => {
    const cite = insertCitation([{ id: 'nagy' }]);
    const { after, stands } = done('end', cite);
    expect(stands).toEqual([['figure'], ['paragraph', 'citation']]);
    expect(after.selection.$from.nodeBefore?.type.name).toBe('citation');
    expect(done('start', cite).stands).toEqual([['paragraph', 'citation'], ['figure']]);
  });

  it('a note is put in one too, and is left selected, which opens it', () => {
    const { after, stands } = done('end', insertFootnote);
    expect(stands).toEqual([['figure'], ['paragraph', 'footnote']]);
    expect(after.selection.toJSON()).toEqual({ type: 'node', anchor: 2 });
  });

  it('a kind and a mark are of what is written next', () => {
    const list = done('end', setKind('item'));
    expect(list.after.selection.$from.parent.attrs.kind).toBe('item');
    const bold = done('end', toggle('strong'));
    expect(bold.after.storedMarks).toEqual([marks.strong.create()]);
    expect(
      bold.after.apply(bold.after.tr.insertText('b')).doc.lastChild!.firstChild!.marks,
    ).toHaveLength(1);
  });
});
