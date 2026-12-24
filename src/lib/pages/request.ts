/**
 * The pages of a document as they are asked for (`api/pages.ts`): the
 * document, its reference style, its design, all that the writer says of
 * its pages, and the fonts it carries. What is shown, what is printed and what is written as a PDF are
 * asked for with the same, so that they are the same pages.
 */

import type { PagesRequest, TextPlace } from '$lib/api/pages';
import { designAt } from '$lib/document/designs';
import { documents, styleAsked } from '$lib/document/documents.svelte';
import { carriedFonts } from '$lib/document/fonts';
import { leanDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';

/**
 * What the pages of the document of an element are asked for with, under a
 * key that tells them from others. The texts are in it but for those whose
 * stamps are in `sent`, which are kept where the pages are made. `writes` is the
 * paragraph that is written in where nothing is in it yet.
 */
export function pagesAsked(
  key: string,
  project: Project,
  at: string,
  style: string,
  sent: ReadonlySet<string> = new Set(),
  writes?: TextPlace,
): PagesRequest {
  const document = leanDocument(project, at, sent);
  const fonts = [...new Set(carriedFonts(project).map((font) => font.hash))];
  return {
    key,
    ...styleAsked(project, style),
    ...designAt(project, at, document),
    ...(fonts.length ? { fonts } : {}),
    ...(writes ? { writes } : {}),
    document,
  };
}

/** The same, once what the document is made by has been read: its type, its design and its style. */
export async function pagesRequest(
  key: string,
  project: Project,
  at: string,
): Promise<PagesRequest> {
  const { style } = await documents.choiceRead(project, at);
  return pagesAsked(key, project, at, style);
}
