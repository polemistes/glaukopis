import { afterEach, describe, expect, it, vi } from 'vitest';

/** The documents that are open, by id, and what is told of the divisions of each element. */
const told = vi.hoisted(() => ({
  open: new Map<string, unknown>(),
  divisions: {} as Record<string, string>,
}));
vi.mock('$lib/project/open-projects.svelte', () => ({
  openProjects: { get: (id: string) => told.open.get(id) },
}));
vi.mock('$lib/figures/numbering.svelte', async (original) => ({
  ...(await original<object>()),
  numbering: { of: () => ({ divisions: told.divisions }) },
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { cleanType } = await import('$lib/project/model/changing/held-types');
const { pagesApart } = await import('$lib/pages/window/apart.svelte');
const { sides } = await import('$lib/project/sides.svelte');
const { aboutDocumentUi } = await import('./about-document.svelte');
const { whatTheyAre } = await import('./what-they-are.svelte');

/** A book of two chapters, the first with a section, and one that was said to be a part; open in the text. */
function book(divisions: unknown[] = [{ name: 'part', said: true }, 'chapter', 'section']) {
  const project = new Project(null);
  project.begin('The sea');
  project.holdType(PROJECT, {
    type: cleanType({ id: 'textbook', name: 'Textbook' })!,
    design: { divisions } as never,
  });
  const one = project.addChild(PROJECT, { title: 'The tides' })!;
  const deep = project.addChild(one, { title: 'Spring' })!;
  const note = project.addChild(PROJECT, { title: 'For myself' })!;
  told.open.set('p', { project, document: null });
  told.divisions = { [one]: 'chapter', [deep]: 'section' };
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
      { is: { word: 'Chapter', said: false } },
      { is: { word: 'Section', said: false } },
      { is: null },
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
    expect(whatTheyAre(project)!(deep)).toEqual({ is: { word: 'Section', said: false } });
    sides.open('p', PROJECT, 'pages');
    expect(whatTheyAre(project)!(one)).toEqual({ is: { word: 'Chapter', said: false } });
  });

  it('says what was said alone where the document is divided into nothing', () => {
    const { project, one, note } = book([]);
    told.divisions = {};
    project.setKind([note], 'abstract');
    sides.open('p', PROJECT, 'pages');
    const says = whatTheyAre(project)!;
    expect([says(one), says(note)]).toEqual([null, { is: { word: 'Abstract', said: true } }]);
  });
});
