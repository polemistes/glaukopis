import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import type { Spot } from '$lib/api/pages';
import { groupAt } from './base/captions';
import { bodyPlugins } from './plugins';
import { bodySchema } from '$lib/project/model/schema';
import { standBeside } from '$lib/figures/placing';
import { writeBody } from '$lib/project/model/blocks';
import type { Adjustment } from '$lib/project/model/changing/designs';
import { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline, TableBlock } from '$lib/api/text';
import { blocksText, bodyFacts } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { holderOf } from './project-holder';
import { saidWithin, thingsOf } from '$lib/project/model/things-said';
import { forgetLeft, thingLeaves, thingsMoved } from './things-moved';

/** What was said on the pages of a table, an image and a formula, where the thing is moved (`things-moved.ts`). */

let views: EditorView[] = [];
afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  forgetLeft();
  document.body.innerHTML = '';
});

const para = (text: string): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content: text ? [{ kind: 'text', text, marks: {} }] : [],
});

const table = (id: string): TableBlock => ({
  kind: 'table',
  id,
  rows: [
    ['Name', 'Oars', 'Crew'],
    ['Argo', '50', ''],
    ['', '', ''],
  ].map((row, r) =>
    row.map((text) => ({ content: [para(text)], colspan: 1, rowspan: 1, header: r === 0 })),
  ),
  width: 80,
});

const figure: Block = {
  kind: 'figure',
  id: 'f',
  file: 'a'.repeat(64),
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
};

const equation: Block = { kind: 'equation', id: 'e', tex: 'a^2+b^2' };

const caption: Block = {
  kind: 'paragraph',
  name: 'caption',
  indent: 0,
  content: [{ kind: 'text', text: 'The sea', marks: {} }],
};

/** A document whose text is these blocks, with nothing to undo. */
function project(blocks: Block[]): Project {
  const p = new Project(null);
  p.begin('A book');
  p.transact(() => writeBody(p.fragment(PROJECT, 'body')!, blocks));
  p.undoManager.clear();
  return p;
}

/** The text of an element in an editor, as it is shown in the window. */
function editor(p: Project, element = PROJECT): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    isElsewhere: (id) => holderOf(p).isElsewhere!(element, id),
  });
  const state = EditorState.create({
    schema: bodySchema,
    plugins: [ySyncPlugin(p.fragment(element, 'body')!), ...plugins, thingsMoved(p)],
  });
  const view = new EditorView(place, { state });
  views.push(view);
  return view;
}

/** What follows a change of the editor is put a moment after it. */
const settled = () => new Promise((done) => setTimeout(done, 0));

/** Where the first node of a kind stands in the editor, those in a row too. */
function where(v: EditorView, name: string): number {
  let found = -1;
  v.state.doc.descendants((node, pos) => {
    if (found < 0 && node.type.name === name) found = pos;
    return found < 0;
  });
  return found;
}

/** Where the block of a number begins. */
const block = (v: EditorView, n: number) => {
  let pos = 0;
  for (let i = 0; i < n; i++) pos += v.state.doc.child(i).nodeSize;
  return pos;
};

/** A thing dragged with its captions to stand before the block of a number, as the editor drops what it moves. */
function drag(v: EditorView, name: string, to: number) {
  const from = where(v, name);
  v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, from)));
  const { nodes, thing } = groupAt(v.state, from)!;
  const target = block(v, to);
  const tr = v.state.tr.delete(from, from + thing.nodeSize);
  tr.insert(tr.mapping.map(target), nodes);
  v.dispatch(tr.setMeta('uiEvent', 'drop'));
}

/** The HTML a thing is copied as, cut where it is asked. */
function copy(v: EditorView, name: string, cut = false): string {
  const from = where(v, name);
  v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, from)));
  const { dom } = v.serializeForClipboard(v.state.selection.content());
  if (cut) v.dispatch(v.state.tr.deleteSelection().setMeta('uiEvent', 'cut'));
  return dom.innerHTML;
}

