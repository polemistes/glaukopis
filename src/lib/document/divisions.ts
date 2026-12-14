/**
 * What the document type divides a document into (*Divisions* in
 * `docs/plans/typesetting-anew/steps.md`): a novel its parts and chapters, an
 * article its sections. The type names them by one word whatever the language
 * of the document, `chapter`, and the document has its own word for each,
 * *Kapittel*. Most elements are one by where they stand; what the writer says
 * of an element, by the part that it is, always wins. Such a part is one of the
 * writer's own, by that word: the core knows it again (`order.rs`).
 */

import { term } from '$lib/i18n';
import { nextKindColour } from '$lib/project/kinds';
import { kindLabel } from '$lib/project/parts';
import type { Project } from '$lib/project/model/project.svelte';
import { heldAt, holderOf } from './documents.svelte';

export interface Division {
  /** What the type calls it. */
  name: string;
  /** What it is called in the language of the document. */
  word: string;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The divisions of the document at `at`, from the outermost in: those that its type names, or the writer instead. */
export function divisionsAt(project: Project, at: string): Division[] {
  // What the writer says of them holds over what the type has.
  const way = project.pathTo(at);
  const over = way.slice(way.indexOf(holderOf(project, at).holder)).reverse();
  const own = over.map((id) => project.designSaid(id).divisions).find((all) => all !== undefined);
  const said = own ?? heldAt(project, at)?.design?.divisions;
  if (!Array.isArray(said)) return [];
  const { language } = project.documentOf(at).settings;
  const names = said.map((one) => (typeof one === 'string' ? one : one?.name));
  return names
    .filter((name): name is string => typeof name === 'string' && !!name.trim())
    .map((name) => {
      const id = `document-${name.trim().toLowerCase()}`;
      return { name, word: term(language, id) ?? term('en', id) ?? name };
    });
}

/** The divisions that no part of the document's own is named by yet: those a menu of parts has to offer besides. */
export const divisionsOffered = (project: Project, at: string): Division[] =>
  divisionsAt(project, at).filter(
    ({ name, word }) => !project.kinds.some((k) => same(k.name, word) || same(k.name, name)),
  );

/** What an element is in a document, in a word: *Chapter*, *Abstract*. */
export interface Is {
  word: string;
  /** Whether it was said of it: else it is so by where it stands. */
  said: boolean;
}

/**
 * What an element is in the document of `at`: the part that the writer said it
 * is, else the division that it is by its place, as the core has told it
 * (`Numbers.divisions`); nothing of one that is neither. No guess is made.
 * `divisions` are those of the document, where it is asked of many elements.
 */
export function whatIs(
  project: Project,
  at: string,
  id: string,
  told: Record<string, string>,
  divisions?: readonly Division[],
): Is | null {
  const part = kindLabel(project, project.node(id)?.kind);
  if (part) return { word: part.name, said: true };
  const name = told[id];
  if (!name) return null;
  const all = divisions ?? divisionsAt(project, at);
  const word = all.find((division) => same(division.name, name))?.word;
  return { word: word ?? name, said: false };
}

/** Says of elements that they are a division, by a part of that name, which the document then has: one step of undo. */
export function makeDivision(project: Project, ids: string[], { word }: Division) {
  project.checkpoint();
  const colour = nextKindColour(project.kinds.map((k) => k.colour));
  const kind = project.createKind({ name: word, colour, template: '' });
  // The two are within a moment of each other, and so are one step.
  if (kind) project.setKind(ids, kind);
  project.checkpoint();
}
