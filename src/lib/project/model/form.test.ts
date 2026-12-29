import type { Node } from 'prosemirror-model';
import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { ySyncPlugin } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import projectfile from '/crates/core/src/projectfile.rs?raw';
import type { Inline } from '$lib/api/text';
import { writeBody } from './blocks';
import {
  EarlierForm,
  FORM,
  formInUpdate,
  formOf,
  formOfMark,
  formOfText,
  formOfStored,
  holdsOldShape,
  raiseForm,
  saysForm,
} from './form';
import { Project } from './project.svelte';
import { bodySchema } from './schema';
import { paragraph as paragraphOf } from './text';

/** A text of two paragraphs, and between them a block no schema of ours has. */
function withUnknownBlock(doc: Y.Doc): Y.XmlFragment {
  const text = doc.getXmlFragment('text');
  const first = new Y.XmlElement('paragraph');
  first.insert(0, [new Y.XmlText('Before.')]);
  const unknown = new Y.XmlElement('of-a-later-form');
  const inside = new Y.XmlElement('paragraph');
  inside.insert(0, [new Y.XmlText('Inside.')]);
  unknown.insert(0, [inside]);
  const last = new Y.XmlElement('paragraph');
  last.insert(0, [new Y.XmlText('After.')]);
  text.insert(0, [first, unknown, last]);
  return text;
}

let views: EditorView[] = [];

function show(fragment: Y.XmlFragment): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const view = new EditorView(place, {
    state: EditorState.create({ schema: bodySchema, plugins: [ySyncPlugin(fragment)] }),
  });
  views.push(view);
  return view;
}

afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

