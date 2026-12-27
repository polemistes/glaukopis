import { describe, expect, it, vi } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import { newForBox } from '../boxes';
import { namedIn, namesInText } from './names-in-text';

const said = (text: string): Inline => ({ kind: 'text', text, marks: {} });
const paragraph = (...content: Inline[]): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content,
});

/** A document by Anna Berge, with a chapter for each of these texts; the chapters by their names. */
function written(texts: Record<string, Block[]>) {
  const p = new Project(null);
  p.begin('Wrath');
  p.setDocument(PROJECT, { contributors: [{ name: 'Anna Berge', role: 'author' }] });
  const ids: Record<string, string> = {};
  const blocks: Record<string, Block[]> = {};
  for (const [name, text] of Object.entries(texts)) {
    const id = p.addChild(PROJECT, { title: name })!;
    ids[name] = id;
    blocks[id] = text;
  }
  vi.spyOn(p, 'blocksOf').mockImplementation((id) => blocks[id] ?? []);
  const names = (elements: string[]) =>
    elements.map((x) => Object.keys(ids).find((n) => ids[n] === x) ?? x);
  return { p, ids, names };
}

describe('the names of persons in a line', () => {
  const named = (line: string, ...names: string[]) =>
    namedIn((names.length ? names : ['Anna Berge']).map((name) => ({ name })))!(line);

  it('finds a name whole in its two orders, with capitals or without', () => {
    expect(named('by Anna Berge, 2026')).toBe(true);
    expect(named('by ANNA BERGE')).toBe(true);
    expect(named('anna berge')).toBe(true);
    expect(named('Berge, Anna: Wrath')).toBe(true);
    // Written in the window as a bibliography has it.
    expect(named('by Anna Berge', 'Berge, Anna')).toBe(true);
    expect(named('by Anna Marie Berge')).toBe(true);
    expect(named('Anna alone')).toBe(false);
  });

  it('finds the last name alone where it is written with a capital', () => {
    expect(named('as Berge has shown')).toBe(true);
    expect(named('to the Berge family')).toBe(true);
    expect(named('de høye berge')).toBe(false);
  });

  it('finds whole words only, with accents and without', () => {
    expect(named('Bergen is a town')).toBe(false);
    expect(named('Annas Bergeson')).toBe(false);
    expect(named('as Muller says', 'Karl Müller')).toBe(true);
    expect(named('as Müller says', 'Karl Muller')).toBe(true);
  });

  it('finds a name of one word as it stands, and looks for nobody where none is named', () => {
    expect(named('told by Homer', 'Homer')).toBe(true);
    expect(namedIn([{ name: '  ' }])).toBeNull();
  });
});