/** Pasted into an empty paragraph put at the end of the text, or at the start of the block of a number. */
function paste(v: EditorView, html: string, at?: number) {
  const end = v.state.doc.content.size;
  if (at === undefined) {
    v.dispatch(v.state.tr.insert(end, bodySchema.nodes.paragraph.create()));
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, end + 1)));
  } else v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, block(v, at) + 1)));
  // What the web view gives a paste, which the document object model of the tests has not.
  v.pasteHTML(html, new Event('paste') as ClipboardEvent);
}

/** What is said in an element, each by what it is said of and how far into its text, as the pages are told. */
const said = (p: Project, element = PROJECT) =>
  p
    .adjustmentsOf(element)
    .map(({ on, from, said }) => ({ on, from, said }))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

const at = (n: number, ...more: Spot['steps']): Omit<Spot, 'element'> => ({
  steps: [{ block: n }, ...more],
  at: 0,
});

/** A wide column, a coloured cell and a narrower table. */
const OF_TABLE = { width: 300, 'column-2:columnWidth': 120, 'cell-2-1:ground': '#ffcc00' };

/** A table with a wide column and a coloured cell, between two paragraphs, and a third after them. */
function withTable(): Project {
  const p = project([para('One'), table('t'), para('Two'), para('Three')]);
  p.adjust(PROJECT, { on: 'table', from: at(1), said: OF_TABLE });
  p.undoManager.clear();
  return p;
}

const tableAt = (n: number) => [{ on: 'table', from: at(n), said: OF_TABLE }];

