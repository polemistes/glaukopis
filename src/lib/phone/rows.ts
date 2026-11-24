/**
 * What a row of the phone's list says of a snippet, beyond what a row of the
 * computer's list says (`rowOf`): a line of what it holds, since a name that
 * is a time says nothing of that (of a text its first words, of an image the
 * first words read in it where it has been read; its picture is shown small
 * at the right), the source it came from, in a line, and its tags. A row on a
 * phone is pressed to open its snippet, and says more than one on a computer,
 * where the snippet is shown beside the list. A stack is a row too, which
 * opens to what it holds (stage 2 of `docs/plans/snippets-and-stacks.md`):
 * what is in a list, and of what it is made, is here as well.
 */

import { t } from '$lib/i18n';
import type { Notebook } from '$lib/notebook/model/notebook.svelte';
import type { SnippetKind, SnippetRecord, StackRecord } from '$lib/notebook/model/types';
import { chipsOf, rowOf, type SnippetRow } from '$lib/notebook/page.svelte';
import { sourceLabel } from '$lib/notebook/sources';

/** A snippet in its row on the phone. */
export interface PhoneRow extends SnippetRow {
  /** What it holds, in a line: of a text how it begins, of an image the first words read in it; empty where it holds none, or where the title already says how it begins. */
  words: string;
  /** The source of the first of what it took in, in a line; *No source* where that has none; none where it took in nothing. */
  source: string | null;
  /** Its tags, as words are sorted. */
  tags: string[];
}

/** The source of what a snippet took in, in a line: that of the first, where it took in anything. Reactive, as `t` is. */
export function sourceOf(notebook: Notebook, snippet: SnippetRecord): string | null {
  const first = chipsOf(notebook, snippet)[0];
  return first ? sourceLabel(first.source) : null;
}

/** How many signs of the words read in an image a row says. */
const READ = 120;

/**
 * What a snippet holds, in a line: of a text how it begins (the notebook has
 * read it so), of an image the first words read in it, where it has been read
 * on a computer. Empty for a snippet that has no name, which is shown by how it
 * begins already: the same words are not said twice.
 */
export function wordsOf(notebook: Notebook, snippet: SnippetRecord): string {
  if (!snippet.name) return '';
  if (snippet.kind !== 'image') return snippet.begins;
  const read = snippet.image ? (notebook.files.get(snippet.image.hash)?.text ?? '') : '';
  const words = read.replace(/\s+/g, ' ').trim();
  return words.length <= READ ? words : `${words.slice(0, READ - 1).trimEnd()}…`;
}

/** A snippet in its row on the phone. */
export function phoneRowOf(notebook: Notebook, snippet: SnippetRecord): PhoneRow {
  return {
    ...rowOf(snippet),
    words: wordsOf(notebook, snippet),
    source: sourceOf(notebook, snippet),
    tags: snippet.tags,
  };
}

// =====================================================================
// Snippets and stacks in one list
// =====================================================================

/**
 * What a row of the phone's list is: a snippet, which says the stack it lies
 * in where the list is flat (a search or a tag is on, and stacks are not
 * shown), or a stack, which opens to what it holds.
 */
export type Item =
  | { kind: 'snippet'; snippet: SnippetRecord; within: StackRecord | null }
  | { kind: 'stack'; stack: StackRecord };

/** The id of what an item is, which the rows are kept by. */
export function keyOf(item: Item): string {
  return item.kind === 'snippet' ? item.snippet.id : item.stack.id;
}

/** What a stack is called: its name, or *Stack* where it has none. Reactive, as `t` is. */
export function stackName(stack: StackRecord): string {
  return stack.name || t('notebook-stack');
}

/** Whether one thing was made after another, as the list stands: the newest first, the later id first where they were made together. */
function newer(a: { made: string; id: string }, b: { made: string; id: string }): boolean {
  return a.made === b.made ? a.id > b.id : a.made > b.made;
}

/**
 * The snippets and stacks in view, as the list shows them. With no words
 * asked for and no tag on, the loose snippets and the loose stacks of the
 * box in view (of every box where none is), the newest first, as they are
 * made; what lies in a stack is shown by opening it. With words, a tag or a
 * kind the list is flat, as a search is: every snippet found, each saying the
 * stack it lies in, and no stacks, which have neither words nor tags nor a
 * kind of their own to be found by.
 */
export function listOf(
  notebook: Notebook,
  query: string,
  within: { box: string | null; tags: string[]; kind?: SnippetKind | null },
): Item[] {
  const kind = within.kind ?? null;
  const flat = query.trim() !== '' || within.tags.length > 0 || kind !== null;
  const found = notebook
    .find(query, within)
    .filter((snippet) => kind === null || snippet.kind === kind);
  if (flat)
    return found.map((snippet) => ({
      kind: 'snippet',
      snippet,
      within: snippet.in === null ? null : (notebook.stacks.get(snippet.in) ?? null),
    }));
  const snippets = found.filter((snippet) => snippet.in === null);
  const stacks =
    within.box === null
      ? [...notebook.stacks.values()].filter((stack) => stack.in === null)
      : notebook.stacksIn(within.box);
  stacks.sort((a, b) => (newer(a, b) ? -1 : 1));
  // Both are in the order of the list: they are merged, not sorted again.
  const items: Item[] = [];
  let s = 0;
  let k = 0;
  while (s < snippets.length || k < stacks.length) {
    const takeStack = s >= snippets.length || (k < stacks.length && newer(stacks[k], snippets[s]));
    items.push(
      takeStack
        ? { kind: 'stack', stack: stacks[k++] }
        : { kind: 'snippet', snippet: snippets[s++], within: null },
    );
  }
  return items;
}

/** What a stack holds, in its order: its snippets, then its stacks, as the model keeps them. */
export function holdingOf(notebook: Notebook, stack: StackRecord): Item[] {
  const items: Item[] = [];
  for (const id of stack.snippets) {
    const snippet = notebook.snippet(id);
    if (snippet) items.push({ kind: 'snippet', snippet, within: null });
  }
  for (const id of stack.stacks) {
    const held = notebook.stacks.get(id);
    if (held) items.push({ kind: 'stack', stack: held });
  }
  return items;
}

/** A stack of those a snippet can be put in, with how deep it lies under the stack it is set in. */
export interface Placed {
  stack: StackRecord;
  depth: number;
}

/**
 * The stacks of a box, to be chosen among: those that lie loose first, the
 * newest first, and each followed by the stacks in it, set in, in their
 * order, down to the last.
 */
export function stacksOfBox(notebook: Notebook, box: string): Placed[] {
  const placed: Placed[] = [];
  const seen = new Set<string>();
  const visit = (stack: StackRecord, depth: number) => {
    // A ring is broken by the reading, but a stack is never visited twice.
    if (seen.has(stack.id)) return;
    seen.add(stack.id);
    placed.push({ stack, depth });
    for (const id of stack.stacks) {
      const held = notebook.stacks.get(id);
      if (held) visit(held, depth + 1);
    }
  };
  for (const stack of notebook.stacksIn(box)) visit(stack, 0);
  return placed;
}
