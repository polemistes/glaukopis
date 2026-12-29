import { describe, expect, it } from 'vitest';
import type { LeanDocument } from '$lib/api/documents';
import type { Block, Inline } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { leanDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { designOfType } from '$lib/document/typed';
import { kindsOf, standingIn } from './standing-in';

const book = {
  levels: ['part', 'chapter', 'section'],
  uses: { part: { begins: 'right' }, chapter: { begins: 'page' } },
};
const project = () => {
  const p = new Project(null);
  p.begin('The sea');
  return p;
};
const lean = (p: Project): LeanDocument => leanDocument(p, PROJECT, new Set());
/** The words of a text that a letter of a language is in: those that somebody wrote. */
const written = (document: LeanDocument) => JSON.stringify(document).match(/"text":"[^"]*"/g)!;

describe('grey lines where a text will stand', () => {
  it('are of a name for each level and of a text from the last that begins a page, and make up no word', () => {
    const { document, running } = standingIn(lean(project()), book)!;
    expect(document.sections.map(({ depth, blocks }) => [depth, !!blocks!.length])).toEqual([
      [1, false],
      [2, true],
      [3, true],
    ]);
    expect(document.order).toEqual([{ sections: [0, 3] }]);
    expect([...running]).toEqual(document.sections.slice(1).map(({ element }) => element));
    // Its name is its own; what else there would be are lines, and those who wrote it too.
    expect(written(document).filter((said) => /\p{L}/u.test(said.slice(8)))).toEqual([
      '"text":"The sea"',
    ]);
    expect(document.contributors).toHaveLength(1);
    expect(/\p{L}/u.test(document.contributors[0].name)).toBe(false);
  });

  it('are under the names that there are, where nothing is written under them', () => {
    const p = project();
    const part = p.addChild(PROJECT, { title: 'The tides' })!;
    const chapter = p.addChild(part, { title: 'Ebb' })!;
    const { document, running } = standingIn(lean(p), book)!;
    expect(document.sections.map(({ element, blocks }) => [element, !!blocks!.length])).toEqual([
      [part, false],
      [chapter, true],
    ]);
    expect([...running]).toEqual([chapter]);
  });

  it('are of the kinds that a type puts first, a speaker and what is said, and of its ordinary kind', () => {
    const kinds = (id: string) => kindsOf(designOfType(id));
    expect(kinds('plain')).toEqual(['text']);
    expect(kinds('novel')).toEqual(['text']);
    expect(kinds('play')).toEqual(['speaker', 'direction', 'line', 'text']);
    expect(kinds('screenplay').slice(0, 4)).toEqual(['scene', 'action', 'character', 'dialogue']);
    // A type says which kind is its ordinary one, and nothing knows that the lines of a kind are lines.
    expect(kindsOf({ ...designOfType('poems'), ordinary: 'line' })).toEqual(['line']);
    expect(kinds('poems')).toEqual(['text']);
  });

  it('stand after the place of an image where that is what a page is for', () => {
    const first = (id: string) => {
      const { document } = standingIn(lean(project()), designOfType(id))!;
      return document.sections[0].blocks![0].kind;
    };
    expect([first('picture-book'), first('article')]).toEqual(['figure', 'paragraph']);
  });

  it('are in no document in which something is written', () => {
    const p = project();
    const chapter = p.addChild(PROJECT, { title: 'Ebb' })!;
    const content: Inline[] = [{ kind: 'text', text: 'Low.', marks: {} }];
    const said: Block = { kind: 'paragraph', name: 'text', indent: 0, content };
    p.transact(() => writeBody(p.fragment(chapter, 'body')!, [said]));
    expect(standingIn(lean(p), book)).toBeNull();
  });
});
