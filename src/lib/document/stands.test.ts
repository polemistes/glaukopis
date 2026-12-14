import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { Template } from '$lib/api/templates';
import { checklist } from './checklist';
import { partsOfType, partsStanding } from './stands';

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

describe('what a document has of its type', () => {
  const type = {
    contents: [
      { part: 'title-page' },
      { kind: 'abstract' },
      { part: 'body' },
      { kind: 'appendix' },
      { part: 'notes' },
      { part: 'bibliography' },
    ],
    kinds: ['abstract', 'glossary'],
    outputs: [],
    requirements: {},
  } as unknown as Template;
  const has = (p: Project, at: string) =>
    partsOfType(p, at, type)
      .filter(({ there }) => there)
      .map(({ part }) => part.id);

  it('is each part that the type lists, in its order, without the text, the notes and what it only suggests', () => {
    const { p, book } = project();
    expect(partsOfType(p, book, type).map(({ part }) => part.id)).toEqual([
      'title-page',
      'abstract',
      'appendix',
      'bibliography',
    ]);
    expect(has(p, book)).toEqual([]);
    part(p, book, 'Maps', 'appendix');
    part(p, book, 'Names', 'appendix');
    expect(has(p, book)).toEqual(['appendix']);
  });

  it('counts a kind of the writer’s own by what it is based on', () => {
    const { p, book } = project();
    const own = p.createKind({
      name: 'Summary',
      colour: 'rose',
      template: '',
      begins: '',
      basedOn: 'abstract',
    })!;
    part(p, book, 'In short', own);
    expect(has(p, book)).toEqual(['abstract']);
  });

  it('is not what is left out, nor what stands deeper down, of which the checklist says nothing either', () => {
    const { p, book } = project();
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    part(p, chapter, 'Works', 'bibliography');
    const maps = part(p, book, 'Maps', 'appendix');
    part(p, book, 'In short', 'abstract');
    p.setExcluded(maps, true);
    expect(has(p, book)).toEqual(['abstract']);
    expect(has(p, chapter)).toEqual(['bibliography']);
    const [order] = checklist(p, book, type);
    expect(order.kind).toBe('order');
    expect(order.text).not.toMatch(/Bibliography|Appendix/);
  });
});
