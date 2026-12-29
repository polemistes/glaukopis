/**
 * All that is said of a kind of paragraph or of words in the design of a document, by which another design can have it as it
 * is there: what it is (`kinds/<id>` in the design), and how it looks, by its style and those that are named from that. So a
 * kind stays in a document that is given another type (`held-types.svelte.ts`), and goes along with the texts that are of it
 * into another project (`projects/portable.ts`): the document says it itself from then on. And so a text that is typeset by
 * itself has its own kinds on the pages of the document that it is a part of, where that has them not (`kindsWithin`): there
 * nothing is said of them by that document, which is asked for with them each time.
 *
 * A style is said as the type gave it, whole, and what the document said over that as it said it. So it is as it was
 * whatever else the design has that it comes into, and what the writer adjusted is told from what the kind came with. Its key
 * is none of it: the keys are those of the type.
 */

import type { OwnKind } from '$lib/api/documents';
import type { DesignChanges, KindsWithin } from '$lib/api/pages';
import { isStyleOf } from '$lib/project/model/changing/designs';
import { HELD_TYPE, heldTypeOf, type HeldType } from '$lib/project/model/changing/held-types';
import { kindsCarried } from '$lib/project/model/changing/passage-kinds';
import { kindsAt, kindsLacked } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import type { DocumentSettings } from '$lib/project/model/types';
import { asStep, fromStep } from './design-paths';
import { isRecord, valueAt, withChanges, type Said } from './laid';

/** All that is said of a kind, by the paths in a design. */
export interface KindWhole {
  /** What it is, `kinds/<id>/…`, and how it looks. */
  said: DesignChanges;
  /** What its look names of the design, each by its path there: a colour, a font, the style that it is based on. */
  names: Record<string, DesignChanges>;
}

/** The design that the type of a document gave it, and what the document says otherwise. */
interface OfDocument {
  design: Said;
  changes: DesignChanges;
}

/** What an element holds and says of a design now, also in the midst of a change; nothing held where that is of another type than it says. */
function ofDocument(project: Project, at: string): OfDocument {
  const node = project.yNodes.get(at);
  const held = heldTypeOf(node?.get(HELD_TYPE));
  const type = (node?.get('document') as DocumentSettings | undefined)?.template;
  const isRead = !type || held?.type.id === type;
  return { design: (isRead && held?.design) || {}, changes: project.designSaid(at) };
}

const pathOf = (id: string) => `kinds/${asStep(id)}`;
const styleAt = (name: string) => `styles/${asStep(name)}`;

/** Whether a design has a kind, which is where it says a name of it. */
function hasKind(design: Said, id: string): boolean {
  const name = valueAt(design, `${pathOf(id)}/name`);
  return typeof name === 'string' && !!name.trim();
}

/** What is said at a path and under it: what the type gave there, whole, and each thing that the document says over that. */
function saidFrom({ design, changes }: OfDocument, path: string): DesignChanges {
  const typed = valueAt(design, path);
  const said = Object.entries(changes).filter(
    ([key]) => key === path || key.startsWith(`${path}/`),
  );
  return { ...(typed === undefined ? {} : { [path]: typed }), ...Object.fromEntries(said) };
}

/** What a kind is, each thing that is said of it by itself. */
function settingsOf(of: OfDocument, id: string): DesignChanges {
  const path = pathOf(id);
  const said = valueAt(withChanges({}, saidFrom(of, path)), path);
  return Object.fromEntries(
    Object.entries(isRecord(said) ? said : {}).map(([name, value]) => [
      `${path}/${asStep(name)}`,
      value,
    ]),
  );
}

/** The style that all others are based on in the end: how a document itself looks, whatever it has of kinds. */
const OF_THE_DOCUMENT = 'text';

/** The styles that are of a kind, by their paths; none of one that has no look but that of the document. */
function stylesOf({ design, changes }: OfDocument, id: string): string[] {
  if (id === OF_THE_DOCUMENT) return [];
  const typed = Object.keys(isRecord(design.styles) ? design.styles : {});
  const said = Object.keys(changes).flatMap((path) => {
    const [under, name] = path.split('/');
    return under === 'styles' && name ? [fromStep(name)] : [];
  });
  return [...new Set([...typed, ...said])].filter((name) => isStyleOf(name, id)).map(styleAt);
}

