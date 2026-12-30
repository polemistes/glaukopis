/**
 * Types of the writer's own: what a document has of its type, its design, its
 * parts and what it requires, saved by a name as a type that is listed first
 * wherever types are chosen. The core keeps them whole, a file each, in
 * `types/` of the data folder (`Templates::save_own`), and never writes or
 * takes away a type that comes with Glaukopis.
 *
 * What is saved of the document of an element is what everything reads of
 * it (`holderOf`, `typeAt`): the type it holds, with its parts in their
 * order, what is made of it and its choices; what its bibliography is called;
 * what the
 * document requires and its reference style as it has them now; its design
 * whole, in which are what the notes are called and the kinds of paragraph in hand with
 * their keys, with all that the document says otherwise laid in by the core and
 * with its row of pages, those laid by hand among them, without what is said
 * within one element or follows the text; the numberings of its topmost element
 * that the writer ticks, which its design has from then on; the elements in the element of its type (`boxes.ts`) that its
 * boxes show, and those of the others that the writer ticks, which are the type's from then on, with the images in them; the writer's own kinds of paragraph and
 * of words; and the fonts it carries that the design, an option of its choices or those kinds name, by
 * their hashes.
 */

import type { OwnKind } from '$lib/api/documents';
import type { Numbering } from '$lib/api/numberings';
import type { Choice, ChoiceOption, ContentsItem, GeneratedPart } from '$lib/api/templates';
import type { Design, DesignChanges } from '$lib/api/pages';
import {
  templatesDeleteOwn,
  templatesDesignForType,
  templatesSaveOwn,
  type ElementOfType,
  type Template,
} from '$lib/api/templates';
import { isNamed, textsIn } from '$lib/project/model/changing/fonts';
import { ownKindsOf } from '$lib/project/model/changing/passage-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { namedInBoxes } from '$lib/project/model/changing/in-boxes';
import { documentWord } from '$lib/i18n';
import { partOf } from '$lib/project/model/parts';
import { subtree } from '$lib/project/model/tree';
import { elementOf, putIntoType } from './boxes';
import { optionDesigns, savedChoices } from './choices';
import { choicesOf, designNow } from './held-choices';
import { asStep } from '$lib/project/model/design-paths';
import { levelsAt } from './levels';
import { designOf } from './designs';
import { standsText } from './stands';
import { documents, templateUsed } from './documents.svelte';
import { isWithoutText } from '$lib/project/model/standing';

/** What of a document is saved as a type. */
export interface OfDocument {
  /** The type it holds, with what the document requires laid over it. */
  type: Template;
  /** Its reference style, as the document has it. */
  style: string;
  /** Its design whole, as a type holds it. */
  design: Design;
  /** The elements of its type that its boxes show, and those of the options of its choices; and what of the others is to be the type's. */
  elements: ElementOfType[];
  /** Its choices, whose boxes show those too. */
  choices: Choice[];
  /** What its bibliography is called, where that is otherwise than usual. */
  bibliography?: string;
  /** What the document says of its own pages alone, which the type has not: it keeps that. */
  kept: DesignChanges;
  kinds: OwnKind[];
  /** The numberings of its topmost element, which its design has not. */
  numberings: readonly Numbering[];
  /** The files of the fonts it carries that the design or the kinds name, by their hashes. */
  fonts: string[];
}

/**
 * The other parts a type of one's own is saved with, by their ids, in the order
 * they stand, and `body` where the text begins; those that are not among them
 * are none of its parts. Nothing where the type keeps those it was made from.
 */
export type PartsOfType = readonly string[];

/** An other part that a type of one's own may be saved with: what it is called, and whether the document has one. */
export interface PartOffered {
  id: string;
  called: string;
  has: boolean;
}

/** The parts the core makes itself, which a type lists as such. */
const GENERATED: ReadonlySet<string> = new Set<GeneratedPart>([
  'half-title',
  'title-page',
  'keywords',
  'contents',
  'list-of-figures',
  'list-of-tables',
  'body',
  'notes',
  'bibliography',
]);