describe('the form of the texts', () => {
  it('is the first where a document says none', () => {
    expect(formOf(new Y.Doc())).toBe(1);
    expect(formOfStored(null, [])).toBe(1);
    const doc = new Y.Doc();
    doc.getMap('meta').set('name', 'A project');
    expect(formOfStored(Y.encodeStateAsUpdate(doc), [])).toBe(1);
  });

  it('is the highest a document says, whatever else its map holds', () => {
    const doc = new Y.Doc();
    raiseForm(doc, 3);
    raiseForm(doc, 2);
    doc.getMap('form').set('later', true);
    doc.getMap('form').set('07', true);
    doc.getMap('form').set('-4', true);
    expect(formOf(doc)).toBe(3);
  });

  it('is not raised to the first, nor twice to the same', () => {
    const doc = new Y.Doc();
    let changes = 0;
    doc.on('update', () => changes++);
    raiseForm(doc, 1);
    expect(changes).toBe(0);
    raiseForm(doc, 2);
    raiseForm(doc, 2);
    expect(changes).toBe(1);
    expect(formOf(doc)).toBe(2);
  });

  it('is read from a change before anything of it is taken in', () => {
    const doc = new Y.Doc();
    doc.getMap('meta').set('name', 'A project');
    const before = Y.encodeStateVector(doc);
    raiseForm(doc, 2);
    withUnknownBlock(doc);
    // The change alone, as it is sent to the others, and the whole, as it is kept and as a server answers.
    expect(formInUpdate(Y.encodeStateAsUpdate(doc, before))).toBe(2);
    expect(formInUpdate(Y.encodeStateAsUpdate(doc))).toBe(2);
    expect(formOfStored(null, [Y.encodeStateAsUpdate(doc)])).toBe(2);
    // And as another has it, who was sent it.
    const other = new Y.Doc();
    Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
    expect(formOf(other)).toBe(2);
    expect(formInUpdate(Y.encodeStateAsUpdate(other))).toBe(2);
  });

  it('is read from a change that two raised at once', () => {
    const a = new Y.Doc();
    const b = new Y.Doc();
    raiseForm(a, 2);
    raiseForm(b, 2);
    Y.applyUpdate(a, Y.encodeStateAsUpdate(b));
    expect(formOf(a)).toBe(2);
    expect(formInUpdate(Y.encodeStateAsUpdate(a))).toBe(2);
  });

  it('says none for a change that says none, and for bytes that are no change', () => {
    const doc = new Y.Doc();
    // A text that speaks of forms is not one.
    doc.getXmlFragment('text').insert(0, [new Y.XmlText('form 2')]);
    doc.getMap('meta').set('form', '2');
    expect(formInUpdate(Y.encodeStateAsUpdate(doc))).toBe(0);
    expect(formInUpdate(new Uint8Array([1, 2, 3, 250, 251]))).toBe(0);
    expect(formInUpdate(new Uint8Array())).toBe(0);
  });

  it('is the eighth in this version, in which a text can have numberings', () => {
    // Raised with what is added to `project/model/schema.ts` that an earlier version does not know, and with
    // the snippets of the new shape, which no block or mark needs.
    expect(FORM).toBe(8);
  });

  it('is said by the document before the first ground of words is put into one of its texts', () => {
    const doc = new Y.Doc();
    const text = doc.getXmlFragment('text');
    const changes: number[] = [];
    doc.on('update', (update: Uint8Array) => changes.push(formInUpdate(update)));
    const place = document.body.appendChild(document.createElement('div'));
    const view = new EditorView(place, {
      state: EditorState.create({
        schema: bodySchema,
        plugins: [ySyncPlugin(text), saysForm(text)],
      }),
    });
    views.push(view);
    const ground = bodySchema.marks.ground.create({ value: '#ffe066' });
    view.dispatch(view.state.tr.insertText('Plain words.', 1));
    view.dispatch(view.state.tr.addMark(1, 6, bodySchema.marks.strong.create()));
    expect(formOf(doc)).toBe(1);
    // On words that were there.
    view.dispatch(view.state.tr.addMark(1, 6, ground));
    expect(formOf(doc)).toBe(2);
    const said = changes.findIndex((form) => form === 2);
    expect(said).toBeGreaterThan(-1);
    expect(said).toBeLessThan(changes.length - 1);
    expect(text.toString()).toContain('ground');

    // And on words that are put in with it, as what is pasted is.
    const other = new Y.Doc();
    const pasted = other.getXmlFragment('text');
    const second = new EditorView(document.body.appendChild(document.createElement('div')), {
      state: EditorState.create({
        schema: bodySchema,
        plugins: [ySyncPlugin(pasted), saysForm(pasted)],
      }),
    });
    views.push(second);
    second.dispatch(second.state.tr.insert(1, bodySchema.text('marked', [ground])));
    expect(formOf(other)).toBe(2);
  });

  it('is said before the first field is put into a text', () => {
    const doc = new Y.Doc();
    const text = doc.getXmlFragment('text');
    const view = new EditorView(document.body.appendChild(document.createElement('div')), {
      state: EditorState.create({
        schema: bodySchema,
        plugins: [ySyncPlugin(text), saysForm(text)],
      }),
    });
    views.push(view);
    const field = bodySchema.nodes.field.create({ says: 'count' });
    view.dispatch(view.state.tr.insert(1, field));
    expect(formOf(doc)).toBe(4);
    const line = bodySchema.nodes.paragraph.create(null, [field]);
    expect(formOfText(bodySchema.node('doc', null, [line]))).toBe(4);
  });

  it('is that of captions as paragraphs where a text has a table, or things beside each other', () => {
    const { paragraph, figure, row, tabular, table, table_row, table_cell } = bodySchema.nodes;
    const image = figure.create({ file: 'f', extension: 'png' });
    const cell = table_cell.create(null, paragraph.create());
    const wide = tabular.create(null, table.create(null, table_row.create(null, cell)));
    const form = (...blocks: Node[]) => formOfText(bodySchema.node('doc', null, blocks));
    expect([form(image), form(wide), form(row.create(null, [image, image]))]).toEqual([1, 5, 5]);
    // Written without an editor too.
    const doc = new Y.Doc();
    const cells = [[{ content: [], colspan: 1, rowspan: 1, header: false }]];
    writeBody(doc.getXmlFragment('text'), [{ kind: 'table', id: 't', rows: cells, width: 0 }]);
    expect(formOf(doc)).toBe(5);
  });

  it('is that of a shorter caption and of words that go with a field, where some are said', () => {
    const { paragraph, field } = bodySchema.nodes;
    const form = (block: Node) => formOfText(bodySchema.node('doc', null, [block]));
    const caption = (short: string | null) => paragraph.create({ kind: 'caption', short });
    expect([form(caption(null)), form(caption('Short'))]).toEqual([1, 7]);
    const line = (said: object) => paragraph.create(null, field.create({ says: 'title', ...said }));
    expect([form(line({})), form(line({ after: '.' }))]).toEqual([4, 7]);
    // Written without an editor too.
    const doc = new Y.Doc();
    const dated: Inline = { kind: 'field', says: 'date', before: ', ' };
    writeBody(doc.getXmlFragment('text'), [paragraphOf([dated])]);
    expect(formOf(doc)).toBe(7);
  });

  it('is asked of the marks of the words of a text too', () => {
    const { paragraph } = bodySchema.nodes;
    const ground = bodySchema.marks.ground.create({ value: '#ffe066' });
    const marked = bodySchema.node('doc', null, [
      paragraph.create(null, [bodySchema.text('plain '), bodySchema.text('marked', [ground])]),
    ]);
    expect(formOfText(marked)).toBe(2);
    expect(formOfMark('ground')).toBe(2);
    expect(formOfMark('strong')).toBe(1);
  });

  it('is the latest form of a project file that the core reads', () => {
    // A project file is written in the form of its texts (`projectfile.rs`).
    expect(Number(/pub const FORMAT: u32 = (\d+);/.exec(projectfile)?.[1])).toBe(FORM);
  });
});

