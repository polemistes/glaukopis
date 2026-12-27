/**
 * A page found in the view of all pages, by what is written in the field over
 * its list: by its number, as the view's own field for the page finds one
 * (`pageAsked`), or else by words of its text, as Find finds them in the text
 * (`search/`), each then found on the pages where it stands.
 */

import { spotAt } from '$lib/editor/base/places';
import { Texts, search, type Match } from '$lib/search/searching';
import { Matcher } from '$lib/search/matching';
import { positionOf, readBodyDoc } from '$lib/search/prosemirror';
import { remembered } from '$lib/search/text.svelte';
import { bodySchema } from '$lib/project/model/schema';
import { nodeOf } from '$lib/search/nodes';
import type { Spot } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { isPrinted, standings } from '$lib/project/model/standing';
import { pageAsked } from '$lib/ui/pages';
import * as Y from 'yjs';

/** What was written: a page by its number, or words to find. */
export type Asked = { page: number } | { words: string } | null;

/** A page where what is written is the number of one, as it is printed or counted; else words. */
export function asked(written: string, labels: readonly string[]): Asked {
  const page = pageAsked(written, [...labels]);
  if (page) return { page };
  const words = written.trim();
  return words ? { words } : null;
}

/**
 * Where words stand in the text of a document, in the order of the text,
 * with the options that Find has last; nothing where they are no search, as
 * a regular expression that is not one.
 */
export function wordsIn(project: Project, at: string, words: string): Match[] {
  const made = Matcher.make(words, remembered.options);
  if (!made || 'error' in made) return [];
  const stands = standings(project, at);
  const elements = project.tree(at).sequence.filter((id) => isPrinted(stands.get(id)));
  return search(new Texts(project), elements, made.matcher);
}

/** Where something found in a text is, as the pages know a place: its element, the way into it, and the letter. */
export function spotOf(project: Project, match: Match): Spot | null {
  if (match.part === 'title') return { element: match.element, steps: ['name'], at: match.start };
  const fragment = project.fragment(match.element, 'body');
  if (!fragment) return null;
  try {
    const blocks = fragment.toArray().filter((c): c is Y.XmlElement => c instanceof Y.XmlElement);
    const doc = bodySchema.node('doc', null, blocks.map(nodeOf));
    const pos = positionOf(readBodyDoc(doc, null), match.passage, match.start);
    return { element: match.element, ...spotAt(doc, pos, 'body') };
  } catch {
    // A text that holds what this version does not know is found by its element alone.
    return { element: match.element, steps: [], at: 0 };
  }
}