/**
 * The other parts a document can be saved as a type with: those it has, in the
 * order they stand, and after them those its type has and it has not. It has
 * one wherever it stands, under a chapter too, and though it is not printed for
 * the moment: the document holds the type afterwards, and an element set as a
 * part that is gone would be set as nothing. `order` is the same with `body`
 * where its text begins, the first element right under it that is a level or no
 * part at all. `is` is what the core told each element is.
 */
export function partsForType(
  project: Project,
  at: string,
  is: Readonly<Record<string, string>>,
): { parts: PartOffered[]; order: string[] } {
  const { levels, others, called, has } = levelsAt(project, at);
  const isLevel = (id: string) => levels.some((level) => level.id === id);
  const order: string[] = standsText(project, at) ? ['body'] : [];
  const tree = project.tree(at);
  for (const id of subtree(tree, at).slice(1)) {
    const node = project.node(id);
    if (!node) continue;
    // The core tells nothing of what is not printed.
    const what = is[id] ?? (node.as && has(node.as) ? node.as : undefined);
    if (what && !isLevel(what)) order.push(what);
    else if (!isWithoutText(node) && tree.parent.get(id) === at) order.push('body');
  }
  const stands = [...new Set(order)];
  const had = stands.filter((id) => id !== 'body');
  const parts = [
    ...had.map((id) => ({ id, called: called(id), has: true })),
    ...others
      .filter(({ id }) => !had.includes(id))
      .map(({ id, called }) => ({ id, called, has: false })),
  ];
  return { parts, order: [...stands, ...parts.filter((p) => !p.has).map((p) => p.id)] };
}

/** What a type lists of the parts it is saved with, in their order, and the notes where it had them. */
function contentsOf(order: PartsOfType, had: readonly ContentsItem[]): ContentsItem[] {
  const items = order.map((id): ContentsItem =>
    GENERATED.has(id) ? { part: id as GeneratedPart } : { kind: id },
  );
  const notes = had.some((item) => 'part' in item && item.part === 'notes');
  return notes ? [...items, { part: 'notes' }] : items;
}

/** A numbering that a type of one's own may be saved with, and whether it holds in the document. */
export interface NumberingOffered {
  of: Numbering;
  holds: boolean;
}

/** The numberings a document can be saved as a type with: those that its type has, as the document has them, and those of its topmost element. */
export function numberingsForType(project: Project, at: string): NumberingOffered[] {
  const node = project.node(at);
  const own = node?.numberings ?? [];
  const typed = documents.shownAt(project, at)?.numberings ?? [];
  return [...typed.filter(({ id }) => !own.some((of) => of.id === id)), ...own].map((of) => ({
    of,
    holds: !node?.numberingsOff.includes(of.id),
  }));
}

/** The numberings that a design has, by their ids. */
const inDesign = ({ numberings }: Design): [string, Record<string, unknown>][] =>
  Object.entries(record(numberings) ? numberings : {}).filter(
    (one): one is [string, Record<string, unknown>] => record(one[1]),
  );

/**
 * The numberings of a type as its design has them, each by its id: those that the design had and those of the element, all of
 * them or those named. `order` is how they stand, since what has them by their ids keeps no order.
 */
function numberingsOfType(
  { design, numberings }: Pick<OfDocument, 'design' | 'numberings'>,
  taken?: readonly string[],
): Record<string, unknown> {
  const own = numberings.map(({ id, ...of }): [string, object] => [id, of]);
  return Object.fromEntries(
    [...new Map<string, object>([...inDesign(design), ...own])]
      .filter(([id]) => !taken || taken.includes(id))
      .map(([id, of], nth) => [id, { ...of, order: nth + 1 }]),
  );
}

/** A name as a type is called by it: without spaces at its ends, and one between words. */
export const typeName = (name: string) => name.replace(/\s+/g, ' ').trim();

