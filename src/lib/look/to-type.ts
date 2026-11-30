/**
 * A document type made from a document (the plan of one form, stage 2;
 * record 0149): the writer sets a document up as they want it, in Look,
 * and says where that goes. A type is what it was made from and what the
 * document set otherwise, taken off the document as it goes into the type;
 * the plain document's changes go into the writer's changes of it.
 */

import { templatesSave, type ContentsItem, type Template } from '$lib/api/templates';
import { compositionPaths, composed, type CompositionChanges } from '$lib/document/composition';
import { partsStanding } from '$lib/document/stands';
import { asOwn } from '$lib/document/templates';
import { documents, PLAIN_TEMPLATE, templateFor } from '$lib/preview/documents.svelte';
import type { Project } from '$lib/project/model/project.svelte';
import type { DocumentSettings } from '$lib/project/model/types';
import { partSpec, type PartSpec } from '$lib/project/parts';
import { changesOver, countOf } from './changes';

/**
 * What a type's contents and kinds become, made from the parts a document
 * has (`partsStanding`): its parts in the order they stand, a part
 * Glaukopis makes as `{ part }`, another as `{ kind }`, and the text where
 * it begins (where the document has none, before the first part of the
 * back, or last). A cover is on no page: it is kept among the kinds, and so
 * is offered, but has no place in the order; a kind printed nowhere is
 * passed over. The notes, which the layout places, stand before the
 * bibliography, or last, where the type had them. Where the document has
 * no part at all, the type's contents are kept as they are. Pure.
 */
export function typeContents(
  standing: readonly string[],
  type: Pick<Template, 'contents' | 'kinds'>,
  specOf: (id: string) => PartSpec | undefined = partSpec,
): { contents: ContentsItem[]; kinds: string[] } {
  const kinds = [...type.kinds];
  const offer = (id: string) => {
    if (!kinds.includes(id)) kinds.push(id);
  };
  const parts: string[] = [];
  for (const id of standing) {
    if (id === 'body') continue;
    const spec = specOf(id);
    if (!spec || spec.place === 'none') continue;
    if (spec.place === 'cover') offer(id);
    else parts.push(id);
  }
  if (!parts.length) return { contents: type.contents.map((c) => ({ ...c })), kinds };

  const contents: ContentsItem[] = standing
    .filter((id) => id === 'body' || parts.includes(id))
    .map((id) =>
      id === 'body'
        ? { part: 'body' }
        : specOf(id)?.made
          ? ({ part: id } as ContentsItem)
          : { kind: id },
    );
  if (!contents.some((c) => 'part' in c && c.part === 'body')) {
    const back = contents.findIndex(
      (c) => ('kind' in c ? specOf(c.kind) : specOf(c.part))?.group === 'back',
    );
    contents.splice(back < 0 ? contents.length : back, 0, { part: 'body' });
  }
  if (type.contents.some((c) => 'part' in c && c.part === 'notes')) {
    const bibliography = contents.findIndex((c) => 'part' in c && c.part === 'bibliography');
    contents.splice(bibliography < 0 ? contents.length : bibliography, 0, { part: 'notes' });
  }
  return { contents, kinds };
}

/** The changes of a document that a type takes in, and Reset takes away. */
export interface DocumentChanges {
  /** The changes of the look, of the element and those over it. */
  look: number;
  /** The changes of what is required, of the element and those over it. */
  requirements: number;
}

/** What is a requirement among the paths of a document's composition changes. */
const isRequirement = (path: string) => path.startsWith('requirements.');

/** How many changes a document has over its type. */
export function changesOf(project: Project, at: string): DocumentChanges {
  return {
    look: countOf(project.lookOf(at).changes),
    requirements: compositionPaths(project.compositionOf(at).changes).filter(isRequirement).length,
  };
}

/** Whether an element says anything of the document that a type takes in. */
function setsAny(document: DocumentSettings): boolean {
  return countOf(document.look) > 0 || compositionPaths(document.composition).length > 0;
}

/**
 * The elements a type made of a document is set on: the highest on the way
 * to `at` that sets anything a type takes in, or that sets the type; or
 * `at`. `clear` is it and those under it down to `at`, whose changes go.
 */
export function makersOf(project: Project, at: string): { on: string; clear: string[] } {
  const way = project.pathTo(at);
  const setter = project.documentOf(at).from.get('template');
  const first = way.findIndex((id) => id === setter || setsAny(project.node(id)?.document ?? {}));
  const from = first < 0 ? way.length - 1 : first;
  return { on: way[from], clear: way.slice(from) };
}

