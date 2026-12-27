import { EditorState, NodeSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import { bodyPlugins } from '$lib/editor/plugins';
import { bodySchema } from '$lib/project/model/schema';
import { languages, t } from '$lib/i18n';
import { blocksHtml } from './html';
import { Project } from '$lib/project/model/project.svelte';
import { readBody } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import {
  canStandBeside,
  flows,
  inRow,
  MOST_BESIDE,
  placed,
  sides,
  standAlone,
  standBeside,
  usualOf,
} from './placing';

const { paragraph, figure, equation, row, tabular, table, table_row, table_cell } =
  bodySchema.nodes;
const fig = (id: string, attrs = {}) =>
  figure.create({ id, file: 'a'.repeat(64), extension: 'png', name: `${id}.png`, ...attrs });
const eq = (id: string, attrs = {}) => equation.create({ id, tex: 'a = b', ...attrs });
const text = (words: string) => paragraph.create(null, bodySchema.text(words));
const said = (words: string, kind = 'caption') =>
  paragraph.create({ kind }, bodySchema.text(words));
const tab = (id: string, attrs = {}) =>
  tabular.create({ id, ...attrs }, [
    table.create(null, [
      table_row.create(null, [
        table_cell.create(null, text('Iliad')),
        table_cell.create({ align: 'right' }, text('15 693')),
      ]),
    ]),
  ]);

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

function editor(...blocks: ReturnType<typeof text>[]) {
  const place = document.body.appendChild(document.createElement('div'));
  view = new EditorView(place, {
    state: EditorState.create({
      doc: bodySchema.node('doc', null, blocks),
      plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {} }),
    }),
  });
  return view;
}

/** A thing by its id, a caption by what it says in brackets, any other paragraph as p. */
const nameOf = (n: ReturnType<typeof text>) =>
  n.type.name !== 'paragraph'
    ? String(n.attrs.id)
    : n.attrs.kind === 'text'
      ? 'p'
      : `(${n.textContent})`;
const shape = (v: EditorView) => {
  const out: string[] = [];
  v.state.doc.forEach((n) => {
    if (n.type.name === 'row') {
      const inner: string[] = [];
      n.forEach((c) => inner.push(nameOf(c)));
      out.push(`[${inner.join(' ')}]`);
    } else out.push(nameOf(n));
  });
  return out.join(' ');
};
const at = (v: EditorView, id: string) => {
  let found = -1;
  v.state.doc.descendants((n, pos) => {
    if (n.attrs.id === id) found = pos;
  });
  return found;
};

