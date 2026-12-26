/**
 * *Boxes*: the element in which what the boxes on the pages show stands, as the header, the number of
 * the page and what the writer puts in a new box. Each element that is typeset has its own, which
 * stands under it and is not printed in its text. It is made by the first that needs it, and stands
 * last. It is an ordinary element, which can be called something else and be moved: it is known by a
 * mark (`NodeRecord.boxes`).
 *
 * - **What a document type brings** (`ElementOfType`) is made there when the type is chosen: the
 *   elements that its design names, after the options that were taken. What the type calls each is kept
 *   with it (`given`), and the boxes name it so, so that the type is held as it is. Where another type
 *   is chosen those that the old one made go again, but for one whose text the writer has changed, or
 *   has put something under: it stays, and is the writer's own from then on.
 * - **A new text** goes there too, or in the element that the writer says (*New texts in*).
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import * as Y from 'yjs';
import type { ElementOfType, Template } from '$lib/api/templates';
import type { LeanSection } from '$lib/api/documents';
import type { Design } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { term } from '$lib/i18n';
import { writeBody } from '$lib/project/model/blocks';
import { atEnd, deleteNodes, keyAt, makeNode } from '$lib/project/model/changing/elements';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { namedInBoxes } from '$lib/project/model/changing/in-boxes';
import { LOCAL, str } from '$lib/project/model/origins';
import type { Project } from '$lib/project/model/project.svelte';
import { readBody } from '$lib/project/model/text';
import { newId } from '$lib/util/id';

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

/** *Boxes* of an element that is typeset, made where it has none, as the last under it. */
function boxesMade(project: Project, at: string): string {
  const there = project.boxesOf(at);
  if (there && project.yNodes.has(there)) return there;
  const { language } = project.documentOf(at).settings;
  const siblings = childrenOf(project, at);
  const id = make(project, at, keyAt(project, siblings, siblings.length), {
    name: calledIn(language, '@boxes'),
  });
  const node = project.yNodes.get(id)!;
  node.set('boxes', true);
  node.set('excluded', true);
  return id;
}

/** What *Boxes* of a typeset element is called, or will be when it is made. */
export function boxesCalled(project: Project, at: string): string {
  const there = project.node(project.boxesOf(at))?.title.trim();
  return there || calledIn(project.documentOf(at).settings.language, '@boxes');
}

/** The element that new texts for the boxes of a typeset one go in, where that is another than its *Boxes*: it is there, and is of what is typeset. */
export function newTextsIn(project: Project, at: string): string | null {
  const said = project.node(at)?.newTextsIn;
  const there = said && !project.node(said)?.include && project.tree(at).depth.has(said);
  return there && said !== project.boxesOf(at) ? said : null;
}

/** The element that new texts for the boxes of a typeset one go in, which is there from then on. */
export const placeForNew = (project: Project, at: string): string =>
  newTextsIn(project, at) ?? project.transact(() => boxesMade(project, at));

/**
 * Makes an element for a box of what is typeset, where new texts go: a name in
 * words, or `@` and one of the words of documents. Gives its id.
 */
export function newForBox(
  project: Project,
  at: string,
  of: { name?: string; blocks?: readonly Block[] } = {},
): string {
  const { language } = project.documentOf(at).settings;
  return project.transact(() => {
    const under = newTextsIn(project, at) ?? boxesMade(project, at);
    const siblings = childrenOf(project, under);
    return make(project, under, keyAt(project, siblings, atEnd(project, siblings)), {
      name: calledIn(language, of.name ?? ''),
      blocks: of.blocks,
    });
  });
}

/** The number of the page, as a text. */
export const PAGE_NUMBER: readonly Block[] = [
  {
    kind: 'paragraph',
    name: 'text',
    indent: 0,
    content: [{ kind: 'field', says: 'page' }],
  },
];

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
): ElementOfType {
  const { language } = project.documentOf(at).settings;
  const title = project.node(id)?.title ?? '';
  const blocks = structuredClone(project.blocksOf(id));
  const under = (project.tree().children.get(id) ?? []).map((child) =>
    elementOf(project, at, child, ''),
  );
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
function bareOf(project: Project, { blocks = [] }: ElementOfType): string {
  const body = new Y.Doc().getXmlFragment('body');
  writeBody(body, [...blocks]);
  return bare(readBody(body, project.passageKinds));
}

/** Whether an element is as its type made it: nothing was written in it, and nothing was put under it. */
function asMade(project: Project, id: string, of: ElementOfType): boolean {
  const under = project.tree().children.get(id) ?? [];
  const made = of.under ?? [];
  return (
    bare(project.blocksOf(id)) === bareOf(project, of) &&
    under.length === made.length &&
    under.every((child, i) => asMade(project, child, made[i]))
  );
}

/** Whether two types have the same in an element that both bring. */
const alike = (project: Project, a: ElementOfType, b: ElementOfType): boolean =>
  bareOf(project, a) === bareOf(project, b) &&
  (a.under ?? []).length === (b.under ?? []).length &&
  (a.under ?? []).every((one, i) => alike(project, one, b.under![i]));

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

/**
 * Has a typeset element have what the type that it is given brings, as part of
 * the change that has it hold the type: `was` is what it held before. What the
 * design names and is not there is made. What the old one made goes where the
 * new design does not name it, or has something else by the same name, unless
 * the writer has written in it: then it stays, and is the writer's own where the
 * type is another.
 *
 * Without `was` nothing goes: a document that lacked its type is given it.
 */
export function takeBrought(
  project: Project,
  at: string,
  held: HeldType,
  was?: HeldType | null,
  origin: string = LOCAL,
) {
  const brought = new Map(broughtBy(held.type, held.design).map((one) => [one.id, one]));
  const there = project.givenIn(at);
  const go = new Set<string>();
  const own = new Set<string>();
  if (was) {
    const isAnother = was.type.id !== held.type.id;
    const kept = shownByHand(project, at, isAnother);
    for (const [name, id] of there) {
      const made = was.type.elements?.find((one) => one.id === name);
      const now = brought.get(name);
      if (made && !kept.has(id) && asMade(project, id, made)) {
        if (!now || !alike(project, made, now)) go.add(id);
      } else if (isAnother) own.add(id);
    }
  }
  const { depth, children } = project.tree(at);
  const lacking = [...brought.values()].filter(({ id }) => {
    // One of a type that was saved of this document is called by its id.
    const is = there.get(id) ?? (depth.has(id) ? id : undefined);
    return !is || go.has(is) || own.has(is);
  });
  if (!go.size && !own.size && !lacking.length) return;
  const boxes = project.boxesOf(at);
  const isEmpty =
    !!boxes &&
    !!project.node(boxes)?.empty &&
    (children.get(boxes) ?? []).every((id) => go.has(id));
  project.transact(() => {
    for (const id of own) project.yNodes.get(id)?.delete('given');
    if (go.size) {
      const all = [...go].flatMap((id) => project.tree(id).sequence);
      // Where nothing is left in it, and nothing is to come, there is no need of it.
      deleteNodes(project, new Set(isEmpty && !lacking.length ? [...all, boxes] : all));
    }
    if (!lacking.length) return;
    const { language } = project.documentOf(at).settings;
    const under = boxesMade(project, at);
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