describe('what was said of a table on the pages', () => {
  it('goes with it where it is dragged, and back by undo', async () => {
    const p = withTable();
    const v = editor(p);
    expect(said(p)).toEqual(tableAt(1));
    drag(v, 'tabular', 4);
    await settled();
    expect(v.state.doc.child(3).type.name).toBe('tabular');
    expect(said(p)).toEqual(tableAt(3));
    p.undo();
    expect(v.state.doc.child(1).type.name).toBe('tabular');
    expect(said(p)).toEqual(tableAt(1));
    p.redo();
    expect(said(p)).toEqual(tableAt(3));
  });

  it('goes with it where it is cut and pasted in the same text, and back by undo', async () => {
    const p = withTable();
    const v = editor(p);
    const html = copy(v, 'tabular', true);
    await settled();
    expect(said(p)).toEqual([]);
    p.undoManager.stopCapturing();
    paste(v, html);
    await settled();
    const n = v.state.doc.childCount;
    expect(v.state.doc.child(n - 1).type.name).toBe('tabular');
    expect(said(p)).toEqual(tableAt(n - 1));
    // The paste is undone, and the cut: it is where it was, as it was.
    p.undo();
    expect(said(p)).toEqual([]);
    p.undo();
    p.undo();
    expect(v.state.doc.child(1).type.name).toBe('tabular');
    expect(said(p)).toEqual(tableAt(1));
  });

  it('goes with it into another element of the document, and back by undo', async () => {
    const p = withTable();
    const other = p.addChild(PROJECT, { title: 'Chapter' })!;
    p.undoManager.clear();
    const [a, b] = [editor(p), editor(p, other)];
    const html = copy(a, 'tabular', true);
    await settled();
    p.undoManager.stopCapturing();
    paste(b, html, 0);
    await settled();
    expect(b.state.doc.child(0).type.name).toBe('tabular');
    expect(said(p)).toEqual([]);
    expect(said(p, other)).toEqual(tableAt(0));
    p.undo();
    p.undo();
    expect(said(p, other)).toEqual([]);
    expect(said(p)).toEqual(tableAt(1));
  });

  it('goes with it into another document', async () => {
    const p = withTable();
    const q = project([para('Elsewhere')]);
    const [a, b] = [editor(p), editor(q)];
    const html = copy(a, 'tabular', true);
    await settled();
    paste(b, html);
    await settled();
    expect(said(q)).toEqual(tableAt(1));
    expect(said(p)).toEqual([]);
    // Taken back there, it is said of it there again.
    q.undo();
    p.undo();
    p.undo();
    expect(said(p)).toEqual(tableAt(1));
  });

  it('goes with it where it was cut on the pages, and is pasted where one writes', async () => {
    const p = withTable();
    const other = p.addChild(PROJECT, { title: 'Chapter' })!;
    const [a, b] = [editor(p), editor(p, other)];
    const html = copy(a, 'tabular');
    const things = thingsOf(p.fragment(PROJECT, 'body')!);
    thingLeaves(p, PROJECT, 't', saidWithin(p, PROJECT, things).get('t')!);
    p.removeThing(PROJECT, [{ block: 1 }]);
    paste(b, html, 0);
    await settled();
    expect([said(p), said(p, other)]).toEqual([[], tableAt(0)]);
  });

  it('is not said of a copy, which is a table of its own, wherever it is put', async () => {
    const p = withTable();
    const v = editor(p);
    const html = copy(v, 'tabular');
    paste(v, html);
    await settled();
    paste(v, html, 0);
    await settled();
    const tables: string[] = [];
    v.state.doc.forEach((node) => {
      if (node.type.name === 'tabular') tables.push(String(node.attrs.id));
    });
    // The first keeps its id, the copies are given others.
    expect(tables).toHaveLength(3);
    expect(tables[1]).toBe('t');
    expect(new Set(tables).size).toBe(3);
    expect(said(p)).toEqual(tableAt(2));
  });

  it('is not said of what is pasted after the cut was undone, which is a copy', async () => {
    const p = withTable();
    const v = editor(p);
    const html = copy(v, 'tabular', true);
    await settled();
    p.undo();
    expect(said(p)).toEqual(tableAt(1));
    paste(v, html);
    await settled();
    expect(said(p)).toEqual(tableAt(1));
  });

  it('stays with it where it is put beside another and by itself again', async () => {
    const p = withTable();
    p.transact(() =>
      writeBody(p.fragment(PROJECT, 'body')!, [para('One'), figure, table('t'), para('Two')]),
    );
    p.adjust(PROJECT, { on: 'table', from: at(2), said: OF_TABLE });
    p.adjust(PROJECT, { on: 'picture', from: at(1), said: { width: 90 } });
    const v = editor(p);
    standBeside(where(v, 'tabular'))(v.state, v.dispatch);
    await settled();
    expect(v.state.doc.child(1).type.name).toBe('row');
    expect(said(p)).toEqual(
      [
        { on: 'picture', from: at(1, { of: 0 }), said: { width: 90 } },
        { on: 'table', from: at(1, { of: 1 }), said: OF_TABLE },
      ].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    );
  });

  it('costs a letter typed nothing', async () => {
    const p = withTable();
    const v = editor(p);
    let read = 0;
    const adjustmentsOf = p.adjustmentsOf.bind(p);
    p.adjustmentsOf = (element) => (read++, adjustmentsOf(element));
    v.dispatch(v.state.tr.insertText('x', 2));
    v.dispatch(v.state.tr.insertText('y', where(v, 'paragraph') + 1));
    await settled();
    expect(read).toBe(0);
  });
});

