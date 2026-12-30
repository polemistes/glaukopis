/**
 * What the boxes on the pages show, as far as it is made for them: the elements that a document type brings, and what is new
 * in a box.
 *
 * - **What a document type brings** (`ElementOfType`) stands under one element, made with it when the type is chosen: the
 *   last under what is typeset, called as the type is, *Only in boxes* and folded. It is an ordinary element, known by a
 *   fact that is kept with it (`NodeRecord.ofType`), and what stands in it is the type's. The type brings the
 *   elements that its design names, after the options that were taken. What the type calls each is kept
 *   with it (`given`), and the boxes name it so, so that the type is held as it is.
 * - **What is new in a box** goes in the element that the writer has said (`NodeRecord.newTextsIn` of what is typeset), under
 *   what is typeset. Where none is said, or it is there no more, the writer is asked (`new-texts.svelte.ts`).
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import * as Y from 'yjs';
import type { ElementOfType, Template } from '$lib/api/templates';
import type { LeanSection } from '$lib/api/documents';
import type { Design } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { t, term } from '$lib/i18n';
import { writeBody } from '$lib/project/model/blocks';
import {
  atEnd,
  deleteNodes,
  keyAt,
  makeNode,
  OF_THE_TYPESET,
} from '$lib/project/model/changing/elements';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { namedInBoxes } from '$lib/project/model/changing/in-boxes';
import { LOCAL, str } from '$lib/project/model/origins';
import type { Project } from '$lib/project/model/project.svelte';
import { isOut } from '$lib/project/model/standing';
import { paragraph, readBody } from '$lib/project/model/text';
import { newId } from '$lib/util/id';
import { calledName, documents } from './documents.svelte';

/** What an element is called that a type brings: `@` and one of the words of documents, in the language of the document. */
function calledIn(language: string | undefined, name: string): string {
  const word = /^@([\p{L}-]+)$/u.exec(name.trim())?.[1];
  if (!word) return name;
  return term(language, `document-${word}`) ?? term('en', `document-${word}`) ?? word;
}

/** An element to be made, with what stands under it. */
interface ToMake {
  name: string;
  blocks?: readonly Block[];
  /** What its type calls it. */
  given?: string;
  under?: readonly ToMake[];
}

/** A text as one that is new: an image, a table and a formula are other ones than those it was copied from. */
const anew = (blocks: readonly Block[]): Block[] =>
  blocks.map((block): Block => {
    switch (block.kind) {
      case 'figure':
      case 'equation':
        return { ...block, id: '' };
      case 'table': {
        const rows = block.rows.map((row) =>
          row.map((cell) => ({ ...cell, content: anew(cell.content) })),
        );
        return { ...block, id: '', rows };
      }
      case 'row':
        return { ...block, items: anew(block.items) as typeof block.items };
      case 'parallel':
        return { ...block, left: anew(block.left), right: anew(block.right) };
      default:
        return block;
    }
  });

/** Makes an element under another, as part of a change: read by the rest of the program when that is done. */
function make(project: Project, under: string, order: string, of: ToMake): string {
  const id = newId();
  const node = makeNode(project, id, { parent: under, order, title: of.name });
  if (of.given) node.set('given', of.given);
  const body = node.get('body');
  if (of.blocks?.length && body instanceof Y.XmlFragment) writeBody(body, anew(of.blocks));
  const siblings: string[] = [];
  for (const one of of.under ?? [])
    siblings.push(make(project, id, keyAt(project, siblings, siblings.length), one));
  return id;
}

/** The elements right under one, in their order, as the shared document has them now, also in the middle of a change. */
function childrenOf(project: Project, id: string): string[] {
  const under = [...project.yNodes].filter(([, node]) => node.get('parent') === id);
  const order = ([, node]: (typeof under)[number]) => str(node.get('order'), 'a0');
  return under
    .sort((a, b) => (order(a) < order(b) || (order(a) === order(b) && a[0] < b[0]) ? -1 : 1))
    .map(([child]) => child);
}

/** Where what is new in a box is to go: in an element that is there, or in a new one that is called so. */
export type Place = { element: string } | { name: string };

/** Whether an element can hold what is new in the boxes of `at`: it is that or under it, as the shared document has it now, and is printed. */
function isPlace(project: Project, at: string, id: unknown): id is string {
  const seen = new Set<string>();
  let one = id;
  while (typeof one === 'string' && !seen.has(one)) {
    const node = project.yNodes.get(one);
    if (!node) return false;
    if (one === at) return true;
    if (node.get('excluded') === true) return false;
    seen.add(one);
    one = node.get('parent');
  }
  return false;
}

