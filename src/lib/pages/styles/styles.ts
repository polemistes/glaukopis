/**
 * All styles that the design of a document has, whatever they are of, each with what it is called: so that
 * how anything looks can be said, also of what stands on no page yet, as the number of a note or the date
 * of a title page. One that is chosen is taken as a kind is (`over: 'kind'`), by the name of its style.
 */

import type { OwnKind } from '$lib/api/documents';
import type { KindOf } from '$lib/api/pages';
import { isRecord } from '$lib/project/model/laid';
import { designReader } from '$lib/document/levels';
import { kindsAt } from '$lib/project/model/document-kinds';
import {
  isOfWords as isKindOfWords,
  isThere,
  OF_ANY_TEXT,
  pointOf,
} from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { styleTold } from '../told';

export interface Style {
  kind: KindOf;
  label: string;
}

/** The styles that are laid over words and not over a paragraph (`OF_WORDS` in `crates/pages/src/read/design.rs`). */
const WORDS = new Set([
  ...['lead', 'link', 'smallcaps', 'underline', 'strike', 'sup', 'sub', 'strong', 'em'],
  ...['number-margin', 'number-text', 'line-margin', 'formula', 'note-call', 'entry-authors'],
]);

/** Whether a style is of words: by what it is, or as that of a kind of words. */
const isOfWords = (own: readonly OwnKind[], name: string): boolean =>
  WORDS.has(name) ||
  name.endsWith('-sign') ||
  isKindOfWords(name, own) ||
  // The look of the words that have the mark, which is also that of the kind where the document has one of that name.
  (name === 'code' && !isThere(name, own));

/** The styles of the signs and the numbers of lists, of each kind of them, those of a ticked point among them. */
const signsOfLists = (own: readonly OwnKind[]): string[] => [
  ...[...OF_ANY_TEXT, ...own.map(({ id }) => id)].flatMap((id) =>
    pointOf(id, own) ? [`${id}-sign`] : [],
  ),
  'todo-done-sign',
];

/** Those of the numbers along a text (`numberings/`), of which each numbering can say otherwise by its *Format*. */
const OF_NUMBERS = ['number-margin', 'number-text'];

/** Every style of the design of a document, and those of numbers, every kind and every sign of a list that has none there yet, by what they are called. */
export function stylesOf(project: Project, at: string): Style[] {
  const said = designReader(project, at)('styles');
  const own = kindsAt(project, at);
  const names = new Set([
    ...Object.keys(isRecord(said) ? said : {}),
    ...OF_ANY_TEXT,
    ...own.map(({ id }) => id),
    ...signsOfLists(own),
    ...OF_NUMBERS,
  ]);
  const all = [...names].map((id): Style => ({
    kind: { id, family: isOfWords(own, id) ? 'words' : 'paragraph' },
    label: styleTold({ project, at }, id),
  }));
  return all.sort((a, b) => a.label.localeCompare(b.label));
}
