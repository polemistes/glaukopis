/**
 * What is marked on the pages put on the clipboard as a copy from the text is,
 * from the text itself (`copied.ts`): where that goes over several elements, of
 * which no editor has all.
 */

import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { Slice, type Node } from 'prosemirror-model';
import * as Y from 'yjs';
import type { Block } from '$lib/api/text';
import { fieldsMarked } from '$lib/editor/base/field-marks';
import { documents } from '$lib/document/documents.svelte';
import { copiedOf, type Seen } from '$lib/editor/clipboard';
import { imagesIn } from '$lib/figures/copied-images';
import { fieldsOf } from '$lib/figures/field-view.svelte';
import { numbering, pointerText } from '$lib/figures/numbering.svelte';
import { writeBody } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { refForm } from '$lib/project/model/text';
import type { Pages } from '../pages.svelte';
import { sliceOf, type Texts } from './copied';
import { markedOf, piecesOf, stretchesOf, type Mark, type Order, type Portion } from './marked';

/** The letters that are marked on the pages from one to another, in the order they are read. */
async function portionsOn(
  pages: Pages,
  mark: Mark,
  { first, last, stream, order }: Over,
): Promise<Portion[]> {
  const numbers = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  await pages.maps(numbers);
  return numbers.flatMap((n) => {
    const map = pages.mapNow(n);
    return map ? markedOf(piecesOf(map, stream, order), mark, order) : [];
  });
}

/** The texts of the project, each read once for a copy; `fields` is given what the fields in them say. */
function textsOf(project: Project, at: string, pages: Pages, fields: Map<Node, string>): Texts {
  const read = new Map<string, Node | null>();
  const once = (key: string, make: () => Node | null) => {
    if (!read.has(key)) read.set(key, make());
    return read.get(key)!;
  };
  const of = (element: string, which: 'title' | 'body') =>
    once(`${which} ${element}`, () => {
      const fragment = project.fragment(element, which);
      if (!fragment) return null;
      try {
        const schema = which === 'title' ? titleSchema : bodySchema;
        const text = fieldsMarked(yXmlFragmentToProseMirrorRootNode(fragment, schema));
        if (which === 'body')
          for (const [field, says] of fieldsOf(project, at, element, text)) fields.set(field, says);
        return text;
      } catch (error) {
        console.warn('a text could not be read to be copied', error);
        return null;
      }
    });
  return {
    schema: bodySchema,
    body: (element) => of(element, 'body'),
    title: (element) => of(element, 'title'),
    depth: (element) => Math.max(1, project.tree(at).depth.get(element) ?? 1),
    made: async ({ place, kind, style, from, to }) =>
      // With the numbers of pages that it shows, as a contents does.
      ((told) => told?.printed ?? told?.words ?? '')(
        await pages.setting({ ...place, kind, style, at: from, to }),
      ),
  };
}

/** What a mark goes over: the pages, and what flows there, in which order its texts are. */
export interface Over {
  first: number;
  last: number;
  stream: string;
  order: Order;
}

/** What is marked, as words and as HTML, as a copy from the text is made. */
export async function copiedFrom(
  project: Project,
  at: string,
  pages: Pages,
  mark: Mark,
  over: Over,
): Promise<{ text: string; html: string }> {
  const fields = new Map<Node, string>();
  const stretches = stretchesOf(await portionsOn(pages, mark, over));
  const headings = new Map<Node, number>();
  const slice = await sliceOf(textsOf(project, at, pages, fields), stretches, headings);
  if (!slice) return { text: '', html: '' };
  // What points elsewhere reads as it does in the text of the document.
  const numbers = numbering.of(project, at);
  const pointed = (target: string, form: string) =>
    pointerText(numbers.byId.get(target), refForm(form));
  const field = (one: Node) => fields.get(one) ?? '';
  const image = await imagesIn(slice.content.content);
  return copiedOf(slice, { ...seenIn(project, at), pointed, field, headings, image });
}

/** What the text of a document is seen with where it is copied: its language and its kinds, as its design has them. */
function seenIn(project: Project, at: string): Seen {
  return {
    language: project.documentOf(at).settings.language,
    own: project.passageKinds,
    design: documents.shownAt(project, at),
  };
}

/** Some blocks of a text, as words and as HTML, as a copy from the text is made. */
export async function blocksCopied(
  project: Project,
  at: string,
  blocks: readonly Block[],
): Promise<{ text: string; html: string }> {
  const body = new Y.Doc().getXmlFragment('body');
  writeBody(body, [...blocks]);
  const doc = yXmlFragmentToProseMirrorRootNode(body, bodySchema);
  const image = await imagesIn(doc.content.content);
  return copiedOf(new Slice(doc.content, 0, 0), { ...seenIn(project, at), image });
}