/**
 * A type of one's own made of what is saved of a document: under `id` where
 * it replaces one of the writer's own, else under the one the core gives it.
 * It is made from the type the document holds, or from what that was made
 * from where it is of the writer's own too.
 */
export function ownTypeOf(
  of: OfDocument,
  name: string,
  id = '',
  parts?: PartsOfType,
  description = '',
  numberings?: readonly string[],
): Template {
  const {
    source: _source,
    ownKinds: _kinds,
    fonts: _fonts,
    elements: _elements,
    choices: _choices,
    called: _called,
    kindKeys: _keys,
    ...type
  } = of.type;
  const { numberings: _numberings, ...rest } = of.design;
  const taken = numberingsOfType(of, numberings);
  const design = {
    ...rest,
    ...(parts ? { others: parts.filter((part) => part !== 'body') } : {}),
    ...(Object.keys(taken).length ? { numberings: taken } : {}),
  };
  const basedOn = of.type.group === 'own' ? of.type.basedOn : of.type.id;
  return {
    ...type,
    id,
    name: typeName(name),
    group: 'own',
    description: description.trim(),
    ...(basedOn ? { basedOn } : {}),
    style: of.style,
    ...(of.bibliography ? { called: { bibliography: of.bibliography } } : {}),
    // Its contents have all of its parts.
    ...(parts ? { contents: contentsOf(parts, of.type.contents), kinds: [] } : {}),
    // Its design says which are in hand (`kinds-said.ts`).
    passageKinds: [],
    design,
    ...(of.elements.length ? { elements: of.elements } : {}),
    ...(of.choices.length ? { choices: of.choices } : {}),
    ...(of.fonts.length ? { fonts: of.fonts } : {}),
    ...(of.kinds.length ? { ownKinds: of.kinds } : {}),
  };
}

/**
 * The writer's own kinds of paragraph and of words of a project, as a type carries them beside its design, for the project
 * that is given it to have among its own. The kinds that the document has of its design are none of them: that is
 * the type's, and says them, with what the document says of the writer's own.
 */
export const kindsOf = (project: Project): OwnKind[] => ownKindsOf(project);

const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);

/** Every box that a design says what carries, with the path that says it. */
function* carryingIn(design: Design): Generator<{ path: string; box: Record<string, unknown> }> {
  for (const [name, page] of Object.entries(record(design.pages) ? design.pages : {})) {
    if (!record(page)) continue;
    const at = `pages/${asStep(name)}`;
    for (const [side, of] of [
      [at, page],
      [`${at}/left`, page.left],
    ] as const)
      if (record(of) && record(of.boxes))
        for (const [box, said] of Object.entries(of.boxes))
          if (record(said) && record(said.carries))
            yield { path: `${side}/boxes/${asStep(box)}/carries`, box: said };
  }
}

/**
 * The elements that the boxes of a design show, for a type to bring: those in
 * the element of its type, and those `taken` besides, each by the name that the design has for it. A box
 * that shows an element which stands elsewhere, or an image in the text, is
 * for the writer of the next document to fill: it waits for one in the type,
 * and what it showed is said by this document alone (`kept`).
 */
