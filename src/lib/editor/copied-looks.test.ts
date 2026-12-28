import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { Slice, type Node } from 'prosemirror-model';
import { describe, expect, it } from 'vitest';
import type { DesignShown } from '$lib/api/design';
import { bodySchema } from '$lib/project/model/schema';
import { copiedInParts, copiedOf } from './clipboard';

/** How what is copied looks to other programs (`copied-looks.ts`), and that Glaukopis reads none of it. */

const { nodes, marks } = bodySchema;
type Marked = string | [string, Record<string, unknown>];
const w = (text: string, ...of: Marked[]) =>
  bodySchema.text(
    text,
    of.map((one) => (typeof one === 'string' ? marks[one].create() : marks[one[0]].create(one[1]))),
  );
const p = (attrs: Record<string, unknown> | null, ...content: (string | Node)[]) =>
  nodes.paragraph.create(
    attrs,
    content.map((one) => (typeof one === 'string' ? w(one) : one)),
  );
const cell = (type: string, attrs: Record<string, unknown>, ...content: (string | Node)[]) =>
  nodes[type].create(attrs, p(null, ...content));
const row = (...cells: Node[]) => nodes.table_row.create(null, cells);

const design = {
  step: 18,
  lines: { top: true, head: true, foot: true, rows: false, columns: false, sides: false },
  figures: { stand: 'center' },
  tables: { stand: 'left' },
  kinds: {
    foreign: { italic: true },
    quote: { italic: true },
    attribution: { caps: 'small' },
    numbered: {
      signs: [
        { before: '', form: '1', after: '.' },
        { before: '(', form: 'A', after: ')' },
      ],
    },
  },
} as unknown as DesignShown;

const seen = {
  language: 'nb',
  design,
  image: () => ({ src: 'data:image/png;base64,AAAA', ratio: 2 }),
  field: (one: Node) => (one.type.name === 'place' ? '3:16' : ''),
};

/** The HTML that is copied of some blocks, as elements. */
function copied(blocks: Node[], more: { headings?: Map<Node, number> } = {}): HTMLElement {
  const holder = document.createElement('div');
  holder.innerHTML = copiedOf(new Slice(bodySchema.node('doc', null, blocks).content, 0, 0), {
    ...seen,
    ...more,
  }).html;
  return holder;
}

/** What an editor makes of that. */
function back(html: string): unknown {
  const view = new EditorView(document.createElement('div'), {
    state: EditorState.create({ schema: bodySchema }),
  });
  view.pasteHTML(html, new Event('paste') as ClipboardEvent);
  const doc = view.state.doc.toJSON() as unknown;
  view.destroy();
  return doc;
}

const everything = [
  p(
    null,
    w('Caps', 'smallcaps'),
    w('green', ['ground', { value: '#a8e6a1' }]),
    w('polis', ['kind', { name: 'foreign', lang: 'grc' }]),
    w('ord', ['kind', { name: 'mention' }]),
    w('lit', ['kind', { name: 'highlight' }]),
    nodes.place.create({ numbering: 'V' }),
    nodes.footnote.create({ place: 'end' }, [w('A note, '), w('and more', 'em')]),
  ),
  p({ kind: 'quote' }, 'Sing, goddess.'),
  p({ kind: 'attribution' }, 'Homer'),
  p(
    { kind: 'line' },
    'One',
    nodes.hard_break.create(),
    nodes.linemark.create({ indent: 2 }),
    'two',
  ),
  p({ kind: 'item' }, 'A'),
  p({ kind: 'numbered', indent: 1 }, 'B'),
  p({ kind: 'numbered', indent: 2 }, 'C'),
  p(null, 'Between.'),
  p({ kind: 'todo' }, 'Open'),
  p({ kind: 'todo', done: true, indent: 1 }, 'Done'),
  p({ indent: 2 }, 'Set in.'),
  p({ kind: 'code' }, 'let a;'),
  nodes.tabular.create({ id: 't' }, [
    nodes.table.create(null, [
      row(cell('table_header', {}, 'Leader'), cell('table_header', { colspan: 2 }, 'Ships')),
      row(
        cell('table_cell', { rowspan: 2 }, 'Nestor'),
        cell('table_cell', { align: 'right', colwidth: [120] }, '90'),
        cell('table_cell', {}, w('few', 'em')),
      ),
      row(cell('table_cell', {}), cell('table_cell', {}, 'x')),
    ]),
  ]),
  nodes.figure.create({
    id: 'f',
    file: 'a'.repeat(64),
    extension: 'png',
    width: 40,
    alt: 'A ship',
  }),
];

