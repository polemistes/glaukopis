import type { Node } from 'prosemirror-model';
import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { deleteWithCaptions, groupAt, leaveCaption, setCaption } from '$lib/editor/base/captions';
import { insertEquation, insertFigure } from '$lib/editor/base/commands';
import { bodyPlugins } from '$lib/editor/plugins';
import { canStandBeside, standBeside } from '$lib/figures/placing';
import { formOf, saysForm } from '$lib/project/model/form';
import { Project } from '$lib/project/model/project.svelte';
import { bodySchema } from '$lib/project/model/schema';
import { bodyFacts, readBody } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import type { Inline } from '$lib/api/text';
import { emptyTable, insertTable, isBlank } from './commands';

/** Images in the cells of a table, in the text. */

let views: EditorView[] = [];
afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

const FILE = 'a'.repeat(64);
const image = { hash: FILE, extension: 'png', name: 'sky.png', width: 400 };
const BEGINS: Inline[] = [
  { kind: 'text', text: 'Figure ', marks: {} },
  { kind: 'field', says: 'count' },
];

/** A table of so many columns and one row, with the cursor in its first cell. */
function editor(columns = 2, begins: Inline[] = [], fragment?: Y.XmlFragment): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    captionBegins: (of) => (of === 'figure' ? begins : []),
  });
  const own = fragment ? [ySyncPlugin(fragment), saysForm(fragment)] : [];
  const view = new EditorView(place, {
    state: EditorState.create({ schema: bodySchema, plugins: [...own, ...plugins] }),
  });
  views.push(view);
  insertTable(emptyTable(1, columns, false))(view.state, view.dispatch);
  return view;
}

/** What the cells hold, each a word for what stands in it: the words of a paragraph, or the kind of a thing. */
function cells(v: EditorView): string[] {
  const out: string[] = [];
  v.state.doc.descendants((node) => {
    if (node.type.name !== 'table_cell') return true;
    const held = (one: Node) => (one.isTextblock ? `“${one.textContent}”` : one.type.name);
    out.push(node.children.map(held).join(' '));
    return false;
  });
  return out;
}

const whereIs = (v: EditorView, name: string) => {
  let found = -1;
  v.state.doc.descendants((node, pos) => {
    if (found < 0 && node.type.name === name) found = pos;
    return found < 0;
  });
  return found;
};
const outside = (v: EditorView) => v.state.doc.children.map((node) => node.type.name).join(' ');

