/** Projects with numbers along their texts, for the tests. */

import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { numbersOfTexts } from './counted.svelte';
import { giveKinds } from '$lib/document/typed';

export const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });

/** A paragraph of verse with these lines, each its words or all that stands in it. */
export const verse = (...given: (string | Inline[])[]): ParagraphBlock =>
  paragraph(
    given.flatMap((line, n): Inline[] => [
      ...(n ? [{ kind: 'break' } as const] : []),
      ...(typeof line === 'string' ? (line ? [words(line)] : []) : line),
    ]),
    'line',
  );

/** A project with these texts under the top, each in an element of its own. */
export function projectOf(...texts: Block[][]) {
  const p = new Project(null);
  p.begin('A project');
  giveKinds(p);
  const ids = texts.map((blocks) => {
    const id = p.addChild(PROJECT, { title: 'One' })!;
    writeBody(p.fragment(id, 'body')!, blocks);
    return id;
  });
  p.undoManager.clear();
  return { p, ids };
}

/** The numbers in the text of an element, in the document of the whole project. */
export const shown = (p: Project, id: string) => [
  ...(numbersOfTexts(p, PROJECT).texts.get(id)?.numbers ?? []),
];

/** What all lines of the project have for a number, one after the other: `-` for none, and `!` after one that something is said of. */
export const lines = (p: Project): string[] =>
  [...numbersOfTexts(p, PROJECT).texts.values()].flatMap(({ numbers }) =>
    numbers.map((one) => (one.label ?? '-') + (one.set && one.label ? '!' : '')),
  );
