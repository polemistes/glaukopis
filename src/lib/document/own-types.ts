/**
 * Types of the writer's own (step 22 of the typesetting anew): what a
 * document has of its type, its design, its parts and what it requires,
 * saved by a name as a type that is listed first wherever types are chosen.
 * The core keeps them whole, a file each, in `types/` of the data folder
 * (`Templates::save_own`), and never writes or takes away a type that comes
 * with Glaukopis.
 *
 * What is saved of the document of an element is what everything reads of
 * it (`holderOf`, `typeAt`): the type it holds, with its parts in their
 * order, the kinds it puts in hand and their keys, what it calls the
 * bibliography and the notes, what is made of it and its choices; what the
 * document requires and its reference style as it has them now; its design
 * whole, with all that the document says otherwise laid in by the core,
 * without what is said of one page alone or within one element, and without
 * the pages laid by hand; the writer's own kinds of paragraph and of words;
 * and the fonts it carries that the design or those kinds name, by their
 * hashes. The pictures of its design are named in the design.
 */

import type { OwnKind } from '$lib/api/documents';
import type { Design, DesignChanges } from '$lib/api/pages';
import {
  templatesDeleteOwn,
  templatesDesignForType,
  templatesSaveOwn,
  type Template,
} from '$lib/api/templates';
import { isNamed, textsIn } from '$lib/project/model/changing/fonts';
import type { Project } from '$lib/project/model/project.svelte';
import { designOf } from './designs';
import { documents, templateUsed } from './documents.svelte';

/** What of a document is saved as a type. */
export interface OfDocument {
  /** The type it holds, with what the document requires laid over it. */
  type: Template;
  /** Its reference style, as the document has it. */
  style: string;
  /** Its design whole, as a type holds it. */
  design: Design;
  /** What the document says of its own pages alone, which the type has not: it keeps that. */
  kept: DesignChanges;
  kinds: OwnKind[];
  /** The files of the fonts it carries that the design or the kinds name, by their hashes. */
  fonts: string[];
}

/** A name as a type is called by it: without spaces at its ends, and one between words. */
export const typeName = (name: string) => name.replace(/\s+/g, ' ').trim();

/**
 * A type of one's own made of what is saved of a document: under `id` where
 * it replaces one of the writer's own, else under the one the core gives it.
 * It is made from the type the document holds, or from what that was made
 * from where it is of the writer's own too.
 */
export function ownTypeOf(of: OfDocument, name: string, id = ''): Template {
  const { source: _source, ownKinds: _kinds, fonts: _fonts, choices, ...type } = of.type;
  const lines = of.design.lines as { pages?: unknown } | undefined;
  const basedOn = of.type.group === 'own' ? of.type.basedOn : of.type.id;
  return {
    ...type,
    id,
    name: typeName(name),
    group: 'own',
    description: '',
    ...(basedOn ? { basedOn } : {}),
    style: of.style,
    // As the design has them, which says them whole: for what reads it of the type.
    ...(lines?.pages === true ? { lineNumbers: true } : { lineNumbers: false }),
    design: of.design,
    ...(choices?.length ? { choices } : {}),
    ...(of.fonts.length ? { fonts: of.fonts } : {}),
    ...(of.kinds.length ? { ownKinds: of.kinds } : {}),
  };
}

/** The writer's own kinds of paragraph and of words of a project, as a type carries them. */
export const kindsOf = (project: Project): OwnKind[] =>
  project.passageKinds.map(({ id, name, family, basedOn, look }) => ({
    id,
    name,
    family,
    basedOn,
    look: structuredClone(look),
  }));

/** What is saved of the document of an element as a type, as it is now. */
export async function documentAsType(project: Project, at: string): Promise<OfDocument> {
  const type = await templateUsed(project, at);
  const { style } = await documents.choiceRead(project, at);
  const { design, changes } = designOf(project, at);
  const made = await templatesDesignForType(design ?? null, changes ?? []);
  const kinds = kindsOf(project);
  const named = new Set<string>();
  textsIn(made.design, named);
  for (const kind of kinds) textsIn(kind.look, named);
  const fonts = project.fonts.filter((font) => isNamed(font, named)).map((font) => font.hash);
  return { type, style, design: made.design, kept: made.kept, kinds, fonts };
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
 * otherwise but what is of its own pages alone (`kept`). What was said by the
 * elements over it stays with them, for the rest of their document. Gives the
 * id of the type.
 */
export async function saveOwnType(
  project: Project,
  at: string,
  name: string,
  replacing?: string,
): Promise<string> {
  const of = await documentAsType(project, at);
  const saved = await templatesSaveOwn(ownTypeOf(of, name, replacing));
  await documents.reload();
  const type = await documents.templateOf(saved.id);
  if (project.closed || !project.node(at)) return saved.id;
  project.checkpoint();
  project.transact(() => {
    project.setDocument(at, { template: saved.id });
    project.letDesignGo(at);
    project.sayDesign(at, of.kept);
    project.holdType(at, { type, design: of.design }, true);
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