describe('beside each other', () => {
  it('what stands by itself is put beside what is before it, and taken out again', () => {
    const v = editor(text('Before'), fig('a'), fig('b'), eq('c'), text('After'), tab('d'));
    expect(canStandBeside(v.state, at(v, 'a'))).toBe(false);
    expect(canStandBeside(v.state, at(v, 'd'))).toBe(false);
    expect(canStandBeside(v.state, at(v, 'b'))).toBe(true);

    expect(standBeside(at(v, 'b'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('p [a b] c p d');
    expect(inRow(v.state, at(v, 'b'))).toBe(true);
    // It is the one that is selected, where it stands now.
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('b');

    // Into the row that is there.
    expect(standBeside(at(v, 'c'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('p [a b c] p d');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('c');

    // Out of it: after the row.
    expect(standAlone(at(v, 'a'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('p [b c] a p d');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('a');
    // Of two, both stand by themselves then.
    expect(standAlone(at(v, 'c'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('p b c a p d');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('c');
    expect(standAlone(at(v, 'c'))(v.state, v.dispatch)).toBe(false);
  });

  it('takes the captions along', () => {
    const v = editor(
      fig('a'),
      said('A'),
      fig('b'),
      said('B'),
      said('source'),
      said('C', 'table-caption'),
      tab('c'),
      text('After'),
    );
    expect(standBeside(at(v, 'b'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('[a (A) b (B) (source)] (C) c p');
    expect(standBeside(at(v, 'c'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('[a (A) b (B) (source) (C) c] p');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('c');
    expect(standAlone(at(v, 'a'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('[b (B) (source) (C) c] a (A) p');
    expect(standAlone(at(v, 'c'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('b (B) (source) (C) c a (A) p');
  });

  it('leaves what is said of a whole row over it or under it, as it stood', () => {
    const v = editor(
      said('Both', 'table-caption'),
      row.create(null, [tab('1'), tab('2')]),
      said('source'),
      tab('3'),
    );
    expect(standBeside(at(v, '3'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('(Both) [1 2 3] (source)');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('3');
    expect(standAlone(at(v, '3'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('(Both) [1 2] (source) 3');
    expect((v.state.selection as NodeSelection).node.attrs.id).toBe('3');
    expect(standAlone(at(v, '2'))(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('(Both) 1 (source) 2 3');
  });

  it('a row holds so many and no more, and a row of one is no row', () => {
    const v = editor(fig('a'), fig('b'), fig('c'), fig('d'), fig('e'));
    for (const id of ['b', 'c', 'd']) standBeside(at(v, id))(v.state, v.dispatch);
    expect(shape(v)).toBe('[a b c d] e');
    expect(MOST_BESIDE).toBe(4);
    expect(canStandBeside(v.state, at(v, 'e'))).toBe(false);

    // Taken away until one is left, which stands by itself.
    for (const id of ['b', 'c', 'd']) {
      const pos = at(v, id);
      v.dispatch(v.state.tr.delete(pos, pos + v.state.doc.nodeAt(pos)!.nodeSize));
    }
    expect(shape(v)).toBe('a e');
  });

  it('is read from the project, and shown', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const doc = bodySchema.node('doc', null, [
      row.create(null, [
        fig('a', { align: 'left', flow: 'around', width: 40 }),
        said('Poems', 'table-caption'),
        tab('t'),
      ]),
      row.create(null, [eq('e', { align: 'right' })]),
      tab('u', { align: 'right', flow: 'apart', width: 50 }),
    ]);
    p.transact(() => prosemirrorToYXmlFragment(doc, p.fragment(a, 'body')!));
    const blocks = readBody(p.fragment(a, 'body')!);
    expect(blocks.map((b) => b.kind)).toEqual(['row', 'equation', 'table']);
    expect(blocks[0]).toMatchObject({
      kind: 'row',
      items: [
        { kind: 'figure', id: 'a', align: 'left', wrap: true, width: 40 },
        { kind: 'paragraph', name: 'table-caption', content: [{ kind: 'text', text: 'Poems' }] },
        {
          kind: 'table',
          id: 't',
          width: 0,
          rows: [
            [
              { header: false, colspan: 1, content: [{ kind: 'paragraph' }] },
              { align: 'right', content: [{ kind: 'paragraph' }] },
            ],
          ],
        },
      ],
    });
    expect(blocks[0].kind === 'row' && 'align' in blocks[0].items[2]).toBe(false);
    // One alone in a row stands as it would without the row.
    expect(blocks[1]).toMatchObject({ kind: 'equation', id: 'e', align: 'right' });
    expect(blocks[2]).toMatchObject({ kind: 'table', align: 'right', wrap: false, width: 50 });
    // The figures and tables of the element, in their order, whether in a row or not.
    expect(p.node(a)?.set.map((s) => `${s.kind}:${s.id}`)).toEqual([
      'figure:a',
      'table:t',
      'equation:e',
      'table:u',
    ]);

    const html = blocksHtml(blocks);
    expect(html).toContain('<div class="row-of" data-row><figure class="figure"');
    expect(html).toContain('data-align="left" data-flow="around"');
    expect(html).toContain(
      '<figure class="tabular" data-table data-align="right" data-flow="apart"',
    );
    expect(html).toContain('<td style="text-align: right"><p>15 693</p></td>');
  });
});

describe('where something stands', () => {
  it('is what is said of it, or what the design says', () => {
    const shown = { figures: { stand: 'right', around: true }, equations: 'left' };
    const usual = usualOf(shown as never, 'figure');
    expect(usual).toEqual({ align: 'right', wrap: true });
    expect(usualOf(undefined, 'table')).toEqual({ align: 'center', wrap: false });
    expect(usualOf(shown as never, 'equation')).toEqual({ align: 'left', wrap: false });

    expect(placed({}, usual)).toEqual({ stand: 'right', around: true });
    expect(placed({ flow: 'apart' }, usual)).toEqual({ stand: 'right', around: false });
    expect(placed({ align: 'left' }, usual)).toEqual({ stand: 'left', around: true });
    // Nothing flows around what stands in the middle.
    expect(placed({ align: 'center', flow: 'around' }, usual)).toEqual({
      stand: 'center',
      around: false,
    });
    expect(placed({ align: 'left', flow: 'around' }, { align: 'center', wrap: false })).toEqual({
      stand: 'left',
      around: true,
    });
  });

  it('is told of the layout in one sentence, in the language of the interface', () => {
    const said = (kind: string, side: string, flow: string) =>
      t('figures-usual', { kind, side, flow });
    expect(said('figure', 'left', 'around')).toBe(
      'The document type has images to the left, with the text flowing around them.',
    );
    expect(said('table', 'right', 'apart')).toBe(
      'The document type has tables to the right, apart from the text.',
    );
    expect(said('equation', 'center', 'none')).toBe(
      'The document type has equations in the middle.',
    );
    languages.current = 'nb';
    expect(said('table', 'left', 'apart')).toBe(
      'Dokumenttypen har tabeller til venstre, atskilt fra teksten.',
    );
    expect(sides().map((s) => s.label)).toEqual([
      'Som dokumenttypen',
      'Venstre',
      'Midten',
      'Høyre',
    ]);
    languages.current = 'en';
    expect(flows().map((f) => f.label)).toEqual([
      'As the document type',
      'Flows around it',
      'Stands apart',
    ]);
  });
});