function elementsForType(
  project: Project,
  at: string,
  type: Template,
  whole: Design,
  taken: ReadonlySet<string>,
) {
  const design = structuredClone(whole);
  const given = project.givenIn(at);
  const holds = project.ofTypeIn(at);
  const kept: DesignChanges = {};
  const elements = new Map<string, ElementOfType>();
  const ofType = (name: string) => type.elements?.find((one) => one.id === name);
  const isTaken = (id: string) =>
    taken.has(id) || (!!holds && id !== holds && project.pathTo(id).includes(holds));
  const elementNow = (id: string, name: string) =>
    elementOf(project, at, id, name, ofType(name), taken);
  for (const { path, box } of carryingIn(design)) {
    const { element, figure } = box.carries as { element?: unknown; figure?: unknown };
    if (typeof figure === 'string' && figure) {
      kept[path] = box.carries;
      box.carries = { figure: '' };
    }
    if (typeof element !== 'string' || !element || elements.has(element)) continue;
    const id = given.get(element) ?? element;
    if (isTaken(id)) elements.set(element, elementNow(id, element));
    else {
      kept[path] = box.carries;
      box.carries = { element: '' };
    }
  }
  // What an option of a choice names comes along too, though the document has another.
  const choices = savedChoices(structuredClone(type.choices ?? []));
  for (const name of namedInBoxes(type.choices))
    if (!elements.has(name)) {
      const id = given.get(name) ?? (isTaken(name) ? name : undefined);
      const one = id ? elementNow(id, name) : ofType(name);
      if (one) elements.set(name, one);
    }
  for (const option of choices.flatMap((choice) => choice.options)) {
    for (const { box } of carryingIn(option.design)) {
      const { element, figure } = box.carries as { element?: unknown; figure?: unknown };
      if (typeof figure === 'string') box.carries = { figure: '' };
      if (typeof element === 'string' && !elements.has(element)) box.carries = { element: '' };
    }
    ofNoElement(option);
  }
  return { design, elements: [...elements.values()], choices, kept };
}

/** An option without what it says of the pages of one element by its id, which no other document has. */
function ofNoElement(option: ChoiceOption) {
  const { uses } = option.design;
  if (record(uses))
    for (const name of Object.keys(uses)) if (name.startsWith('#')) delete uses[name];
  const without = option.without?.filter((path) => !path.startsWith('uses/#'));
  if (without?.length) option.without = without;
  else delete option.without;
}

/** What the bibliography of a document is called, where that is not what is usual; as its type says it, where it is what that comes to in its language. */
function bibliographyOf(project: Project, at: string, type: Template): string | undefined {
  const { language } = project.documentOf(at).settings;
  const said = type.called?.bibliography;
  // One under a chapter is the chapter's.
  const there = (project.tree(at).children.get(at) ?? []).find(
    (id) => !isWithoutText(project.node(id)) && partOf(project, id)?.id === 'bibliography',
  );
  const title = project.node(there)?.title.trim();
  if (!title || title === documentWord(language, said || BIBLIOGRAPHY)) return said;
  return title === documentWord(language, BIBLIOGRAPHY) ? undefined : title;
}
const BIBLIOGRAPHY = 'Bibliography';

/** An element that a type of one's own may be saved with: what a box for the whole document shows, and is not the type's yet. */
export interface ElementOffered {
  id: string;
  /** Whether it is there for boxes alone, being *Only in boxes* or under such: a chapter that a box shows is not. */
  isForBoxes: boolean;
}

/** The elements that the boxes for the whole document show, and those of the options of its choices, but for those that its type has already, in the order of the tree. */
export function elementsOffered(project: Project, at: string): ElementOffered[] {
  const named = new Set(namedInBoxes(choicesOf(project, at)));
  for (const { box } of carryingIn(designNow(project, at) as Design)) {
    const { element } = box.carries as { element?: unknown };
    if (typeof element === 'string') named.add(element);
  }
  const holds = project.ofTypeIn(at);
  return project.tree(at).sequence.flatMap((id) => {
    const way = project.pathTo(id);
    if (id === at || !named.has(id) || (!!holds && way.includes(holds))) return [];
    const over = way.slice(way.indexOf(at) + 1);
    return [{ id, isForBoxes: over.some((one) => !!project.node(one)?.onlyInBoxes) }];
  });
}

/** Those of them that a type is saved with where nothing else is said. */
const elementsUsual = (project: Project, at: string): string[] =>
  elementsOffered(project, at).flatMap(({ id, isForBoxes }) => (isForBoxes ? [id] : []));

