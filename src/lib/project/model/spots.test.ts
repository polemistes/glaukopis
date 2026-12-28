import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Step } from '$lib/api/pages';
import { buildDocument } from './document';
import { Project } from './project.svelte';
import { anchored, at, into, name, shared, sharedAt, spotOf, texts } from './spots';
import { writeBody, writeName } from './blocks';
import { inLine } from './in-lines';
import { noteInNote } from './testing';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT } from './types';

const t = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const para = (...content: Inline[]): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content,
});
const note = (...content: Inline[]): Inline => ({ kind: 'footnote', content });
const figure = (id: string): Block => ({
  kind: 'figure',
  id,
  file: 'f',
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
});
const caption = (said: string, name = 'caption'): Block => ({
  kind: 'paragraph',
  name,
  indent: 0,
  content: [t(said)],
});
const cell = (...content: Block[]) => ({ content, colspan: 1, rowspan: 1, header: false });

function written(blocks: Block[]): { p: Project; body: Y.XmlFragment; title: Y.XmlFragment } {
  const p = new Project(null);
  p.begin('A book');
  const body = p.fragment(PROJECT, 'body')!;
  p.transact(() => writeBody(body, blocks));
  return { p, body, title: p.fragment(PROJECT, 'title')! };
}

const TEXT: Block[] = [
  para(
    t('One '),
    { kind: 'citation', items: [{ id: 'nagy' }], mode: 'normal' },
    t(' two'),
    note(t('A note')),
  ),
  { kind: 'equation', id: 'e', tex: '' },
  figure('a'),
  caption('Said of it'),
  { kind: 'row', items: [figure('b'), caption('Left'), figure('c'), caption('Right')] },
  { kind: 'parallel', left: [para(t('Greek'))], right: [para(t('English'))] },
  caption('A table', 'table-caption'),
  {
    kind: 'table',
    id: 't',
    rows: [[cell(para(t('a'))), cell(para(t('b')), para(t('c')))]],
    width: 0,
  } as Block,
  para(t('The last')),
];

describe('places in the text as the pages know them', () => {
  it('finds every text by its way, as the core counts what it is given', () => {
    const { p, body } = written(TEXT);
    const all = [...texts(shared, body as never)];
    const ways = all.filter((one) => one.text).map((one) => JSON.stringify(one.steps));
    // The equation with nothing in it is not sent, and so is not counted.
    expect(buildDocument(p, PROJECT).sections[0].blocks.length).toBe(8);
    expect(ways).toEqual(
      [
        [{ block: 0 }],
        [{ block: 0 }, { note: 9 }],
        [{ block: 2 }],
        [{ block: 3 }, { of: 1 }],
        [{ block: 3 }, { of: 3 }],
        [{ block: 4 }, { side: 0 }, { block: 0 }],
        [{ block: 4 }, { side: 1 }, { block: 0 }],
        [{ block: 5 }],
        [{ block: 6 }, { cell: [0, 0] }, { block: 0 }],
        [{ block: 6 }, { cell: [0, 1] }, { block: 0 }],
        [{ block: 6 }, { cell: [0, 1] }, { block: 1 }],
        [{ block: 7 }],
      ].map((way) => JSON.stringify(way)),
    );
  });

  it('finds a letter of a line, where everything that is no text counts one', () => {
    const { body } = written(TEXT);
    const line = at(shared, body as never, [{ block: 0 }])!.node;
    const what = (far: number, end = false) => {
      const found = into(shared, line, far, end);
      return [shared.name(found.node!), found.into];
    };
    expect(what(3)).toEqual(['text', 3]);
    // Where one ends and the next begins: the next, but the one before for the end of a stretch.
    expect(what(4)).toEqual(['citation', 0]);
    expect(what(4, true)).toEqual(['text', 4]);
    expect(what(5)).toEqual(['text', 0]);
    expect(what(9)).toEqual(['footnote', 0]);
    expect(what(99)).toEqual(['footnote', 1]);
  });

  it('finds a letter after a note that stands in a note, which is read as its words in brackets', () => {
    const { p, body, title } = written([]);
    p.transact(() => noteInNote(body, 'So Homer.'));
    const [text] = p.blocksOf(PROJECT) as Extract<Block, { kind: 'paragraph' }>[];
    const [, read] = text.content as Extract<Inline, { kind: 'footnote' }>[];
    const all = [...inLine(read.content)]
      .map(({ i }) => (i.kind === 'text' ? i.text : '?'))
      .join('');
    const steps: Step[] = [{ block: 0 }, { note: 4 }];
    const node = sharedAt({ body, title }, { steps })!.node;
    expect(p.lengthOfText(PROJECT, steps)).toBe(all.length);
    const found = into(shared, node, all.indexOf('Achilles'));
    expect([String(found.node), found.into]).toEqual([' of Achilles', 4]);
    const kept = anchored(node, all.indexOf('Achilles'));
    expect(spotOf(p.doc, { body, title }, kept)).toEqual({
      place: steps,
      at: all.indexOf('Achilles'),
    });
  });

  it('follows a letter through changes before it, and says when its text is gone', () => {
    const { p, body, title } = written(TEXT);
    const parts = { title, body };
    const way: Step[] = [{ block: 7 }];
    const keep = (so: number, before = false) =>
      anchored(sharedAt(parts, { steps: way })!.node, so, before);
    const [from, to] = [keep(4), keep(8, true)];
    const now = () => [spotOf(p.doc, parts, from), spotOf(p.doc, parts, to)];
    expect(now()).toEqual([
      { place: way, at: 4 },
      { place: way, at: 8 },
    ]);
    p.transact(() => {
      const before = new Y.XmlElement('paragraph');
      before.insert(0, [new Y.XmlText('New')]);
      body.insert(0, [before]);
      const last = sharedAt(parts, { steps: [{ block: 8 }] })!.node as Y.XmlElement;
      (last.get(0) as Y.XmlText).insert(0, 'Not ');
      (last.get(0) as Y.XmlText).insert(12, ' of them');
    });
    // What is written right after a stretch is no part of it.
    expect(now()).toEqual([
      { place: [{ block: 8 }], at: 8 },
      { place: [{ block: 8 }], at: 12 },
    ]);
    p.transact(() => body.delete(body.length - 1, 1));
    expect(now()[0]).toBeNull();
  });

  it('knows the name of an element as a text of one line', () => {
    const { p, body, title } = written([]);
    p.transact(() => writeName(title, [t('The name')]));
    const one = [...name(shared, title as never)];
    expect(one.map((n) => n.steps)).toEqual([['name']]);
    expect(spotOf(p.doc, { title, body }, anchored(one[0].node, 4))).toEqual({
      place: ['name'],
      at: 4,
    });
  });
});