describe('what was said of an image, its caption and a formula on the pages', () => {
  const things = () => {
    const p = project([para('One'), figure, caption, equation, para('Two')]);
    const all: Adjustment[] = [
      { on: 'picture', from: at(1), said: { width: 90 } },
      { on: 'page', from: at(1), said: { width: 400 } },
      { on: 'paragraph', from: at(2), said: { size: 8 } },
      { on: 'paragraph', from: at(3), said: { size: 9 } },
    ];
    for (const one of all) p.adjust(PROJECT, one);
    p.undoManager.clear();
    return p;
  };
  const saidAt = (picture: number, formula: number) =>
    [
      { on: 'picture', from: at(picture), said: { width: 90 } },
      { on: 'page', from: at(picture), said: { width: 400 } },
      { on: 'paragraph', from: at(picture + 1), said: { size: 8 } },
      { on: 'paragraph', from: at(formula), said: { size: 9 } },
    ].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

  it('goes with them where they are dragged, and back by undo', async () => {
    const p = things();
    const v = editor(p);
    expect(said(p)).toEqual(saidAt(1, 3));
    drag(v, 'figure', 5);
    await settled();
    expect(said(p)).toEqual(saidAt(3, 1));
    p.undoManager.stopCapturing();
    drag(v, 'equation', 0);
    await settled();
    expect(said(p)).toEqual(saidAt(3, 0));
    p.undo();
    expect(said(p)).toEqual(saidAt(3, 1));
    p.undo();
    expect(said(p)).toEqual(saidAt(1, 3));
  });

  it('goes with them into the cell of a table and out again, and with the table that it is in', async () => {
    const p = project([para('One'), figure, caption, table('t')]);
    p.adjust(PROJECT, { on: 'picture', from: at(1), said: { width: 90 } });
    p.adjust(PROJECT, { on: 'paragraph', from: at(2), said: { size: 8 } });
    p.adjust(PROJECT, { on: 'table', from: at(3), said: OF_TABLE });
    const v = editor(p);
    const move = (to: number) => {
      const from = where(v, 'figure');
      v.dispatch(v.state.tr.setSelection(NodeSelection.create(v.state.doc, from)));
      const { nodes, thing } = groupAt(v.state, from)!;
      const tr = v.state.tr.delete(from, from + thing.nodeSize);
      v.dispatch(tr.insert(tr.mapping.map(to), nodes).setMeta('uiEvent', 'drop'));
    };
    // Into the first cell, before what is written there.
    move(where(v, 'table_header') + 1);
    await settled();
    const within = (block: number, n: number) => at(block, { cell: [0, 0] }, { block: n });
    const inCell = (block: number) =>
      [
        { on: 'picture', from: within(block, 0), said: { width: 90 } },
        { on: 'paragraph', from: within(block, 1), said: { size: 8 } },
        { on: 'table', from: at(block), said: OF_TABLE },
      ].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    expect(said(p)).toEqual(inCell(1));
    drag(v, 'tabular', 0);
    await settled();
    expect(said(p)).toEqual(inCell(0));
    move(0);
    await settled();
    expect(v.state.doc.child(0).type.name).toBe('figure');
    expect(said(p)).toEqual(
      [
        { on: 'picture', from: at(0), said: { width: 90 } },
        { on: 'paragraph', from: at(1), said: { size: 8 } },
        { on: 'table', from: at(2), said: OF_TABLE },
      ].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))),
    );
  });

  it('goes with them where they are cut and pasted into another document', async () => {
    const p = things();
    const q = project([para('Elsewhere')]);
    const [a, b] = [editor(p), editor(q)];
    paste(b, copy(a, 'figure', true));
    await settled();
    paste(b, copy(a, 'equation', true));
    await settled();
    expect(said(p)).toEqual([]);
    expect(said(q)).toEqual(saidAt(1, 3));
  });
});

/** Drags what is selected in a text, or a thing in it, to a place in another, as the web view tells the two editors. */
function dragOver(a: EditorView, thing: HTMLElement, b: EditorView, to: number, ctrlKey = false) {
  const held = new Map<string, string>();
  const dataTransfer = {
    files: [],
    clearData: () => held.clear(),
    setData: (type: string, data: string) => held.set(type, data),
    getData: (type: string) => held.get(type) ?? '',
  };
  const tell = (on: HTMLElement, type: string) => {
    const more = { clientX: 0, clientY: 0, ctrlKey, dataTransfer };
    on.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), more));
  };
  a.posAtCoords = () => ({ pos: a.state.selection.from, inside: -1 });
  b.posAtCoords = () => ({ pos: to, inside: -1 });
  tell(thing, 'dragstart');
  tell(b.dom, 'drop');
  tell(thing, 'dragend');
}