/**
 * Takes every change of a document away, of the look and of what is
 * required, on the element and those over it: one step of undo.
 */
export function resetDocument(project: Project, at: string) {
  const way = project.pathTo(at);
  project.checkpoint();
  project.transact(() => {
    for (const id of way) {
      const document = project.node(id)?.document;
      if (!document) continue;
      const patch: Partial<DocumentSettings> = {};
      if (document.look !== undefined) patch.look = undefined;
      if (compositionPaths(document.composition).some(isRequirement)) {
        const kept = { ...document.composition };
        delete kept.requirements;
        patch.composition = compositionPaths(kept).length
          ? (kept as CompositionChanges)
          : undefined;
      }
      if (Object.keys(patch).length) project.setDocument(id, patch);
    }
  });
  project.checkpoint();
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Puts everything a document sets otherwise into a document type, and takes
 * it off the document: into the type it has, where that is the writer's
 * own and `name` is not given; else into a new type of the writer's own of
 * that name, made from the type in use, which the document is then given.
 * A document of the plain type with no name given puts what it sets of the
 * look into the writer's changes of the plain document.
 *
 * 1. The type: the type in use with the document's changes of what is
 *    required and the parts the document has (`typeContents`); its look,
 *    what it has otherwise than its base, is the document's changes laid
 *    over what the type had otherwise, or for a new type, made from the one
 *    in use, the document's changes alone.
 * 2. The project: the type is set where it was set or where the changes
 *    were, the highest of them, and what the elements from there down to
 *    the document set of the look and what is required is taken away, in
 *    one step of undo; the project keeps a copy of the type with those of
 *    the writer's own it is based on.
 *
 * Where `parts` is false the type keeps the parts and the kinds it has:
 * a type that is edited is written as the look is changed, and a look
 * changed is no change of what the type suggests.
 */
export async function saveToType(
  project: Project,
  at: string,
  name: string | null = null,
  parts = true,
): Promise<Template> {
  const inherited = project.documentOf(at);
  const { template: inUse } = await documents.choiceRead(inherited.settings, project);
  const changes = project.lookOf(at).changes;
  const { on, clear } = makersOf(project, at);

  if (inUse === PLAIN_TEMPLATE && name === null) {
    await documents.savePlain(changesOver(documents.plainChanges, changes));
    takeOff(project, clear, on, null, false);
    return documents.templateOf(PLAIN_TEMPLATE);
  }

  // 1. The type.
  const type = clone(await templateFor(project, inUse)) as Template;
  const fresh = name !== null || type.group !== 'own' || !documents.templateSummary(type.id);
  const typeName = fresh ? (name ?? type.name).replace(/\s+/g, ' ').trim() || type.name : type.name;
  const look = fresh ? changes : changesOver(type.look, changes);
  const { contents, kinds } = parts
    ? typeContents(partsStanding(project, at), type)
    : { contents: type.contents, kinds: type.kinds };
  const next: Template = {
    ...composed(type, project.compositionOf(at).changes),
    contents,
    kinds,
  };
  const taken = documents.templates.map((s) => s.id);
  const made = fresh ? asOwn(next, typeName, taken, true) : next;
  const saved = await templatesSave({ ...made, look: countOf(look) ? look : undefined });
  documents.forgetTemplate(saved.id);
  await documents.reload();

  // 2. The project.
  takeOff(project, clear, on, saved.id, true);
  await documents.keepType(project, saved.id);
  return saved;
}

/**
 * Takes off the elements from `on` down what a type took in, in one step of
 * undo: the changes of the look, and with `composition` what is required;
 * gives `on` the type, where one is given.
 */
function takeOff(
  project: Project,
  clear: string[],
  on: string,
  type: string | null,
  composition: boolean,
) {
  project.checkpoint();
  project.transact(() => {
    for (const id of clear) {
      const patch: Partial<DocumentSettings> = { look: undefined };
      if (composition) patch.composition = undefined;
      if (type !== null) {
        if (id === on) patch.template = type;
        else if (project.node(id)?.document.template !== undefined) patch.template = undefined;
      }
      project.setDocument(id, patch);
    }
  });
  project.checkpoint();
}

/**
 * Saves a change to a type of the writer's own as it is made, in Look
 * (its name, what it offers, the parts it suggests), and keeps the
 * project's copy of it. The saved type is given back.
 */
export async function changeOwnType(
  project: Project,
  type: Template,
  patch: Partial<Template>,
): Promise<Template> {
  const saved = await templatesSave({ ...clone(type), ...patch });
  documents.forgetTemplate(saved.id);
  await documents.reload();
  await documents.keepType(project, saved.id);
  return saved;
}
