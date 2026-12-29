/**
 * The kinds of paragraph and of words that a document has: those that its design says a name of (`kinds/<id>` in it), and
 * those of the writer's own, which the project keeps for all its documents, each with what the design of this document says
 * of it. The document of an element is that of the
 * nearest typeset one at or over it, as everywhere (`Project.pagesOf`), and its design what its type gave it, with what the
 * document says otherwise laid over that.
 *
 * It is asked while the elements themselves are being read, since a text is read by which of its paragraphs are draft notes
 * and which are breaks. So it goes by what the shared document holds, and not by the records that are made of that. What reads
 * texts in a thread of its own, as the search does, brings this file there (`changing/numberings-moved.ts`): nothing in it is
 * of the window.
 *
 * **The list of a document is one object for as long as nothing that it is made of is another**: whoever counts and draws goes
 * by that, and would do all of it anew at every keystroke for a list that was made at each asking.
 */

import type { OwnKind } from '$lib/api/documents';
import type { DesignChanges } from '$lib/api/pages';
import { DESIGN } from './changing/designs';
import { HELD_TYPE, heldTypeOf, type HeldType } from './changing/held-types';
import { ordinaryKind } from './families';
import type { YNode } from './origins';
import { isRecord, laidPieces, type Said } from './page-designs';
import type { Project } from './project.svelte';
import { PROJECT, type DocumentSettings } from './types';

/** What the kinds of a document were made of, and what was made. */
interface Had {
  /** How often the documents of the project had said something, when it was last seen that this holds (`documentsSaid`). */
  said: number;
  /** The writer's own, the type that the document held, and what it said of its kinds otherwise than the design of that. */
  own: readonly OwnKind[];
  held: HeldType | null;
  changes: DesignChanges;
  kinds: readonly OwnKind[];
  ordinary: string;
}

/** Those of the documents that were asked about, by the element that each is typeset from. */
const had = new WeakMap<Project, Map<string, Had>>();

/** What a text has that is in no project. */
const NONE: readonly OwnKind[] = [];

/** The type that an element says it is typeset by, as the shared document holds it. */
const typeSaid = (node: YNode | undefined) =>
  (node?.get('document') as DocumentSettings | undefined)?.template;

/** The element whose document another is in; the top for one that the project does not have. */
function typesetFrom(p: Project, element: string): string {
  const { parent } = p.tree();
  for (let at: string | null | undefined = element; at; at = parent.get(at))
    if (typeSaid(p.yNodes.get(at))) return at;
  return PROJECT;
}

const isOfKinds = (path: string) => /^(kinds(\/|$)|ordinary$)/.test(path);

const saysTheSame = (one: DesignChanges, other: DesignChanges) => {
  const paths = Object.keys(one);
  return (
    paths.length === Object.keys(other).length && paths.every((path) => one[path] === other[path])
  );
};

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** What a design says of a kind beside its name and what it is based on; nothing where it says none of that. */
function settingsSaid(said: unknown): Pick<OwnKind, 'printed' | 'asWritten' | 'group'> | null {
  if (!isRecord(said)) return null;
  const { printed, asWritten, group } = said;
  const out = {
    ...(typeof printed === 'boolean' ? { printed } : {}),
    ...(typeof asWritten === 'boolean' ? { asWritten } : {}),
    ...(text(group) ? { group: text(group) } : {}),
  };
  return Object.keys(out).length ? out : null;
}

/**
 * A kind as a design says it, by its id; nothing where the design says no name of it, which is what makes it be there. It is
 * a kind of words where it is said of the menu of words alone whether it stands there, and else one of paragraphs.
 */
function kindOfDesign(id: string, said: unknown): OwnKind[] {
  if (!isRecord(said) || !text(said.name)) return [];
  const isOfWords = typeof said.wordsMenu === 'boolean' && typeof said.menu !== 'boolean';
  return [
    {
      id,
      name: text(said.name),
      family: isOfWords ? 'words' : 'paragraph',
      basedOn: text(said.basedOn),
      ...settingsSaid(said),
    },
  ];
}

/** What there is of kinds in a document, made of what is said now. */
function made(own: readonly OwnKind[], held: HeldType | null, changes: DesignChanges) {
  const design: Said = held?.design ?? {};
  const said = laidPieces(design, [changes], ['kinds']).kinds;
  const ofDesign = Object.entries(said).flatMap(([id, one]) => kindOfDesign(id, one));
  const ids = new Set(ofDesign.map(({ id }) => id));
  // A kind of the writer's own has its name, and what it is based on, from the project, and all else as this document says it.
  let isSaid = false;
  const ofOwn = own
    .filter(({ id }) => !ids.has(id))
    .map((kind): OwnKind => {
      const more = settingsSaid(said[kind.id]);
      isSaid ||= !!more;
      return more ? { ...kind, ...more } : kind;
    });
  // What is said to be nothing is not as the type has it, but said by nobody.
  const ordinary = 'ordinary' in changes ? changes.ordinary : design.ordinary;
  return {
    kinds: ids.size || isSaid ? [...ofDesign, ...ofOwn] : own,
    ordinary: text(ordinary) || ordinaryKind(),
  };
}

/**
 * What there is of kinds in the document of an element. Reactive: what documents say is followed, with the shape of the tree,
 * and so are the writer's own kinds, but no text.
 */
function hadAt(p: Project, element: string): Had {
  const [said, own] = [p.documentsSaid, p.passageKinds];
  const at = typesetFrom(p, element);
  let all = had.get(p);
  if (!all) had.set(p, (all = new Map()));
  const was = all.get(at);
  if (was?.said === said && was.own === own) return was;
  const node = p.yNodes.get(at);
  const type = typeSaid(node);
  const holds = heldTypeOf(node?.get(HELD_TYPE));
  // What it holds is of another type than it says, until it is given that.
  const held = !type || holds?.type.id === type ? holds : null;
  const changes: DesignChanges = {};
  for (const [key, value] of node ?? [])
    if (key.startsWith(DESIGN) && isOfKinds(key.slice(DESIGN.length)))
      changes[key.slice(DESIGN.length)] = value;
  if (was?.own === own && was.held === held && saysTheSame(was.changes, changes)) {
    was.said = said;
    return was;
  }
  const now = { said, own, held, changes, ...made(own, held, changes) };
  all.set(at, now);
  return now;
}

/**
 * The kinds of the document that an element is of: those of its design, and after them those of the writer's own that the
 * design does not say itself. Where the design says none they are the writer's own, the very list that the project has. A
 * text in no project has none.
 */
export const kindsAt = (project: Project | null, element: string): readonly OwnKind[] =>
  project ? hadAt(project, element).kinds : NONE;

/** The ordinary kind of the document that an element is of: what a paragraph of it is where nothing else is said. */
export const ordinaryKindAt = (project: Project | null, element: string): string =>
  project ? hadAt(project, element).ordinary : ordinaryKind();
