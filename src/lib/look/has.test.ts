import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/editor/schema';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  documentHas,
  HAS_NOTHING,
  partShown,
  piecesShown,
  requiresAny,
  type LookAlso,
} from './has';

const { paragraph, figure, equation, footnote, citation, tabular, table_caption, table } =
  bodySchema.nodes;
const { table_row, table_cell } = bodySchema.nodes;
const text = (words: string) => paragraph.create(null, bodySchema.text(words));

function write(p: Project, element: string, ...blocks: ReturnType<typeof text>[]) {
  p.transact(() =>
    prosemirrorToYXmlFragment(bodySchema.node('doc', null, blocks), p.fragment(element, 'body')!),
  );
}

function sample() {
  const p = new Project(null);
  p.begin('A book');
  const top = p.addChild(PROJECT, { title: 'A book' })!;
  const a = p.addChild(top, { title: 'One' })!;
  const b = p.addChild(top, { title: 'Two' })!;
  write(p, a, text('Plain words.'));
  return { p, top, a, b };
}

const NOTHING_ELSE: LookAlso = { pageLines: false, citing: false, quotations: false };

describe('what a document has', () => {
  it('is nothing in a document of plain words', () => {
    const { p, top } = sample();
    expect(documentHas(p, top)).toEqual(HAS_NOTHING);
  });

  it('is read from what stands in each element under the document', () => {
    const { p, top, a, b } = sample();
    write(
      p,
      a,
      paragraph.create(null, [
        bodySchema.text('With a note'),
        footnote.create(null, text('Said below.')),
        citation.create({ items: [{ id: 'r1' }], mode: 'normal' }),
      ]),
      figure.create({ id: 'f', file: 'a'.repeat(64), extension: 'png' }),
    );
    write(
      p,
      b,
      equation.create({ id: 'e', tex: 'a = b' }),
      tabular.create({ id: 't' }, [
        table_caption.create(),
        table.create(null, [table_row.create(null, [table_cell.create(null, text('x'))])]),
      ]),
      paragraph.create({ numbering: 'counted' }, bodySchema.text('A line counted.')),
    );
    const has = documentHas(p, top);
    expect(has).toEqual({
      numberedLines: true,
      notes: true,
      cites: true,
      bibliography: false,
      figures: true,
      tables: true,
      equations: true,
      titlePage: false,
    });
    // The document of one element has only what stands under it.
    expect(documentHas(p, a)).toMatchObject({ notes: true, figures: true, tables: false });
  });

  it('passes over what is left out of the document', () => {
    const { p, top, b } = sample();
    write(p, b, figure.create({ id: 'f', file: 'a'.repeat(64), extension: 'png' }));
    expect(documentHas(p, top).figures).toBe(true);
    p.setExcluded(b, true);
    expect(documentHas(p, top).figures).toBe(false);
  });

  it('has a title page and a bibliography where elements of those kinds stand', () => {
    const { p, top } = sample();
    const title = p.addChild(top, { title: 'Title page' })!;
    const works = p.addChild(top, { title: 'Works cited' })!;
    p.setKind([title], 'title-page');
    p.setKind([works], 'bibliography');
    expect(documentHas(p, top)).toMatchObject({ titlePage: true, bibliography: true });
  });
});

describe('the parts of Look a document shows', () => {
  it('are the four always there, its parts and its type, where it has nothing else', () => {
    const pieces = piecesShown(HAS_NOTHING, NOTHING_ELSE);
    expect(pieces.size).toBe(0);
    const shown = [
      'page',
      'type',
      'paragraphs',
      'headings',
      'numbers',
      'notes',
      'figures',
      'front',
      'contents',
      'document-type',
    ].filter((s) => partShown(s, pieces));
    expect(shown).toEqual(['page', 'type', 'paragraphs', 'headings', 'contents', 'document-type']);
  });

  it('bring a part with any of its pieces, and only those pieces', () => {
    const pieces = piecesShown({ ...HAS_NOTHING, tables: true }, NOTHING_ELSE);
    expect([...pieces]).toEqual(['figures:tables']);
    expect(partShown('figures', pieces)).toBe(true);
    expect(partShown('notes', pieces)).toBe(false);
  });

  it('show line numbers where the page is numbered, citations where a style is there to cite', () => {
    const pieces = piecesShown(HAS_NOTHING, { ...NOTHING_ELSE, pageLines: true, citing: true });
    expect([...pieces].sort()).toEqual(['notes:citations', 'numbers']);
  });

  it('show the warning of quotations where it is on', () => {
    const pieces = piecesShown(HAS_NOTHING, { ...NOTHING_ELSE, quotations: true });
    expect([...pieces]).toEqual(['paragraphs:quotations']);
  });

  it('show the requirements where anything is required', () => {
    const none = { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' };
    expect(requiresAny(none)).toBe(false);
    expect(requiresAny({ ...none, words: 8000 })).toBe(true);
    expect(requiresAny({ ...none, anonymous: true })).toBe(true);
    expect(requiresAny({ ...none, note: 'As the journal says.' })).toBe(true);
    expect(requiresAny(null)).toBe(false);
  });
});