describe('what is dragged from the text of one element into that of another', () => {
  const texts = () => {
    const p = project([para('One word'), figure, caption, para('Last')]);
    p.adjust(PROJECT, { on: 'picture', from: at(1), said: { width: 90 } });
    const other = p.addChild(PROJECT, { title: 'Chapter', body: 'Two' })!;
    p.undoManager.clear();
    const shape = () =>
      [PROJECT, other].map((id) => blocksText(p.blocksOf(id)).split('\n').filter(Boolean));
    return { p, other, a: editor(p), b: editor(p, other), shape };
  };

  it('is moved, and one undo puts it back', () => {
    const { p, a, b, shape } = texts();
    const before = shape();
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 4, 9)));
    dragOver(a, a.dom.querySelector('p')!, b, 4);
    expect(shape()).toEqual([['One', 'The sea', 'Last'], ['Two word']]);
    p.undo();
    expect(shape()).toEqual(before);
  });

  it('is copied with Ctrl', () => {
    const { a, b, shape } = texts();
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 4, 9)));
    dragOver(a, a.dom.querySelector('p')!, b, 4, true);
    expect(shape()).toEqual([['One word', 'The sea', 'Last'], ['Two word']]);
  });

  it('goes with its caption, its id and what was said of it on the pages, where it is an image', async () => {
    const { p, other, a, b, shape } = texts();
    a.dispatch(a.state.tr.setSelection(NodeSelection.create(a.state.doc, where(a, 'figure'))));
    dragOver(a, a.dom.querySelector('figure')!, b, b.state.doc.content.size);
    await settled();
    expect(shape()).toEqual([
      ['One word', 'Last'],
      ['Two', 'The sea'],
    ]);
    expect([p.node(PROJECT)!.set, p.node(other)!.set.map(({ id }) => id)]).toEqual([[], ['f']]);
    expect(said(p, other)).toEqual([{ on: 'picture', from: at(1), said: { width: 90 } }]);
    p.undo();
    expect(shape()[0]).toEqual(['One word', 'The sea', 'Last']);
    expect(p.node(other)!.set).toEqual([]);
    expect(said(p)).toEqual([{ on: 'picture', from: at(1), said: { width: 90 } }]);
  });
});

describe('an image, a table or a formula in the texts of two elements', () => {
  const to = (target: string): Inline => ({ kind: 'crossref', target, form: 'full' });
  const line = (name: string, ...content: Inline[]): Block => ({
    kind: 'paragraph',
    name,
    indent: 0,
    content,
  });
  const facts = (p: Project, element = PROJECT) => bodyFacts(p.blocksOf(element));
  const ids = (p: Project, element = PROJECT) => facts(p, element).set.map((one) => one.id);

  it('has an id of its own in each where it is copied, and what is copied with it points to the copy', () => {
    const count: Inline = { kind: 'field', says: 'count', id: 'c' };
    const p = project([
      line('text', to('f'), to('c'), to('e')),
      figure,
      line('caption', count),
      para('Last'),
      equation,
    ]);
    const other = p.addChild(PROJECT, { title: 'Chapter' })!;
    const [a, b] = [editor(p), editor(p, other)];
    a.dispatch(a.state.tr.setSelection(TextSelection.create(a.state.doc, 1, block(a, 4) - 1)));
    const html = a.serializeForClipboard(a.state.selection.content()).dom.innerHTML;
    paste(b, html);
    const [image, number] = ids(p, other);
    expect(ids(p, other)).toHaveLength(2);
    expect(new Set(['f', 'c', '', image, number]).size).toBe(5);
    // The formula was not copied with them.
    expect(facts(p, other).pointed).toEqual([image, number, 'e']);
    // So it is in the same text, too.
    paste(a, html);
    expect(new Set([...ids(p), image, number]).size).toBe(7);
    expect(ids(p).slice(0, 3)).toEqual(['f', 'c', 'e']);
    expect(facts(p).pointed).toEqual(['f', 'c', 'e', ...ids(p).slice(3)]);
  });

  it('keeps its id where it is cut and put into the other', () => {
    const p = project([para('One'), figure, caption]);
    const other = p.addChild(PROJECT, { title: 'Chapter' })!;
    const [a, b] = [editor(p), editor(p, other)];
    paste(b, copy(a, 'figure', true));
    expect([ids(p), ids(p, other)]).toEqual([[], ['f']]);
  });
});
