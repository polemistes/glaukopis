import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { partsStanding } from './stands';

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

describe('what a document is made of, as it stands', () => {
  it('is each kind of part once, where its first element stands, and the text where it begins', () => {
    const { p, book } = project();
    part(p, book, 'Abstract', 'abstract');
    p.addChild(book, { title: 'Chapter' });
    part(p, book, 'Maps', 'appendix');
    part(p, book, 'Names', 'appendix');
    expect(partsStanding(p, book)).toEqual(['body', 'abstract', 'appendix']);
  });

  it('is of the kind of the catalogue that a kind of the project is based on', () => {
    const { p, book } = project();
    const own = p.createKind({
      name: 'A note in front',
      colour: 'rose',
      template: '',
      begins: '',
      basedOn: 'front-section',
    })!;
    part(p, book, 'Note', own);
    expect(partsStanding(p, book)).toEqual(['body', 'front-section']);
  });

  it('is without an element that is left out', () => {
    const { p, book } = project();
    const abstract = part(p, book, 'Abstract', 'abstract');
    p.setExcluded(abstract, true);
    expect(partsStanding(p, book)).toEqual(['body']);
  });
});