/** The element that new texts for the boxes of a typeset one go in, where one is said: it is there, and is of what is typeset. Reactive. */
export function newTextsIn(project: Project, at: string): string | null {
  const said = project.node(at)?.newTextsIn;
  return said && project.tree(at).depth.has(said) && !isOut(project, at, said) ? said : null;
}

/**
 * The element that what is new for the boxes of a typeset one goes in: the one that is said, and else `place`, which is said
 * from then on. A new one is the last under what is typeset, *Only in boxes* and folded.
 */
export function placeForNew(
  project: Project,
  at: string,
  place: Place = { name: t('pages-loose-elements') },
): string {
  const top = project.yNodes.get(at);
  const said = top?.get('newTextsIn');
  if (isPlace(project, at, said)) return said;
  return project.transact(() => {
    let id = 'element' in place && isPlace(project, at, place.element) ? place.element : null;
    if (!id) {
      const siblings = childrenOf(project, at);
      const name = ('name' in place && place.name.trim()) || t('pages-loose-elements');
      id = make(project, at, keyAt(project, siblings, siblings.length), { name });
      const node = project.yNodes.get(id)!;
      for (const fact of ['onlyInBoxes', 'collapsed']) node.set(fact, true);
    }
    top?.set('newTextsIn', id);
    return id;
  });
}

/**
 * Makes an element for a box of what is typeset, where new texts go (`under`): a name in
 * words, or `@` and one of the words of documents. Gives its id.
 */
export function newForBox(
  project: Project,
  at: string,
  of: { name?: string; blocks?: readonly Block[] } = {},
  under?: string,
): string {
  const { language } = project.documentOf(at).settings;
  return project.transact(() => {
    const place = under ?? placeForNew(project, at);
    const siblings = childrenOf(project, place);
    return make(project, place, keyAt(project, siblings, atEnd(project, siblings)), {
      name: calledIn(language, of.name ?? ''),
      blocks: of.blocks,
    });
  });
}

/** The number of the page, as a text. */
export const PAGE_NUMBER: readonly Block[] = [paragraph([{ kind: 'field', says: 'page' }])];

// ---- what a document type brings ----

/** The elements a type brings that a design of it names, in the order that the type has them. */
export function broughtBy(type: Template, design: Design | undefined): ElementOfType[] {
  const named = new Set(namedInBoxes(design));
  return (type.elements ?? []).filter((one) => named.has(one.id));
}

/**
 * What a type brings as it is handed over for pages made to be looked at, of a document that has not the type: each
 * is there under an id that no element has.
 */
export function broughtUnmade(
  type: Template,
  design: Design | undefined,
  language: string | undefined,
): LeanSection[] {
  const out: LeanSection[] = [];
  const put = (one: ElementOfType, level: number, given?: string) => {
    const element = `type-${type.id}-${out.length}`;
    out.push({
      level,
      heading: [{ kind: 'text', text: calledIn(language, one.name), marks: {} }],
      element,
      ...(given ? { given } : {}),
      depth: level + 1,
      stamp: `?${element}`,
      blocks: [...(one.blocks ?? [])],
    });
    for (const child of one.under ?? []) put(child, level + 1);
  };
  for (const one of broughtBy(type, design)) put(one, 0, one.id);
  return out;
}

/**
 * An element as a type is to bring it, with what stands under it: by the name that the design has for it. `was` is what
 * the type of the document has by that name, whose own name stays where the writer has not given it another.
 */
export function elementOf(
  project: Project,
  at: string,
  id: string,
  name: string,
  was?: ElementOfType,
  /** Elements that the type brings by themselves, and that are not taken with what they stand under. */
  apart: ReadonlySet<string> = new Set(),
): ElementOfType {
  const { language } = project.documentOf(at).settings;
  const title = project.node(id)?.title ?? '';
  const blocks = structuredClone(project.blocksOf(id));
  const under = (project.tree().children.get(id) ?? [])
    .filter((child) => !apart.has(child))
    .map((child) => elementOf(project, at, child, '', undefined, apart));
  return {
    id: name,
    name: was && calledIn(language, was.name) === title ? was.name : title,
    ...(blocks.length ? { blocks } : {}),
    ...(under.length ? { under } : {}),
  };
}

