import { describe, expect, it } from 'vitest';
import type { DocumentFormat } from '$lib/api/documents';
import {
  changesBetween,
  changesOver,
  countOf,
  laidOver,
  modernised,
  pathsOf,
  withoutPath,
} from './changes';
import { format as layout } from '$lib/api/contract.generated';

const manuscript = () => JSON.parse(JSON.stringify(layout)) as DocumentFormat;

describe('the changes of a document over its layout', () => {
  it('pass over whether the title block is anonymized, which is a setting of the document now', () => {
    const type = manuscript() as DocumentFormat & { title: { anonymous?: boolean } };
    const said = { title: { anonymous: true, size: 20 } } as never;
    expect(pathsOf(said)).toEqual(['title.size']);
    expect(laidOver(type, said).title).toEqual({ ...type.title, size: 20 });
    // As a type of the writer's own, or the copy a document holds, may still say it.
    const held = manuscript() as typeof type;
    held.title.anonymous = true;
    expect(changesBetween(type, held)).toEqual({});
    expect(changesBetween(held, type)).toEqual({});
  });

  it('come back as they went: laid over the layout, and read from what that makes', () => {
    const layout = manuscript();
    const effective = laidOver(layout, {
      font: { family: 'EB Garamond' },
      page: { marginTop: '3cm' },
      kinds: { quote: { italic: true } },
    });
    expect(effective.font.family).toBe('EB Garamond');
    expect(effective.font.size).toBe(layout.font.size);
    expect(effective.page.marginTop).toBe('3cm');
    expect(effective.kinds?.quote?.italic).toBe(true);
    // The layout itself is not touched.
    expect(layout.font.family).not.toBe('EB Garamond');
    expect(changesBetween(layout, effective)).toEqual({
      font: { family: 'EB Garamond' },
      page: { marginTop: '3cm' },
      kinds: { quote: { italic: true } },
    });
    expect(changesBetween(layout, laidOver(layout, {}))).toEqual({});
  });

  it('read the choice of an older document between the indent and the space as the other length made nought', () => {
    const layout = manuscript();
    const old = (paragraphs: string, more: object = {}) =>
      ({ text: { paragraphs, ...more } }) as never;
    // Spaced: no indent; the space as the layout has it.
    const spaced = laidOver(layout, old('spaced', { spaceBetween: '6pt' }));
    expect([spaced.text.indent, spaced.text.spaceBetween]).toEqual(['0cm', '6pt']);
    expect('paragraphs' in spaced.text).toBe(false);
    // Indented: no space, though the layout had one.
    const roomy = { ...layout, text: { ...layout.text, spaceBetween: '12pt' } };
    expect(laidOver(roomy, old('indent')).text.spaceBetween).toBe('0pt');
    expect(laidOver(roomy, old('indent')).text.indent).toBe(layout.text.indent);
    // What the document says of the other length itself is kept.
    expect(modernised(old('spaced', { indent: '2cm' }))).toEqual({ text: { indent: '2cm' } });
    // Not written again: what is written is what differs, the lengths.
    expect(changesBetween(layout, spaced)).toEqual({
      text: { indent: '0cm', spaceBetween: '6pt' },
    });
    // Changes without it are read as they are.
    const plain = { font: { size: 11 } };
    expect(modernised(plain)).toBe(plain);
  });

  it('take a list whole', () => {
    const layout = manuscript();
    const levels = layout.headings.levels.slice(0, 1).map((l) => ({ ...l, bold: !l.bold }));
    const effective = laidOver(layout, { headings: { levels } });
    expect(effective.headings.levels).toEqual(levels);
    expect(pathsOf({ headings: { levels } })).toEqual(['headings.levels']);
    expect(changesBetween(layout, effective)).toEqual({ headings: { levels } });
  });

  it('take an arrangement of the page whole', () => {
    const layout = manuscript();
    const frame = (holds: string, parts: unknown[] = []) => ({ holds, parts }) as never;
    const under = laidOver(layout, {
      page: { arrangement: { id: 'a', frame: frame('next', [frame('next'), frame('next')]) } },
    } as never);
    const over = laidOver(under, {
      page: { arrangement: { id: 'b', frame: frame('heading') } },
    } as never);
    expect(over.page.arrangement).toEqual({ id: 'b', frame: frame('heading') });
    expect(pathsOf(changesBetween(under, over))).toEqual(['page.arrangement']);
    expect(laidOver(over, { page: { arrangement: null } }).page.arrangement).toBeNull();
  });

  it('take the places of the header and the footer whole', () => {
    const layout = manuscript();
    const effective = laidOver(layout, {
      header: { shown: true, left: [{ kind: 'author' }, { kind: 'title' }] },
    });
    expect(effective.header.left).toEqual([{ kind: 'author' }, { kind: 'title' }]);
    expect(effective.header.right).toEqual(layout.header.right);
    expect(pathsOf(changesBetween(layout, effective)).sort()).toEqual([
      'header.left',
      'header.shown',
    ]);
  });

  it('pass over changes made under the names the margins had before', () => {
    const layout = manuscript();
    const old = {
      pageNumbers: { show: false },
      runningHead: { content: 'title' },
      font: { size: 13 },
    } as never;
    const effective = laidOver(layout, old);
    expect(effective.font.size).toBe(13);
    expect(effective.footer).toEqual(layout.footer);
    expect('pageNumbers' in effective).toBe(false);
    expect(pathsOf(old)).toEqual(['font.size']);
    expect(countOf(old)).toBe(1);
  });

  it('read levels taken whole before they said where they begin', () => {
    const layout = manuscript();
    const { begins: _b, numbering: _n, counted: _c, ...before } = layout.headings.levels[0];
    const levels = [{ ...before, newPage: true }] as never;
    const level = laidOver(layout, { headings: { levels } }).headings.levels[0];
    expect(level.begins).toBe('page');
    expect(level.numbering).toBe('as-above');
    expect(level.counted).toBe('under');
    expect('newPage' in level).toBe(false);
  });

  it('leave unsaid what the layout says of a kind, by a change that is nothing', () => {
    const layout = laidOver(manuscript(), { kinds: { epigraph: { italic: true, size: 10 } } });
    const effective = JSON.parse(JSON.stringify(layout)) as DocumentFormat;
    delete effective.kinds!.epigraph.italic;
    const changes = changesBetween(layout, effective);
    expect(changes).toEqual({ kinds: { epigraph: { italic: null } } });
    expect(laidOver(layout, changes).kinds?.epigraph).toEqual({ size: 10 });
  });

  it('never hold what names a type, nor the line numbers, and hold the reference style (record 0149)', () => {
    const layout = manuscript();
    const other = { ...laidOver(layout, {}), name: 'Another', style: 'apa', lineNumbers: true };
    expect(changesBetween(layout, other)).toEqual({ style: 'apa' });
    expect(laidOver(layout, { style: 'apa' }).style).toBe('apa');
  });

  it('give every path, kinds within kinds as well', () => {
    const changes = {
      font: { family: 'X', size: 11 },
      kinds: { quote: { italic: true }, scene: { bold: false } },
    };
    expect(pathsOf(changes)).toEqual([
      'font.family',
      'font.size',
      'kinds.quote.italic',
      'kinds.scene.bold',
    ]);
    expect(countOf(changes)).toBe(4);
  });

  it('lose a path, and the objects above it left empty', () => {
    const changes = { font: { family: 'X' }, kinds: { quote: { italic: true } } };
    expect(withoutPath(changes, 'kinds.quote.italic')).toEqual({ font: { family: 'X' } });
    expect(withoutPath(changes, 'font.family')).toEqual({ kinds: { quote: { italic: true } } });
    expect(withoutPath(changes, 'page.size')).toEqual(changes);
    // The changes given are not touched.
    expect(changes.font.family).toBe('X');
  });

  it('are laid over other changes path by path, the later standing', () => {
    const under = { font: { family: 'A', size: 11 }, kinds: { quote: { italic: true } } };
    const over = { font: { size: 12 }, kinds: { quote: null }, style: 'apa' } as never;
    expect(changesOver(under, over)).toEqual({
      font: { family: 'A', size: 12 },
      kinds: { quote: null },
      style: 'apa',
    });
    expect(under.font.size).toBe(11);
    expect(changesOver(null, { style: 'apa' })).toEqual({ style: 'apa' });
  });
});