describe('what is copied, to another program', () => {
  const holder = copied(everything);
  const at = <T extends Element = HTMLElement>(what: string) => holder.querySelector<T>(what)!;
  const lookOf = (what: string) => at(what).getAttribute('style') ?? '';

  it('is read back by Glaukopis as what it was, and nothing of how it looks', () => {
    expect(back(holder.innerHTML)).toEqual(bodySchema.node('doc', null, everything).toJSON());
  });

  it('has the look of its words said as styles: small capitals, a highlight, and the kinds as the design has them', () => {
    expect(lookOf('.smallcaps')).toBe('font-variant: small-caps;');
    expect(lookOf('mark > [data-look]')).toBe('background-color: #a8e6a1;');
    expect(lookOf('[data-kind="foreign"] > [data-look]')).toBe('font-style: italic;');
    expect(at('[data-kind="mention"]').textContent).toBe('«ord»');
    expect(lookOf('[data-kind="highlight"] > [data-look]')).toMatch(/^background-color: #/);
    expect(at('.place-number > sup').textContent).toBe('3:16');
    expect(holder.innerHTML).not.toContain('--');
  });

  it('has its paragraphs as they stand, and lists with the numbers of each depth, as the design has them', () => {
    expect(lookOf('blockquote [data-look]')).toBe('font-style: italic;');
    expect(lookOf('p[data-kind="attribution"]')).toContain('text-align: right;');
    expect(lookOf('p[data-kind="attribution"] > [data-look]')).toBe('font-variant: small-caps;');
    expect(at('p[data-kind="line"]').textContent).toBe('One\u2003\u2003two');
    expect(lookOf('p[data-indent="2"]:not([data-kind])')).toBe('margin-left: 36pt;');
    expect(lookOf('p[data-kind="code"] > [data-look]')).toBe('font-family: monospace;');
    expect([...holder.querySelectorAll('ol')].map((ol) => ol.getAttribute('type'))).toEqual([
      null,
      'A',
    ]);
    // A point to do has a box, and no bullet before that.
    const todo = [...holder.querySelectorAll('p[data-kind="todo"]')];
    expect(todo.map((one) => [one.textContent, one.closest('li')])).toEqual([
      ['☐ Open', null],
      ['☑ Done', null],
    ]);
  });

  it('is the same made a part at a time as made at once, with its notes after the last', () => {
    const more = [...everything, p(null, 'End.', nodes.footnote.create(null, [w('Another')]))];
    const parts = copiedInParts(seen);
    [more.slice(0, 7), more.slice(7, 10), more.slice(10)].forEach((part) => parts.add(part));
    expect(parts.whole()).toEqual(
      copiedOf(new Slice(bodySchema.node('doc', null, more).content, 0, 0), seen),
    );
  });

  it('has a note as a note, its words after the text and its number in it', () => {
    expect(at('a.sdfootnoteanc').getAttribute('href')).toBe('#sdfootnote1sym');
    expect(at('a.sdfootnoteanc').textContent).toBe('1');
    const words = at('div#sdfootnote1');
    expect(words.textContent).toBe('1 A note, and more');
    expect([words.querySelector('em')?.textContent, words.nextSibling]).toEqual(['and more', null]);
  });

  it('has a table with its lines, its headings and its cells over several, and an image itself', () => {
    const table = at('table');
    expect(['frame', 'rules', 'align'].map((name) => table.getAttribute(name))).toEqual([
      ...['hsides', 'groups', 'left'],
    ]);
    expect(at('thead').textContent).toBe('LeaderShips');
    expect(at('th[colspan="2"]').textContent).toBe('Ships');
    expect(at('td[align="right"]').getAttribute('width')).toBe('120');
    const image = at('figure img');
    expect(['src', 'width', 'height', 'alt'].map((name) => image.getAttribute(name))).toEqual([
      ...['data:image/png;base64,AAAA', '242', '121', 'A ship'],
    ]);
  });

  it('has the name of an element as a heading, which is a paragraph where it is pasted here', () => {
    const name = p(null, 'The ships');
    const withName = copied([name, p(null, 'Text.')], { headings: new Map([[name, 2]]) });
    expect(withName.querySelector('h2')?.textContent).toBe('The ships');
    expect(back(withName.innerHTML)).toEqual(
      bodySchema.node('doc', null, [name, p(null, 'Text.')]).toJSON(),
    );
  });

  it('has the words of a note in brackets where rows are copied by themselves, which have nothing after them', () => {
    const noted = cell('table_cell', {}, 'a', nodes.footnote.create(null, [w('Said.')]));
    const holder = document.createElement('table');
    holder.innerHTML = copiedOf(
      new Slice(nodes.table.create(null, row(noted)).content, 0, 0),
      seen,
    ).html;
    expect(holder.textContent).toBe('a [Said.]');
  });
});