/** What is told from others by an id, which is another in every text that is made of the same. */
const WITH_AN_ID = new Set(['figure', 'table', 'equation', 'field']);

/** A text to be compared with another, without the ids of what is in it. */
const bare = (blocks: readonly Block[]): string =>
  JSON.stringify(blocks, (_, value: unknown) =>
    value && typeof value === 'object' && WITH_AN_ID.has((value as { kind?: string }).kind ?? '')
      ? { ...value, id: undefined }
      : value,
  );

/** The same of the text that a type has, as the project keeps and reads it. */
function bareOf({ blocks = [] }: ElementOfType): string {
  const body = new Y.Doc().getXmlFragment('body');
  writeBody(body, [...blocks]);
  return bare(readBody(body));
}

/** Whether an element is as its type made it: nothing was written in it, and nothing was put under it. */
function asMade(project: Project, id: string, of: ElementOfType): boolean {
  const under = project.tree().children.get(id) ?? [];
  const made = of.under ?? [];
  return (
    bare(project.blocksOf(id)) === bareOf(of) &&
    under.length === made.length &&
    under.every((child, i) => asMade(project, child, made[i]))
  );
}

/** Whether two types have the same in an element that both bring. */
const alike = (a: ElementOfType, b: ElementOfType): boolean =>
  bareOf(a) === bareOf(b) &&
  (a.under ?? []).length === (b.under ?? []).length &&
  (a.under ?? []).every((one, i) => alike(one, b.under![i]));

/**
 * The elements that boxes name by their ids as the writer has said it, where that stays: of one page and within an
 * element, and of all the pages of `at` where its type is not another.
 */
const shownByHand = (project: Project, at: string, isAnother: boolean): Set<string> =>
  new Set(
    project
      .elementsOfPages()
      .flatMap((id) => [
        ...project.adjustedIn(id).map((one) => one.said),
        project.withinSaid(id),
        ...(id === at && isAnother ? [] : [project.designSaid(id)]),
      ])
      .flatMap((said) =>
        Object.entries(said).flatMap(([path, value]) => namedInBoxes(value, path)),
      ),
  );

/** What the element that holds what a type brings is called: as the type is, where types are chosen. */
const calledAs = ({ type }: HeldType): string => {
  const listed = documents.templateSummary(type.id);
  return listed ? calledName(listed) : type.name || type.id;
};

/** The element that holds what a document type brings for what is typeset, made where there is none: the last under it, *Only in boxes* and folded. */
function ofTypeMade(project: Project, at: string, held: HeldType): string {
  const there = project.ofTypeIn(at);
  if (there && project.yNodes.get(there)?.get('ofType')) return there;
  const siblings = childrenOf(project, at);
  const id = make(project, at, keyAt(project, siblings, siblings.length), {
    name: calledAs(held),
  });
  const node = project.yNodes.get(id)!;
  for (const fact of ['ofType', 'onlyInBoxes', 'collapsed']) node.set(fact, true);
  return id;
}

/** What of the writer's is kept as another type is chosen, by the ids of the elements, and where it goes, where no place for new texts is said. */
export interface Kept {
  elements: readonly string[];
  place?: Place;
}

/**
 * What stands in the element that holds what the type of a document brought, and could be kept as another type is chosen: each
 * right under it that the writer has made or has changed, with all under it, and what is shown by a box that stays; and that
 * element itself, where something is written in it.
 */
export function ownInType(
  project: Project,
  at: string,
  was = project.node(at)?.heldType,
): string[] {
  const holds = project.ofTypeIn(at);
  if (!holds || !was) return [];
  const { children, sequence } = project.tree(holds);
  const shown = shownByHand(project, at, true);
  const isShown = (id: string): boolean =>
    shown.has(id) || (children.get(id) ?? []).some((child) => isShown(child));
  const stays = (id: string) => {
    const name = project.node(id)?.given ?? id;
    const made = was.type.elements?.find((one) => one.id === name);
    return !made || isShown(id) || !asMade(project, id, made);
  };
  const isWritten = sequence.length > 0 && !project.node(holds)?.empty;
  return [...(isWritten ? [holds] : []), ...(children.get(holds) ?? []).filter(stays)];
}

/** Has elements stand under another, after those that are there, as part of a change. */
function putUnder(project: Project, ids: readonly string[], under: string) {
  const siblings = childrenOf(project, under).filter((id) => !ids.includes(id));
  for (const id of ids) {
    const node = project.yNodes.get(id)!;
    const order = keyAt(project, siblings, siblings.length);
    siblings.push(id);
    node.set('parent', under);
    node.set('order', order);
  }
}