/** What is saved of the document of an element as a type, as it is now: with those of its elements that are to be the type's from then on. */
export async function documentAsType(
  project: Project,
  at: string,
  taken: readonly string[] = elementsUsual(project, at),
): Promise<OfDocument> {
  const type = await templateUsed(project, at);
  const { style } = await documents.choiceRead(project, at);
  const { design, changes } = designOf(project, at);
  const made = await templatesDesignForType(design ?? null, changes ?? []);
  const kinds = kindsOf(project);
  const numberings = structuredClone(project.node(at)?.numberings ?? []);
  const named = new Set<string>();
  textsIn([made.design, optionDesigns(type.choices), numberings], named);
  const fonts = project.fonts.filter((font) => isNamed(font, named)).map((font) => font.hash);
  const of = elementsForType(project, at, type, made.design, new Set(taken));
  const bibliography = bibliographyOf(project, at, type);
  return {
    type,
    style,
    ...of,
    ...(bibliography ? { bibliography } : {}),
    kept: { ...made.kept, ...of.kept },
    kinds,
    numberings,
    fonts,
  };
}

/** The writer's own types on this computer, as the list has them. */
export const ownTypes = () => documents.templates.filter((t) => t.group === 'own');

/** The type of the writer's own that a name calls, whatever its case and spaces: nothing where none does. */
export function ownTypeNamed(name: string) {
  const called = typeName(name).toLocaleLowerCase();
  return ownTypes().find((t) => typeName(t.name).toLocaleLowerCase() === called);
}

/**
 * Saves the document of an element as a type of the writer's own by a name,
 * in the place of `replacing` where that is given, and has the element hold
 * it: one step of undo. Its pages are the same as before, and nothing it said
 * otherwise than its design is said twice: the design it held, with all that
 * was said otherwise laid in, is the type's now, and the element says nothing
 * otherwise but what is of its own pages alone (`kept`). So its numberings that the
 * type has are the type's, and no more its own, and so are the elements that it is saved with. What was said by the
 * elements over it stays with them, for the rest of their document. Gives the
 * id of the type.
 */
export async function saveOwnType(
  project: Project,
  at: string,
  name: string,
  replacing?: string,
  parts?: PartsOfType,
  description?: string,
  numberings?: readonly string[],
  elements: readonly string[] = elementsUsual(project, at),
): Promise<string> {
  const was = project.node(at)?.heldType;
  const of = await documentAsType(project, at, elements);
  const made = ownTypeOf(of, name, replacing, parts, description, numberings);
  const saved = await templatesSaveOwn(made);
  await documents.reload();
  const type = await documents.templateOf(saved.id);
  if (project.closed || !project.node(at)) return saved.id;
  project.checkpoint();
  project.transact(() => {
    project.setDocument(at, { template: saved.id });
    project.letDesignGo(at);
    project.sayDesign(at, of.kept);
    const isLeft = (id: string) => !!numberings && !numberings.includes(id);
    project.handNumberings(
      at,
      of.numberings.flatMap(({ id }) => (isLeft(id) ? [] : [id])),
    );
    // One that the type had before and has no more is not said to be off.
    for (const [id] of inDesign(of.design)) if (isLeft(id)) project.turnNumbering(at, id, true);
    // Its options go on showing what they show, also what stands elsewhere in the document.
    const choices = savedChoices(of.type.choices ?? []);
    const held = { ...type, ...(choices.length ? { choices } : {}) };
    const now = { type: held, design: made.design ?? of.design };
    project.holdType(at, now, true);
    putIntoType(project, at, now, elements, was);
  });
  project.checkpoint();
  return saved.id;
}

/** Gives a type of the writer's own another name; where another of theirs has that, nothing is done, and false is given. */
export async function renameOwnType(id: string, name: string): Promise<boolean> {
  const other = ownTypeNamed(name);
  if (other && other.id !== id) return false;
  const type = await documents.templateOf(id);
  await templatesSaveOwn({ ...type, name: typeName(name) });
  await documents.reload();
  return true;
}

/**
 * Takes a type of the writer's own away. A document that holds it keeps it
 * whole, as one keeps a type this computer has not: nothing of it changes.
 */
export async function deleteOwnType(id: string): Promise<void> {
  await templatesDeleteOwn(id);
  await documents.reload();
}