/** What some of a look names of the design, by the paths there. A name can stand among others, as in a shading. */
function* namedIn(value: unknown, setting = ''): Generator<string> {
  if (typeof value === 'string') {
    if (setting === 'based') yield styleAt(value);
    for (const [, name] of value.matchAll(/@([\p{L}\p{M}\p{N}_.-]+)/gu))
      yield* [`colours/${name}`, `fonts/${name}`];
  } else if (isRecord(value))
    for (const [name, one] of Object.entries(value)) yield* namedIn(one, name.split('/').at(-1));
}

function wholeOf(of: OfDocument, id: string): KindWhole {
  const styles = stylesOf(of, id).map((path) => saidFrom(of, path));
  const said: DesignChanges = Object.assign(settingsOf(of, id), ...styles);
  const names: Record<string, DesignChanges> = {};
  const queue = [...namedIn(said)];
  // What is named may name something itself, as a style that is based on another.
  for (const path of queue) {
    if (path in names || path in said) continue;
    const one = saidFrom(of, path);
    if (!Object.keys(one).length) continue;
    names[path] = one;
    queue.push(...namedIn(one));
  }
  return { said, names };
}

/**
 * What a document says for it to have some kinds as they were elsewhere, by their ids: `design` is the one that it has, and
 * none where it holds no type yet. What that says of such a kind, and was not said there, is let go of. What a look names is
 * as the design has it: only what it has not comes along, and nothing where there is no design to tell by.
 */
function saidIn(
  design: Said | undefined,
  kinds: Iterable<readonly [id: string, whole: KindWhole]>,
): DesignChanges {
  const of = { design: design ?? {}, changes: {} };
  const out: Record<string, unknown> = {};
  for (const [id, { said, names }] of kinds) {
    for (const path of Object.keys(settingsOf(of, id))) out[path] = null;
    for (const path of stylesOf(of, id)) out[path] = {};
    for (const [path, one] of Object.entries(names))
      if (design && valueAt(design, path) === undefined) Object.assign(out, one);
    Object.assign(out, said);
  }
  return out;
}

/**
 * What a document says of its kinds once it is given another type, `held`: every kind that it had and that the type has not
 * stays as it was, one of the writer's own too. All of a kind that the type has is as the type has it.
 */
export function kindsKept(project: Project, at: string, held: HeldType | null): DesignChanges {
  const of = ofDocument(project, at);
  const design = held?.design as Said | undefined;
  const brought = new Set(held?.type.ownKinds?.map(({ id }) => id));
  const { kinds } = withChanges({ kinds: of.design.kinds ?? {} }, of.changes);
  const there = [
    ...Object.keys(isRecord(kinds) ? kinds : {}).filter((id) => hasKind({ kinds }, id)),
    ...project.passageKinds.map(({ id }) => id),
  ];
  const stay = there.filter((id) => !brought.has(id) && !hasKind(design ?? {}, id));
  return saidIn(
    design,
    stay.map((id) => [id, wholeOf(of, id)] as const),
  );
}

/**
 * Some kinds of a document whole, by their ids, for where they go with texts that are of them: those that its design has, and
 * those of the writer's own of which it says something; with the kinds that they are based on, and the kinds of
 * words that they begin with.
 */
export function kindsWith(
  project: Project,
  at: string,
  ids: Iterable<string>,
): Map<string, KindWhole> {
  return wholeFrom(ofDocument(project, at), ids, (id) => project.passageKind(id));
}

/** The same of a design by itself, as that of a type; `own` are the kinds that are named beside it. */
export const kindsOfDesignWith = (
  design: Said,
  ids: Iterable<string>,
  own: readonly OwnKind[] = [],
): Map<string, KindWhole> =>
  wholeFrom({ design, changes: {} }, ids, (one) => own.find(({ id }) => id === one));

