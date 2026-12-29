/**
 * What is marked on the pages put on the clipboard as a copy from the text is,
 * from the text itself (`copied.ts`): where that goes over several elements, of
 * which no editor has all. And an image, a table or an equation that is selected there.
 */

import { Fragment, Slice, type Node } from 'prosemirror-model';
import type { TextPlace } from '$lib/api/pages';
import { selectedAt } from '$lib/editor/base/places';
import { copiedOf } from '$lib/editor/clipboard';
import { countedAnew } from '$lib/editor/numbered';
import { pointedAt, seenIn, textRead } from '$lib/editor/copied-texts';
import { imagesIn } from '$lib/figures/copied-images';
import { withCaptions } from '$lib/project/model/captions';
import { kindsAt } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { bodySchema } from '$lib/project/model/schema';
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

/** A slice as words and as HTML, seen as the document of `at` has it, with what the fields in it say. */
async function written(
  project: Project,
  at: string,
  slice: Slice,
  fields: ReadonlyMap<Node, string>,
  headings?: ReadonlyMap<Node, number>,
): Promise<{ text: string; html: string }> {
  const pointed = pointedAt(project, at);
  const field = (one: Node) => fields.get(one) ?? '';
  const image = await imagesIn(slice.content.content);
  return copiedOf(countedAnew(slice), {
    ...{ ...seenIn(project, at), pointed, field, headings, image },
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
    once(`${which} ${element}`, () => textRead(project, at, element, which, fields));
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
  return slice ? written(project, at, slice, fields, headings) : { text: '', html: '' };
}

/** An image, a table or an equation of a text with its captions, as words and as HTML, as a copy from the text is made. */
export async function thingCopied(
  project: Project,
  at: string,
  { element, steps }: TextPlace,
): Promise<{ text: string; html: string }> {
  const fields = new Map<Node, string>();
  // The whole text is read, since what is counted in a caption is counted in all of it.
  const text = element ? textRead(project, at, element, 'body', fields) : null;
  const there = text && selectedAt(text, steps, 0, 0);
  if (!element || !text || !there?.thing) return { text: '', html: '' };
  const $at = text.resolve(there.from);
  const { children } = $at.parent;
  const kindOf = (n: number) =>
    children[n].type.name === 'paragraph' ? String(children[n].attrs.kind) : null;
  const own = kindsAt(project, element);
  const { from, to } = withCaptions(children.length, $at.index(), kindOf, own);
  const things = Fragment.from(children.slice(from, to));
  return written(project, at, new Slice(things, 0, 0), fields);
}
