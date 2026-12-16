import { afterEach, describe, expect, it, vi } from 'vitest';

/** The documents that are open, by id, and what is told of what each element is. */
const told = vi.hoisted(() => ({
  open: new Map<string, unknown>(),
  is: {} as Record<string, string>,
}));
vi.mock('$lib/project/open-projects.svelte', () => ({
  openProjects: { get: (id: string) => told.open.get(id) },
}));
vi.mock('$lib/figures/numbering.svelte', async (original) => ({
  ...(await original<object>()),
  numbering: { of: () => ({ is: told.is }) },
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { cleanType } = await import('$lib/project/model/changing/held-types');
const { pagesApart } = await import('$lib/pages/window/apart.svelte');
const { sides } = await import('$lib/project/sides.svelte');
const { aboutDocumentUi } = await import('./about-document.svelte');
const { whatTheyAre } = await import('./what-they-are.svelte');

/** A book of two chapters, the first with a section, and one that is nothing; open in the text. */
function book(levels: string[] = ['chapter', 'section'], others: string[] = []) {
  const project = new Project(null);
  project.begin('The sea');
  project.holdType(PROJECT, {
    type: cleanType({ id: 'textbook', name: 'Textbook' })!,
    design: { levels, others, parts: { chapter: { called: 'Chapter' } } } as never,
  });
  const one = project.addChild(PROJECT, { title: 'The tides' })!;
  const deep = project.addChild(one, { title: 'Spring' })!;
  const note = project.addChild(PROJECT, { title: 'For myself' })!;
  told.open.set('p', { project, document: null });
  told.is = { [one]: 'chapter', [deep]: 'section' };
  sides.open('p', PROJECT, 'text');
  return { project, one, deep, note };
}

describe('what the elements of a document are, said where they are', () => {
  afterEach(() => {
    sides.closeProject('p');
    told.open.clear();
    pagesApart.gone();
    aboutDocumentUi.close();
  });

  it('is said while the pages are shown or the properties are open, and not otherwise', () => {
    const { project, one, deep, note } = book();
    expect(whatTheyAre(project)).toBeNull();
    expect(whatTheyAre(null)).toBeNull();

    const all = () => {
      const says = whatTheyAre(project);
      return says && [PROJECT, one, deep, note].map((id) => says(id));
    };
    const said = [
      null,
      { is: { id: 'chapter', word: 'Chapter', said: false }, document: PROJECT },
      { is: { id: 'section', word: 'Section', said: false }, document: PROJECT },
      { is: null, document: PROJECT },
    ];
    aboutDocumentUi.open({ project, at: PROJECT });
    expect(all()).toEqual(said);
    aboutDocumentUi.open({ project: new Project(null), at: PROJECT });
    expect(all()).toBeNull();
    aboutDocumentUi.close();

    sides.beside('p', PROJECT, 'pages');
    expect(all()).toEqual(said);
    sides.closeProject('p');
    expect(all()).toBeNull();
    pagesApart.shown = { project: 'p', at: PROJECT };
    expect(all()).toEqual(said);
  });

  it('is of the nearest document over it, whose own top is nothing in it', () => {
    const { project, one, deep } = book();
    pagesApart.shown = { project: 'p', at: one };
    expect(whatTheyAre(project)!(one)).toBeNull();
    expect(whatTheyAre(project)!(deep)).toEqual({
      is: { id: 'section', word: 'Section', said: false },
      document: one,
    });
    sides.open('p', PROJECT, 'pages');
    expect(whatTheyAre(project)!(one)).toEqual({
      is: { id: 'chapter', word: 'Chapter', said: false },
      document: PROJECT,
    });
  });

  it('says what was set by hand alone where the document has no levels', () => {
    const { project, one, note } = book([], ['abstract']);
    project.setAs([note], 'abstract');
    told.is = { [note]: 'abstract' };
    sides.open('p', PROJECT, 'pages');
    const says = whatTheyAre(project)!;
    expect([says(one), says(note)]).toEqual([
      { is: null, document: PROJECT },
      { is: { id: 'abstract', word: 'Abstract', said: true }, document: PROJECT },
    ]);
    // With neither levels nor other parts, nothing is said.
    const bare = book([], []);
    told.is = {};
    sides.open('p', PROJECT, 'pages');
    expect(whatTheyAre(bare.project)!(bare.one)).toBeNull();
  });
});