function wholeFrom(
  of: OfDocument,
  ids: Iterable<string>,
  ownKind: (id: string) => Pick<OwnKind, 'basedOn'> | undefined,
): Map<string, KindWhole> {
  const facts = withChanges({ kinds: of.design.kinds ?? {} }, of.changes);
  const out = new Map<string, KindWhole>();
  const queue = [...ids];
  for (const id of queue) {
    const own = ownKind(id);
    if (out.has(id) || (!own && !hasKind(facts, id))) continue;
    out.set(id, wholeOf(of, id));
    const also = [
      own?.basedOn ?? valueAt(facts, `${pathOf(id)}/basedOn`),
      valueAt(facts, `${pathOf(id)}/begins/kind`),
    ];
    queue.push(...also.filter((one): one is string => typeof one === 'string' && !!one));
  }
  return out;
}

/** What a document says once kinds that went so have come to it, by their ids: a kind that it has already stays as it has it. */
export function kindsTaken(
  project: Project,
  at: string,
  kinds: readonly (readonly [id: string, whole: KindWhole])[],
): DesignChanges {
  const { design, changes } = ofDocument(project, at);
  const now = withChanges(design, changes);
  return saidIn(
    Object.keys(design).length ? now : undefined,
    kinds.filter(([id]) => !hasKind(now, id)),
  );
}

/** How the kinds of a project look within its elements, as they were worked out, and by what was said then. */
interface Worked {
  said: number;
  own: readonly OwnKind[];
  looks: Map<string, DesignChanges>;
}
const worked = new WeakMap<Project, Worked>();

/** The kinds that a document lacks of some others, the innermost first, by their ids: each whole, as the first of those that has it says it. */
function* lackedWhole(
  project: Project,
  at: string,
  documents: readonly string[],
): Generator<[string, KindWhole]> {
  const there = new Set(kindsAt(project, at).map(({ id }) => id));
  for (const document of documents) {
    const of = ofDocument(project, document);
    for (const { id } of kindsAt(project, document)) {
      if (there.has(id)) continue;
      there.add(id);
      yield [id, wholeOf(of, id)];
    }
  }
}

/** How those kinds look, as changes of the design of the document that lacks them, which has what `over` have already. What each kind is goes in the list of them. */
function looksWithin(
  project: Project,
  at: string,
  documents: readonly string[],
  over: readonly string[],
): DesignChanges {
  const { design, changes } = ofDocument(project, project.pagesOf(at));
  let now = Object.keys(design).length ? withChanges(design, changes) : undefined;
  if (now && over.length) now = withChanges(now, saidIn(now, lackedWhole(project, at, over)));
  const said = Object.entries(saidIn(now, lackedWhole(project, at, documents)));
  return Object.fromEntries(said.filter(([path]) => !path.startsWith('kinds/')));
}

/**
 * What an element that is typeset by itself, or stands in one, has on the pages of `at` of kinds that the document of these
 * has not: the kinds, and how they look, as its own design says it. Nothing where that document has them all. How those look
 * that an element over it has holds in it too, and is not said again, but where it stands on the pages without that
 * (`alone`), as what a box shows by itself.
 */
export function kindsWithin(
  project: Project,
  at: string,
  element: string,
  alone = false,
): KindsWithin | null {
  const kinds = kindsLacked(project, at, element);
  if (!kinds.length) return null;
  const [said, own] = [project.documentsSaid, project.passageKinds];
  let all = worked.get(project);
  if (all?.said !== said || all.own !== own)
    worked.set(project, (all = { said, own, looks: new Map() }));
  const key = `${at} ${element} ${alone}`;
  let looks = all.looks.get(key);
  if (!looks) {
    const way = project.pathTo(element);
    const documents = way
      .slice(way.indexOf(at) + 1)
      .filter((id) => !!project.node(id)?.document.template)
      .reverse();
    const its = alone ? documents.length : 1;
    looks = looksWithin(project, at, documents.slice(0, its), documents.slice(its));
    all.looks.set(key, looks);
  }
  return { kinds: kindsCarried(kinds), said: looks };
}