describe('captions, numbers and blocks as an earlier version wrote them', () => {
  /** A document with one text, in which these things stand. */
  const withText = (...things: Y.XmlElement[]) => {
    const doc = new Y.Doc();
    const node = new Y.Map<unknown>();
    doc.getMap('nodes').set('project', node);
    const body = new Y.XmlFragment();
    node.set('body', body);
    body.insert(0, things);
    return doc;
  };
  const element = (name: string, ...children: (Y.XmlElement | Y.XmlText)[]) => {
    const made = new Y.XmlElement(name);
    made.insert(0, children);
    return made;
  };

  it('are known by the words in an image, and by the part of a table that held them', () => {
    expect(holdsOldShape(withText(element('paragraph', new Y.XmlText('Words'))))).toBe(false);
    expect(holdsOldShape(withText(element('figure')))).toBe(false);
    expect(holdsOldShape(withText(element('tabular', element('table'))))).toBe(false);
    const said = () => element('figure', new Y.XmlText('The sea'));
    expect(holdsOldShape(withText(said()))).toBe(true);
    expect(holdsOldShape(withText(element('row', element('equation'), said())))).toBe(true);
    const old = element('tabular', element('table_caption'), element('table'));
    expect(holdsOldShape(withText(element('paragraph'), old))).toBe(true);
  });

  it('are known by what a paragraph and a line said of their numbers, and by an inline number', () => {
    const said = (name: string, attrs: Record<string, unknown>, ...parts: Y.XmlElement[]) => {
      const el = element(name, ...parts);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value as string);
      return el;
    };
    const now = said(
      'paragraph',
      { kind: 'line', numberings: { L: { from: true } } },
      said('linemark', { number: '5', margin: 'ia.', numbers: { L: { shown: true } } }),
      said('place', { numbering: 'P' }),
    );
    expect(holdsOldShape(withText(now))).toBe(false);
    expect(holdsOldShape(withText(said('paragraph', { numbering: 'counted' })))).toBe(true);
    for (const old of [
      said('linemark', { counted: false }),
      said('linemark', { shown: true }),
      said('refmark', { label: '3:16' }),
    ])
      expect(holdsOldShape(withText(element('paragraph', old)))).toBe(true);
  });

  it('are known by the blocks that the first version had, and so are two texts side by side with more in them than paragraphs', () => {
    for (const name of ['blockquote', 'verse', 'script', 'passage', 'bullet_list', 'ordered_list'])
      expect(holdsOldShape(withText(element(name, element('paragraph'))))).toBe(true);
    const beside = (...parts: Y.XmlElement[]) =>
      element(
        'parallel',
        element('parallel_side', element('paragraph')),
        element('parallel_side', ...parts),
      );
    expect(holdsOldShape(withText(beside(element('paragraph'))))).toBe(false);
    expect(holdsOldShape(withText(beside(element('paragraph'), element('figure'))))).toBe(true);
  });

  it('are not opened, and nothing is written of them', () => {
    const state = Y.encodeStateAsUpdate(withText(element('figure', new Y.XmlText('The sea'))));
    const written: unknown[] = [];
    const project = new Project({
      append: async (update) => void written.push(update),
      saveState: async (saved) => void written.push(saved),
    });
    expect(() => project.load(state, [])).toThrow(EarlierForm);
    expect(project.doc.getMap('nodes').toJSON()).toMatchObject({ project: {} });
    expect(written).toEqual([]);
  });
});

/**
 * Why the form is asked before a text is shown. These hold the binding to
 * what it does today; should one fail after an update of y-prosemirror, the
 * binding has changed, and `form.ts` is to be thought through again.
 */
describe('what the binding does with what its schema does not know', () => {
  it('takes a block it does not know out of the document, for everyone', () => {
    const doc = new Y.Doc();
    const text = withUnknownBlock(doc);
    expect(text.length).toBe(3);
    show(text);
    expect(text.length).toBe(2);
    expect(text.toString()).not.toContain('Inside.');
    // What was taken out here is taken out where the change arrives.
    const other = new Y.Doc();
    Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
    expect(other.getXmlFragment('text').toString()).not.toContain('Inside.');
  });

  it('takes words with a mark it does not know out of the document', () => {
    const doc = new Y.Doc();
    const text = doc.getXmlFragment('text');
    const paragraph = new Y.XmlElement('paragraph');
    const words = new Y.XmlText();
    paragraph.insert(0, [words]);
    text.insert(0, [paragraph]);
    words.insert(0, 'Plain, ');
    words.insert(7, 'set by hand', { 'of-a-later-form': { size: 20 } });
    show(text);
    expect(text.toString()).not.toContain('set by hand');
  });
});