/**
 * Has elements be the type's from then on, as part of the change that has a document hold a type that was saved of it: they are
 * put into the element of the type, which is made where there is none. That is called as the type is, where it was called as
 * the one that the document had.
 */
export function putIntoType(
  project: Project,
  at: string,
  held: HeldType,
  ids: readonly string[],
  was?: HeldType | null,
) {
  const there = project.ofTypeIn(at);
  if (there && was && project.node(there)?.title === calledAs(was))
    project.setTitle(there, calledAs(held));
  if (ids.length) putUnder(project, ids, ofTypeMade(project, at, held));
}

/**
 * Has a typeset element have what the type that it is given brings, as part of
 * the change that has it hold the type: `was` is what it held before. All of it stands under one element
 * (`Project.ofTypeIn`), which is made with it.
 *
 * - Where the type is another, that element goes with all in it that is as the old type made it, and that of the new one is
 *   made. What is to be kept of what else is in it (`keep`, or all of `ownInType`) is put where new texts go.
 * - Where it is the same, with another option of a choice or taken anew, what the design names and is not there is made,
 *   and what it names no more, or has something else for, goes, but for what the writer has written in, which stays where
 *   it is.
 * - Without `was` nothing goes: a document that lacked its type is given it.
 */
export function takeBrought(
  project: Project,
  at: string,
  held: HeldType,
  was?: HeldType | null,
  { origin = LOCAL, keep }: { origin?: string; keep?: Kept } = {},
) {
  const brought = new Map(broughtBy(held.type, held.design).map((one) => [one.id, one]));
  const isAnother = !!was && was.type.id !== held.type.id;
  const holds = project.ofTypeIn(at);
  const there = project.givenIn(at);
  const own = isAnother ? ownInType(project, at, was) : [];
  const stays = keep ? own.filter((id) => keep.elements.includes(id)) : own;
  const go = new Set<string>();
  if (isAnother) {
    if (holds) go.add(holds);
  } else if (was) {
    const kept = shownByHand(project, at, false);
    for (const [name, id] of there) {
      const made = was.type.elements?.find((one) => one.id === name);
      const now = brought.get(name);
      const isLeft = !now || (made && !alike(made, now));
      if (made && isLeft && !kept.has(id) && asMade(project, id, made)) go.add(id);
    }
  }
  const { depth, children } = project.tree(at);
  const lacking = [...brought.values()].filter(({ id }) => {
    // One of a type that was saved of this document is called by its id.
    const is = (isAnother ? undefined : there.get(id)) ?? (depth.has(id) ? id : undefined);
    const goes = !!is && project.pathTo(is).some((one) => go.has(one)) && !stays.includes(is);
    return !is || goes;
  });
  if (!go.size && !lacking.length) return;
  const isEmptied =
    !isAnother &&
    !lacking.length &&
    !!holds &&
    !!project.node(holds)?.empty &&
    (children.get(holds) ?? []).every((id) => go.has(id));
  project.transact(() => {
    if (stays.length) {
      // What goes is no place for what stays.
      const said = project.node(at)?.newTextsIn;
      if (said && project.pathTo(said).includes(holds!))
        project.yNodes.get(at)?.delete('newTextsIn');
      putUnder(project, stays, placeForNew(project, at, keep?.place));
      // What a type gave is the writer's own from then on.
      for (const id of stays)
        for (const fact of OF_THE_TYPESET) project.yNodes.get(id)?.delete(fact);
    }
    // What went elsewhere with all under it is no more under what goes.
    const isKept = (id: string) =>
      project.pathTo(id).some((one) => stays.includes(one) && one !== holds);
    const all = [...go, ...(isEmptied ? [holds!] : [])].flatMap((id) => project.tree(id).sequence);
    deleteNodes(project, new Set(all.filter((id) => !isKept(id) && !stays.includes(id))));
    if (!lacking.length) return;
    const { language } = project.documentOf(at).settings;
    const under = ofTypeMade(project, at, held);
    const siblings = childrenOf(project, under);
    const toMake = (one: ElementOfType): ToMake => ({
      name: calledIn(language, one.name),
      blocks: one.blocks,
      under: one.under?.map(toMake),
    });
    for (const one of lacking) {
      const order = keyAt(project, siblings, siblings.length);
      siblings.push(make(project, under, order, { ...toMake(one), given: one.id }));
    }
  }, origin);
}
