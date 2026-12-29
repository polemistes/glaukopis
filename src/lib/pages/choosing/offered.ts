/**
 * Choosing a document type on the pages: plain functions, tested on their own.
 * Which types are offered, and in which order; what a type's pages are asked
 * for with, made of the request of the document's own; and which of them stands
 * for the type.
 *
 * Offered are the kinds of thing that are made: the writer's own types
 * first, with those the document holds that this computer lacks, then the
 * plain document, then the general types in their groups. Those of journals,
 * publishers and style guides are not, since their pages are all those of
 * the manuscript: where they are offered (`document/publication-types.svelte.ts`),
 * it is in Document properties.
 */

import type { LeanDocument } from '$lib/api/documents';
import type { Design, PageMap, PagesRequest } from '$lib/api/pages';
import type { Template, TemplateGroup, TemplateSummary } from '$lib/api/templates';
import { broughtUnmade } from '$lib/document/boxes';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { kindsCarried } from '$lib/project/model/changing/passage-kinds';
import { kindsOfDesign } from '$lib/project/model/document-kinds';
import { isMade } from '$lib/project/model/spots';

/** The groups of the general types, in the order they are offered: as Document properties has them. */
export const KINDS: readonly TemplateGroup[] = [
  'article',
  'book',
  'fiction',
  'poetry',
  'stage',
  'other',
];

/** A type as the choosing offers it. */
export interface Offered {
  id: string;
  name: string;
  group: TemplateGroup;
  /** What the type says of itself, of one of the writer's own. */
  description: string;
  /** How large its page is, in millimetres, as the list tells: for its place before it is made. */
  width: number;
  height: number;
  /** The type as the document holds it, where this computer lacks it: its pages are made by the design held. */
  held?: HeldType;
}

/** The types offered, in their order, from those of this computer and those the document holds. */
export function offeredTypes(
  listed: readonly TemplateSummary[],
  held: readonly HeldType[],
): Offered[] {
  const of = (t: TemplateSummary): Offered => ({
    id: t.id,
    name: t.name,
    group: t.group,
    description: t.description ?? '',
    width: t.pages?.width || 210,
    height: t.pages?.height || 297,
  });
  const lacking = held
    .filter((h) => !listed.some((t) => t.id === h.type.id))
    .map<Offered>((h) => ({
      id: h.type.id,
      name: h.type.name,
      group: 'own',
      description: h.type.description,
      width: 210,
      height: 297,
      held: h,
    }));
  const own = [...listed.filter((t) => t.group === 'own').map(of), ...lacking];
  const plain = listed.filter((t) => t.group === 'plain').map(of);
  const kinds = KINDS.flatMap((group) => listed.filter((t) => t.group === group).map(of));
  return [...own, ...plain, ...kinds];
}

/**
 * What a type's pages are asked for with: the request of the document's own
 * pages, under the type's key, with the type's design in the place of the one
 * held, and nothing of what the document says otherwise or of one page alone.
 * Its boxes show the elements that the type brings, as if they were there, and
 * those that the type of the document gave it are none of them. Its kinds are
 * those of the type, and after them the others of the document, which stay in one that is given another type
 * (`kindsKept`). The fonts the type carries are sent beside those of the document.
 */
export function typeAsked(asked: PagesRequest, type: Template, design: Design): PagesRequest {
  const { changes: _c, within: _w, types: _t, adjusted: _a, fonts: carried = [], ...rest } = asked;
  const all = [...new Set([...carried, ...(type.fonts ?? [])])];
  const { boxed: _b, ...document } = asked.document;
  const boxed = broughtUnmade(type, design, document.language);
  const kinds = kindsOfDesign(design, type.ownKinds);
  const others = (document.kinds ?? []).filter(({ id }) => !kinds.some((one) => one.id === id));
  return {
    ...rest,
    design,
    document: {
      ...document,
      sections: document.sections.map(({ given: _g, ...section }) => section),
      ...(boxed.length ? { boxed } : {}),
      kinds: [...kindsCarried(kinds), ...others],
    },
    ...(all.length ? { fonts: all } : {}),
  };
}

/**
 * The elements whose text is the running text of a document: those that are
 * no part of a kind, a dedication, a copyright, a preface, and none that the
 * program makes, a contents, a bibliography. Their first page stands for a
 * type, so that a title page or a page of its own alone does not.
 */
export function runningIn(document: Pick<LeanDocument, 'sections'>): Set<string> {
  const out = new Set<string>();
  for (const section of document.sections)
    if (section.element && !section.as && !section.made) out.add(section.element);
  return out;
}

/**
 * The first of some pages on which the running text stands: a text, a
 * picture or a table of one of those elements that the writer wrote, and not
 * a line the program made of them. Nothing where none of the pages has one.
 * With `sizes`, those of the pages, a text whose box goes over the edge of its page
 * is passed by: that room is for an image.
 */
export function firstOfText(
  maps: readonly PageMap[],
  running: ReadonlySet<string>,
  sizes?: readonly { width: number }[],
): number | null {
  for (const map of maps) {
    const width = sizes?.[map.number - 1]?.width ?? Infinity;
    const within = (box: PageMap['boxes'][number]) =>
      !sizes || (box.x >= 0 && box.x + box.width <= width);
    const has = map.boxes
      .filter(within)
      .some((box) =>
        box.things.some(
          (thing) =>
            !!thing.place.element && running.has(thing.place.element) && !isMade(thing.place.steps),
        ),
      );
    if (has) return map.number;
  }
  return null;
}

/** The options of a type's choices as a key: the same options, the same key, in whatever order they were said. */
export function optionsKey(options: Readonly<Record<string, string>>): string {
  return Object.keys(options)
    .filter((choice) => options[choice])
    .sort()
    .map((choice) => `${choice}=${options[choice]}`)
    .join('&');
}

/** The options that are taken: one that is left as the design has it is none. */
export function taken(options: Readonly<Record<string, string>>): Record<string, string> {
  return Object.fromEntries(Object.entries(options).filter(([, option]) => option));
}

/**
 * How large a page is drawn in a place of a size, in pixels, and its
 * proportions kept: as large as the place lets it be, the width or the height.
 */
export function fitted(
  page: { width: number; height: number },
  room: { width: number; height: number },
): { width: number; height: number } {
  const scale = Math.min(room.width / page.width, room.height / page.height);
  return { width: Math.round(page.width * scale), height: Math.round(page.height * scale) };
}