describe('where the contributors are named in a document', () => {
  it('names an appendix that is called after one of them, as it does a chapter', () => {
    const { p, ids, names } = written({ 'The papers of Berge': [], 'The letters of Berge': [] });
    p.setAs([ids['The letters of Berge']], 'appendix');
    expect(names(namesInText(p, PROJECT))).toEqual(['The papers of Berge', 'The letters of Berge']);
  });

  it('names every element in whose text, notes, captions, tables or cells they stand', () => {
    const name = said('Berge');
    const { p, names } = written({
      Preface: [paragraph(said('My thanks to the Berge family.'))],
      Note: [paragraph(said('Words'), { kind: 'footnote', content: [said('See Berge.')] })],
      Figure: [
        {
          kind: 'figure',
          id: 'f',
          file: 'x',
          extension: 'png',
          name: 'x.png',
          alt: '',
          width: 50,
        } as Block,
        { ...paragraph(said('Photo: '), name), name: 'caption' } as Block,
      ],
      Table: [
        {
          kind: 'table',
          id: 't',
          rows: [[{ content: [paragraph(name)], colspan: 1, rowspan: 1 }]],
          width: 0,
        } as unknown as Block,
      ],
      Beside: [
        { kind: 'parallel', left: [paragraph(said('Nobody'))], right: [paragraph(name)] } as Block,
      ],
      Nothing: [paragraph(said('Bergen, and a mountain.'))],
      'By Anna Berge': [],
    });
    expect(names(namesInText(p, PROJECT))).toEqual([
      'Preface',
      'Note',
      'Figure',
      'Table',
      'Beside',
      'By Anna Berge',
    ]);
  });

  it('passes over an element left out, and a work of theirs that is cited', () => {
    const { p, ids, names } = written({
      Out: [paragraph(said('By Anna Berge.'))],
      Cites: [
        paragraph(said('As is known '), {
          kind: 'citation',
          items: [{ id: 'berge2020' }],
          mode: 'normal',
        } as Inline),
      ],
    });
    expect(names(namesInText(p, PROJECT))).toEqual(['Out']);
    p.setExcluded(ids.Out, true);
    expect(namesInText(p, PROJECT)).toEqual([]);
  });

  it('goes through what boxes on the pages show, though it is not printed in the text', () => {
    const { p } = written({});
    vi.mocked(p.blocksOf).mockRestore();
    const boxed = (words: string) => newForBox(p, PROJECT, { blocks: [paragraph(said(words))] });
    const [head, unused, drawn] = ['Berge: Wrath', 'Berge', 'By Anna Berge'].map(boxed);
    const under = p.addChild(head, { title: 'Anna Berge' })!;
    expect(namesInText(p, PROJECT)).toEqual([]);
    const shows = (element: string) => ({ carries: { element }, same: true });
    p.sayDesign(PROJECT, { 'pages/text/boxes/head': shows(head) });
    expect(namesInText(p, PROJECT)).toEqual([head, under]);
    p.setDocument(PROJECT, { anonymous: true });
    p.sayWithin(p.addChild(PROJECT, { title: 'One' })!, { 'pages/text/boxes/left': shows(drawn) });
    expect(namesInText(p, PROJECT)).toEqual([head, under, drawn]);
    expect(unused).toBeTruthy();
    // The name of what a box shows is printed where that is said.
    const named = newForBox(p, PROJECT, { name: 'Of Anna Berge' });
    p.sayDesign(PROJECT, { 'pages/text/boxes/name': shows(named) });
    expect(namesInText(p, PROJECT)).not.toContain(named);
    p.sayDesign(PROJECT, { 'pages/text/boxes/name/heading': true });
    expect(namesInText(p, PROJECT)).toContain(named);
  });

  it('goes through what is printed of a text beside its lines, and what a list or a header has of it', () => {
    const cite = {
      kind: 'citation',
      items: [{ id: 'x', prefix: 'so Berge, and' }],
      mode: 'normal',
    };
    const field = { kind: 'field', says: 'date', before: 'Berge, ' };
    const { p, ids, names } = written({
      Short: [
        { ...paragraph(said('An owl')), name: 'caption', short: 'The owl of Berge' } as Block,
      ],
      Cited: [paragraph({ kind: 'footnote', content: [cite as Inline] })],
      Field: [paragraph(field as Inline)],
      'On Berge': [],
      Nothing: [],
    });
    const all = ['Short', 'Cited', 'Field'];
    expect(names(namesInText(p, PROJECT))).toEqual([...all, 'On Berge']);
    // A name that is not printed over its text is printed where something says it.
    p.setPrinted([ids['On Berge']], false);
    expect(names(namesInText(p, PROJECT))).toEqual(all);
    const name = { kind: 'crossref', target: ids['On Berge'], form: 'name' } as Inline;
    vi.mocked(p.blocksOf).mockImplementation((id) => (id === ids.Nothing ? [paragraph(name)] : []));
    expect(names(namesInText(p, PROJECT))).toEqual(['On Berge']);
    // What the design prints is said by the document.
    p.sayDesign(PROJECT, { 'notes/title': 'The notes of Berge', 'fonts/text': 'Berge' });
    expect(names(namesInText(p, PROJECT))).toEqual([PROJECT, 'On Berge']);
    p.sayDesign(PROJECT, { 'notes/title': undefined });
    expect(names(namesInText(p, PROJECT, { keywords: ['Anna Berge'] }))).toEqual([
      PROJECT,
      'On Berge',
    ]);
  });

  it('looks for the contributor of a chapter too, and of a chapter alone for those over it', () => {
    const { p, ids, names } = written({
      One: [paragraph(said('With thanks to Dahl.'))],
      Two: [paragraph(said('As Berge says.'))],
    });
    expect(names(namesInText(p, PROJECT))).toEqual(['Two']);
    p.setDocument(ids.Two, { contributors: [{ name: 'Carl Dahl', role: 'author' }] });
    expect(names(namesInText(p, PROJECT))).toEqual(['One', 'Two']);
    // Two is by Dahl alone, where it is the document.
    expect(names(namesInText(p, ids.Two))).toEqual([]);
    expect(names(namesInText(p, ids.One))).toEqual([]);
  });

  it('goes by what is written in the window where that is given', () => {
    const { p, names } = written({ One: [paragraph(said('With thanks to Dahl.'))] });
    expect(namesInText(p, PROJECT)).toEqual([]);
    const dahl = [{ name: 'Carl Dahl', role: 'author' as const }];
    expect(names(namesInText(p, PROJECT, { contributors: dahl }))).toEqual(['One']);
    // The title and the subtitle written in Document properties stand on the element itself.
    expect(namesInText(p, PROJECT, { title: 'The wrath of Berge' })).toEqual([PROJECT]);
    p.setDocument(PROJECT, { subtitle: 'A study by Anna Berge' });
    expect(namesInText(p, PROJECT)).toEqual([PROJECT]);
    expect(namesInText(p, PROJECT, { subtitle: 'A study' })).toEqual([]);
  });
});
