import { describe, expect, it, vi } from 'vitest';
import { format as manuscriptFile } from '$lib/api/contract.generated';
import type { DocumentFormat } from '$lib/api/documents';
import { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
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
  const names = (places: ReturnType<typeof namesInText>) =>
    places.map((x) =>
      'margin' in x ? x.margin : (Object.keys(ids).find((n) => ids[n] === x.element) ?? x.element),
    );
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
          caption: [said('Photo: '), name],
          alt: '',
          width: 50,
          numbered: true,
        } as Block,
      ],
      Table: [
        {
          kind: 'table',
          id: 't',
          caption: [],
          rows: [[{ content: [paragraph(name)], colspan: 1, rowspan: 1 }]],
          numbered: null,
          width: 0,
        } as unknown as Block,
      ],
      Beside: [
        { kind: 'parallel', left: [paragraph(said('Nobody'))], right: [paragraph(name)] } as Block,
      ],
      Nothing: [paragraph(said('Bergen, and a mountain.'))],
      'By Anna Berge': [],
    });
    expect(names(namesInText(p, PROJECT, null))).toEqual([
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
    expect(names(namesInText(p, PROJECT, null))).toEqual(['Out']);
    p.setExcluded(ids.Out, true);
    expect(namesInText(p, PROJECT, null)).toEqual([]);
  });

  it('looks for the contributor of a chapter too, and of a chapter alone for those over it', () => {
    const { p, ids, names } = written({
      One: [paragraph(said('With thanks to Dahl.'))],
      Two: [paragraph(said('As Berge says.'))],
    });
    expect(names(namesInText(p, PROJECT, null))).toEqual(['Two']);
    p.setDocument(ids.Two, { contributors: [{ name: 'Carl Dahl', role: 'author' }] });
    expect(names(namesInText(p, PROJECT, null))).toEqual(['One', 'Two']);
    // Two is by Dahl alone, where it is the document.
    expect(names(namesInText(p, ids.Two, null))).toEqual([]);
    expect(names(namesInText(p, ids.One, null))).toEqual([]);
  });

  it('goes by what is written in the window where that is given', () => {
    const { p, names } = written({ One: [paragraph(said('With thanks to Dahl.'))] });
    expect(namesInText(p, PROJECT, null)).toEqual([]);
    const dahl = [{ name: 'Carl Dahl', role: 'author' as const }];
    expect(names(namesInText(p, PROJECT, null, { contributors: dahl }))).toEqual(['One']);
    // The title and the subtitle written in Document properties stand on the element itself.
    expect(namesInText(p, PROJECT, null, { title: 'The wrath of Berge' })).toEqual([
      { element: PROJECT },
    ]);
    p.setDocument(PROJECT, { subtitle: 'A study by Anna Berge' });
    expect(namesInText(p, PROJECT, null)).toEqual([{ element: PROJECT }]);
    expect(namesInText(p, PROJECT, null, { subtitle: 'A study' })).toEqual([]);
  });

  it("finds the writer's own words in the header and the footer, where they are shown", () => {
    const { p, ids } = written({ One: [] });
    const f = JSON.parse(JSON.stringify(manuscriptFile)) as DocumentFormat;
    const own = [{ kind: 'text' as const, text: 'Berge: Wrath' }];
    f.header = { ...f.header, shown: true, left: own };
    f.footer = { ...f.footer, shown: false, right: own };
    expect(namesInText(p, PROJECT, f)).toEqual([{ margin: 'header', element: null }]);
    // The item of the author is no word of the writer's, and is taken out.
    f.header = { ...f.header, left: [{ kind: 'author' }] };
    expect(namesInText(p, PROJECT, f)).toEqual([]);
    // One element with a header of its own.
    p.setDocument(ids.One, { look: { header: { left: own } } });
    expect(namesInText(p, PROJECT, f)).toEqual([{ margin: 'header', element: ids.One }]);
  });
});
