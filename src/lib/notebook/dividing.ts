/**
 * A snippet divided (`docs/plans/the-notebook.md`, stage 2; from stage 8 of
 * `docs/plans/a-general-writing-program.md` by Alt+Enter, as an element of a
 * project is, record 0108): what follows the cut becomes a new text snippet
 * in the same box with the same tags, sources and what is known
 * of it, made now and put after the old in its stack where the old lies in
 * one, else beside the old where the old is put. The new snippet is filled from the editor's document
 * and what it holds is cut from the old through the editor, as an element
 * of a project is divided (`split` in `project/text/MapText.svelte`); the
 * two are one step of undo.
 */

import type { Node as PMNode } from 'prosemirror-model';
import type { EditorView } from 'prosemirror-view';
import { bodySchema } from '$lib/editor/schema';
import { headingOfSelection } from '$lib/project/text/heading';
import type { SnippetTree } from './tree/snippets.svelte';

/** Whether a document of a text holds nothing but empty paragraphs. */
function holdsNothing(doc: PMNode): boolean {
  let nothing = true;
  doc.forEach((block) => {
    if (block.type.name !== 'paragraph') nothing = false;
    else
      block.forEach((inline) => {
        const blank = inline.isText
          ? !inline.text?.trim()
          : inline.type.name === 'hard_break' || inline.type.name === 'linemark';
        if (!blank) nothing = false;
      });
  });
  return nothing;
}

/** A document of the texts holding what is given, or none where it cannot hold it. */
function textOf(content: PMNode['content']): PMNode | null {
  const doc = bodySchema.topNodeType.createAndFill(null, content);
  if (!doc) return null;
  try {
    doc.check();
  } catch {
    return null;
  }
  return holdsNothing(doc) ? null : doc;
}

/** A text without the spaces its first paragraph begins with, which the cut leaves there. */
function withoutLeadingSpaces(doc: PMNode): PMNode {
  const first = doc.firstChild;
  const text = first?.isTextblock ? first.firstChild : null;
  if (!first || !text?.isText) return doc;
  const spaces = text.text!.length - text.text!.trimStart().length;
  if (!spaces) return doc;
  return doc.copy(doc.content.replaceChild(0, first.cut(spaces)));
}

/** A new snippet of what is given, beside the old, and what it holds cut from the old by `cut`: one step of undo. */
function divide(
  notebook: SnippetTree,
  snippet: string,
  text: PMNode,
  cut: () => void,
): string | null {
  const old = notebook.snippet(snippet);
  if (!old) return null;
  notebook.checkpoint();
  const made = notebook.transact(() => {
    // Of the same text, it came from where the old came from, and is known as the old is.
    const id = notebook.addTextSnippet({
      after: snippet,
      tags: old.tags,
      sources: old.sources.filter((s): s is string => s !== null),
      about: old.about,
    });
    notebook.fillFrom(id, text);
    return id;
  });
  cut();
  notebook.checkpoint();
  return made;
}

/**
 * Makes the paragraph the cursor is in, or what is selected, a snippet of its
 * own after this one, as a paragraph of a project's text is made an element
 * (record 0108, `headingOfSelection`): with nothing selected the paragraph
 * (only its line, where it has line breaks) and all after it; with words
 * selected, what is selected and all after it. Snippets names its snippets
 * by their time, so what is taken stays the first paragraph of the new
 * snippet's text and is no name. Nothing where either side would hold
 * nothing. Gives the id of the new snippet.
 */
export function divideHere(
  notebook: SnippetTree,
  snippet: string,
  view: EditorView,
): string | null {
  const { state } = view;
  const { doc } = state;
  const at = headingOfSelection(doc, state.selection).cutFrom;
  const end = doc.content.size;
  const cut = textOf(doc.cut(at, end).content);
  const text = cut && withoutLeadingSpaces(cut);
  if (!text || !textOf(doc.cut(0, at).content)) return null;
  return divide(notebook, snippet, text, () => view.dispatch(view.state.tr.delete(at, end)));
}