describe('an image in the cell of a table', () => {
  it('is put where the cursor is, in the cell, and is all there is in one that was empty', () => {
    const v = editor(4);
    expect(isBlank(v.state.doc.child(0))).toBe(true);
    expect(insertFigure(image)(v.state, v.dispatch)).toBe(true);
    expect([cells(v), outside(v)]).toEqual([['figure', '“”', '“”', '“”'], 'tabular']);
    // It is selected, and writing goes on under it by Enter.
    expect((v.state.selection as NodeSelection).node.type.name).toBe('figure');
    // As large as it would be in the text: that much of a cell that has a fourth of it.
    expect(v.state.doc.nodeAt(whereIs(v, 'figure'))!.attrs.width).toBe(100);
    expect(isBlank(v.state.doc.child(0))).toBe(false);
    // Another is put after it, in the same cell, and a formula after the table, which no cell holds.
    insertFigure(image)(v.state, v.dispatch);
    expect(cells(v)[0]).toBe('figure figure');
    insertEquation(v.state, v.dispatch);
    expect([cells(v)[0], outside(v)]).toEqual(['figure figure', 'tabular equation']);
  });

  it('has its caption with it there, and what is done with that is as anywhere', () => {
    const v = editor(1, BEGINS);
    v.dispatch(v.state.tr.insertText('Seen'));
    insertFigure(image)(v.state, v.dispatch);
    expect(cells(v)).toEqual(['“Seen” figure “Figure ”']);
    v.dispatch(v.state.tr.insertText('. A sky.'));
    // Enter at its end goes on under it, in the cell.
    leaveCaption(v.state, v.dispatch);
    v.dispatch(v.state.tr.insertText('And more'));
    expect(cells(v)).toEqual(['“Seen” figure “Figure . A sky.” “And more”']);
    const at = whereIs(v, 'figure');
    expect(groupAt(v.state, at)!.nodes).toHaveLength(2);
    setCaption(at, false)(v.state, v.dispatch);
    expect(cells(v)).toEqual(['“Seen” figure “And more”']);
    setCaption(at, true)(v.state, v.dispatch);
    v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at)));
    deleteWithCaptions(v.state, v.dispatch);
    expect([cells(v), outside(v)]).toEqual([['“Seen” “And more”'], 'tabular']);
  });

  it('leaves an empty paragraph where it is taken out, and stands beside no other', () => {
    const v = editor(1, BEGINS);
    insertFigure(image)(v.state, v.dispatch);
    const at = whereIs(v, 'figure');
    v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at)));
    insertFigure(image)(v.state, v.dispatch);
    const second = groupAt(v.state, at)!.to;
    expect(v.state.doc.nodeAt(second)!.type.name).toBe('figure');
    expect(canStandBeside(v.state, second)).toBe(false);
    expect(standBeside(second)(v.state, v.dispatch)).toBe(false);
    for (let n = 0; n < 2; n++) {
      v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at)));
      deleteWithCaptions(v.state, v.dispatch);
    }
    expect(cells(v)).toEqual(['“”']);
  });

  it('is copied and pasted into another cell, and has an id of its own there', () => {
    const v = editor(2, BEGINS);
    insertFigure(image)(v.state, v.dispatch);
    const at = whereIs(v, 'figure');
    v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, at)));
    const slice = v.someProp('transformCopied', (f) => f(v.state.selection.content(), v))!;
    const { dom } = v.serializeForClipboard(slice);
    const last = v.state.doc.content.size - 4;
    v.dispatch(v.state.tr.setSelection(TextSelection.near(v.state.doc.resolve(last), -1)));
    v.pasteHTML(dom.innerHTML, new Event('paste') as ClipboardEvent);
    expect(cells(v)).toEqual(['figure “Figure ”', 'figure “Figure ”']);
    const ids: unknown[] = [];
    v.state.doc.descendants((node) => {
      if (node.type.name === 'figure') ids.push(node.attrs.id);
    });
    expect(new Set(ids).size).toBe(2);
  });

  it('is kept in the document, which says the form that has it, and is counted among its images', () => {
    const doc = new Y.Doc();
    const text = doc.getXmlFragment('text');
    const v = editor(2, BEGINS, text);
    expect(formOf(doc)).toBe(5);
    insertFigure(image)(v.state, v.dispatch);
    expect(formOf(doc)).toBe(7);
    const [table] = readBody(text);
    if (table.kind !== 'table') throw new Error(table.kind);
    expect(table.rows[0][0].content.map((b) => b.kind)).toEqual(['figure', 'paragraph']);
    const facts = bodyFacts(readBody(text));
    expect(facts.set.map((s) => s.kind)).toEqual(['table', 'figure', 'count']);
  });

  it('is among the images of a project, and is given a caption with the others', () => {
    const p = new Project(null);
    p.begin('A book');
    const v = editor(2, [], p.fragment(PROJECT, 'body')!);
    insertFigure(image)(v.state, v.dispatch);
    expect(p.usedPictures().map(({ hash }) => hash)).toEqual([FILE]);
    const lacks = () => p.lackingCaptions(PROJECT).map(({ of, what }) => `${of}: ${what}`);
    expect(lacks()).toEqual(['table: caption', 'figure: caption']);
    const begins = (of: string) =>
      of === 'figure'
        ? { kind: 'paragraph' as const, name: 'caption', indent: 0, content: BEGINS }
        : null;
    p.addCaptions(PROJECT, begins);
    expect(lacks()).toEqual(['table: caption']);
    expect(cells(v)[0]).toBe('figure “Figure ”');
  });
});
