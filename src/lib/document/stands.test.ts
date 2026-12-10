import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { partsInDocument, partsStanding } from './stands';

function project() {
  const p = new Project(null);
  p.begin('Wrath');
  const book = p.addChild(PROJECT, { title: 'Book', body: 'Sing, goddess.' })!;
  return { p, book };
}

/** An element of a kind under another. */
function part(p: Project, under: string, title: string, kind: string): string {
  const id = p.addChild(under, { title })!;
  p.setKind([id], kind);
  return id;
}

describe('the parts that stand in a document', () => {
  it('are none where no element is of a kind of part', () => {
    const { p, book } = project();
    p.addChild(book, { title: 'Chapter' });
    expect(partsInDocument(p, book).size).toBe(0);
  });

  it('are found at any depth, each kind once, in the order its first element stands', () => {
    const { p, book } = project();
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const section = p.addChild(chapter, { title: 'Section' })!;
    const works = part(p, section, 'Works cited', 'bibliography');
    const short = part(p, book, 'In short', 'abstract');
    const more = part(p, chapter, 'More works', 'bibliography');
    const found = partsInDocument(p, book);
    // The tree is read down each branch before the next: the bibliography under the section comes first.
    expect([...found.keys()]).toEqual(['bibliography', 'abstract']);
    expect(found.get('bibliography')).toEqual([works, more]);
    expect(found.get('abstract')).toEqual([short]);
    // What stands directly under an element is still what the checklist reads.
    expect(partsStanding(p, book)).toEqual(['body', 'abstract']);
  });

  it('are of the kind of the catalogue that a kind of the project is based on', () => {
    const { p, book } = project();
    const own = p.createKind({ name: 'Author’s note', colour: 'teal', template: '' })!;
    p.updateKind(own, { basedOn: 'front-section' });
    const other = p.createKind({ name: 'Character', colour: 'rose', template: '' })!;
    const note = part(p, book, 'A note', own);
    part(p, book, 'Ann', other);
    expect(partsInDocument(p, book)).toEqual(new Map([['front-section', [note]]]));
  });

  it('pass over an element that is left out, and all that stands under it', () => {
    const { p, book } = project();
    const gone = p.addChild(book, { title: 'Left out' })!;
    part(p, gone, 'Inside', 'appendix');
    const deeper = p.addChild(gone, { title: 'Deeper' })!;
    part(p, deeper, 'Deep', 'glossary');
    const left = part(p, book, 'Hidden', 'abstract');
    p.setExcluded(gone, true);
    p.setExcluded(left, true);
    expect(partsInDocument(p, book).size).toBe(0);
    p.setExcluded(gone, false);
    expect([...partsInDocument(p, book).keys()]).toEqual(['appendix', 'glossary']);
  });

  it('are those that stand in the tree, and not those a clone prints of its original', () => {
    const { p, book } = project();
    const elsewhere = p.addChild(PROJECT, { title: 'Elsewhere' })!;
    part(p, elsewhere, 'Their works', 'bibliography');
    const clone = p.addChild(book, { title: 'Theirs' })!;
    expect(p.setInclude(clone, elsewhere)).toBe(true);
    expect(partsInDocument(p, book).size).toBe(0);
    // A clone of the document's own branch does not take the walk round.
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const works = part(p, chapter, 'Works', 'bibliography');
    const again = p.addChild(book, { title: 'Chapter again' })!;
    expect(p.setInclude(again, chapter)).toBe(true);
    expect(partsInDocument(p, book)).toEqual(new Map([['bibliography', [works]]]));
  });

  it('are those under the element asked for, and not those beside it', () => {
    const { p, book } = project();
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const beside = part(p, book, 'Beside', 'abstract');
    const inside = part(p, chapter, 'Inside', 'bibliography');
    expect(partsInDocument(p, chapter)).toEqual(new Map([['bibliography', [inside]]]));
    expect(partsInDocument(p, book).get('abstract')).toEqual([beside]);
  });
});
