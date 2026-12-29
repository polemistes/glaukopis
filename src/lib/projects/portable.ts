/**
 * Elements in a form that another project can take: what they
 * are, not where they are. Each element with all under it, its name and its
 * text as the document model (`Block`), and what else is said of it; the
 * links among them; the labels, the kinds of paragraph and of words of the
 * project's own that they use, with those that the design of their document has
 * and what it says of either (`project/model/kinds-whole.ts`), and the parts of the writer's own of their
 * documents that they are set as (`document/levels.ts`); and what the project keeps of the works
 * they cite. It holds nothing of the project it came from, so it can be
 * made again after that project is closed.
 *
 * The comments on them cross where they are moved, and not where they are
 * copied. What does not cross is that a copy is a copy of an original.
 * What crosses of where each element came from: its sources, as records,
 * and what is known of it; and, where it is made in another project, a
 * source more, the project and the element it was copied from.
 * Words that point to an element left behind point to nothing, as when it
 * is deleted. Pictures are in the store, which all projects share; what the
 * project knows of each file its texts show (what it is called, when it was
 * taken, the words read in it, its source) goes with them, for a project
 * that does not know the file. So do the fonts the project carries, of
 * those that the designs of the elements and their kinds name, and the
 * profiles of presses it carries, of those that the elements are exported
 * for as documents.
 */

import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import type { When } from '$lib/project/model/solve';
import { newId } from '$lib/util/id';
import { putParts, writeBody, writeName } from '$lib/project/model/blocks';
import { atEnd, keyAt, makeNode, OF_THE_TYPESET } from '$lib/project/model/changing/elements';
import { timelinePointed, whenPointed } from '$lib/project/model/changing/copied';
import { lookOf, makeLink } from '$lib/project/model/changing/links';
import type { HeldFile } from '$lib/project/model/files';
import { FORM, raiseForm } from '$lib/project/model/form';
import { addNumberingsTo, isOfNumbering, turnNumberings } from '$lib/project/model/numberings-kept';
import { idsIn, numberingsIn } from '$lib/project/model/numberings-read';
import { heldPointed, type HeldType } from '$lib/project/model/changing/held-types';
import { called, chosenOf, isNamed, textsIn } from '$lib/project/model/changing/fonts';
import { groundImagesIn } from '$lib/project/model/changing/grounds';
import type { CarriedFont } from '$lib/api/pages';
import type { CarriedProfile } from '$lib/api/pages';
import {
  isOfPages,
  kindsRenamed,
  namedIn,
  type PagesSaid,
} from '$lib/project/model/changing/designs';
import type { ThreadCarried } from '$lib/project/model/changing/comments';
import { typesetAt } from '$lib/document/documents.svelte';
import { bringKindsOf } from '$lib/document/kinds-of-types';
import { kindsTaken, kindsWith, type KindWhole } from '$lib/project/model/kinds-whole';
import { ownPartsOf, takeOwnParts, type CarriedPart } from '$lib/document/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { nowIso } from '$lib/project/model/origins';
import { plain, sourceOf, type NewSource, type Source } from '$lib/project/model/sources';
import { TARGET } from '$lib/project/model/schema';
import { bodyFacts, inlineText, paragraph, readTitle } from '$lib/project/model/text';
import type { Block, Inline, InlineText } from '$lib/api/text';
import { topmost } from '$lib/project/model/tree';
import {
  PROJECT,
  type KindRecord,
  type LinkLook,
  type PassageKindRecord,
  type Position,
  type RefRecord,
  type TimelineSettings,
} from '$lib/project/model/types';

export interface PortableElement {
  /** Its id in the project it came from: links, and words that point, name it so. */
  id: string;
  name: Inline[];
  text: Block[];
  /**
   * The parts of its text as they stand in the document it came from, copies to be put in where it
   * arrives in place of `text`: of a document of an earlier version (`portable`, `asWritten`).
   */
  parts?: (Y.XmlElement | Y.XmlText)[];
  /**
   * What else is said of it, as the document holds it: its kind, its
   * time, whether it is folded, how far its writing has come, where it
   * stands, whether it is a heading or left out.
   */
  facts: Record<string, unknown>;
  /** Its sources, in order, as records: they are made again where it arrives. */
  sources?: Source[];
  /** What it says of its pages: otherwise than its design, and adjusted in it. */
  pages?: PagesSaid;
  /** The threads of comments on it and on what stands in it, for where it is moved. */
  comments?: ThreadCarried[];
  /** What is under it, in order. */
  children: PortableElement[];
}

/** What a project knows of a file its texts show, with its source as a record. */
export interface PortableFile extends Omit<HeldFile, 'source'> {
  source?: Source;
}

export interface Portable {
  /** The topmost of the elements, each with all under it. */
  elements: PortableElement[];
  /** The links between them, by the ids they had. */
  links: ({ from: string; to: string } & LinkLook)[];
  /** The kinds of element they are. */
  kinds: Omit<KindRecord, 'order'>[];
  /** The kinds of paragraph and of words of the project's own that their texts use, with those they are based on. */
  passageKinds: Omit<PassageKindRecord, 'order'>[];
  /**
   * What the documents that they were in say of the kinds that their texts are of, by the ids of the kinds: of those that
   * the design of the document has, and of the project's own. None of a document that comes along itself, with its design.
   */
  kindsSaid?: Record<string, KindWhole>;
  /** What the project kept of the works they cite. */
  references: RefRecord[];
  /** What the project knows of the files their texts show. */
  files?: PortableFile[];
  /** The fonts that the project carries and their own designs name. */
  fonts?: CarriedFont[];
  /** What the writer said of carrying those fonts, by their names as two are compared: carried, or left out. */
  fontsChosen?: Record<string, boolean>;
  /** The profiles of presses that the project carries and they, as documents, are exported for. */
  profiles?: CarriedProfile[];
  /** The parts of the writer's own of their documents that they are set as, which go with them. */
  parts?: CarriedPart[];
  /** The project they came from, by its id and its name, where it is known: a copy made in another remembers it. */
  came?: { project: string; name: string };
}

/**
 * Where elements are made: under an element, at the end, or before one
 * under it (`before`); `pos` where the first stands, relative to it, the
 * rest below.
 */
export interface Place {
  under: string;
  /** One of the elements under it, which they are made before, in their order; at the end where it is none, or is not under it. */
  before?: string;
  pos?: Position;
  /** The element they go under stays folded, where it was: as a drop onto it in the diagram leaves it. */
  keepFolded?: boolean;
}

/** What of an element does not cross, or is made anew where it arrives. */
const LEFT = new Set([
  'map',
  'side',
  'parent',
  'order',
  'title',
  'body',
  'origin',
  'sources',
  'numberings',
  'numberingsOff',
]);

/**
 * What the one element of a document made of an element gives the top of
 * that document, of what is said of it (`Making.fill`): what is known of it
 * and when it came, how far its writing has come, when it is, what it
 * says of itself as a document, beside the numberings that it has and those that are turned off for its text. Not
 * where it stood, its kind, or how it was shown under another.
 */
const TOP_TAKES = [
  'about',
  'made',
  'status',
  'when',
  'document',
  'print',
  'heldType',
  'newTextsIn',
  'timeline',
];

/** How elements are made of a portable form, where not as new elements under one. */
export interface Making {
  /**
   * The form holds one element, and it is not made: the element named as
   * the place becomes it, taking its name where it has one, its text, its
   * sources and what `TOP_TAKES` names, with all that stood under it made
   * under that element, after what is there. For a document made of an
   * element, whose top is the element.
   */
  fill?: boolean;
  /** Each element keeps the id it had, where the project has none of that id: two computers then make the same of the same. */
  keepIds?: boolean;
  /** What stands in the texts keeps the ids it had, by which it is pointed to: where it was cut, and is in the project no more. */
  keepThings?: boolean;
  /** They are moved, and no copy is made: the comments on them go along. */
  moved?: boolean;
  /** Is told what each element, and what stands in its text and is pointed to, is called here, by the id that it had. */
  ids?: Map<string, string>;
}

/** The files the texts show, each hash once. */
function filesShown(blocks: Block[], into: Set<string>) {
  for (const b of blocks) {
    if (b.kind === 'figure') {
      if (b.file) into.add(b.file);
    } else if (b.kind === 'parallel') {
      filesShown(b.left, into);
      filesShown(b.right, into);
    } else if (b.kind === 'row') filesShown(b.items, into);
    else if (b.kind === 'table')
      for (const row of b.rows) for (const cell of row) filesShown(cell.content, into);
  }
}

/** The words that are made a target which some marks say, by the id that they are pointed to by. */
const targetIn = (marks: InlineText['marks'] | undefined): string[] => {
  const said = marks?.[TARGET];
  return said && typeof said === 'object' && typeof said.id === 'string' && said.id
    ? [said.id]
    : [];
};

/** What stands in a line and is pointed to, by its id: a count, and words that are made a target. */
const pointedInLine = (line: Inline[]): string[] =>
  line.flatMap((i) => {
    if (i.kind === 'footnote') return pointedInLine(i.content);
    const id = i.kind === 'field' && i.id ? [i.id] : [];
    return [...id, ...('marks' in i ? targetIn(i.marks) : [])];
  });

/** What stands in a text and is pointed to, by its id: beside those the images, the equations and the tables. */
function pointedIn(blocks: Block[]): string[] {
  return blocks.flatMap((b) => {
    if (b.kind === 'paragraph') return pointedInLine(b.content);
    if (b.kind === 'figure' || b.kind === 'equation') return b.id ? [b.id] : [];
    if (b.kind === 'parallel') return [...pointedIn(b.left), ...pointedIn(b.right)];
    if (b.kind === 'row') return pointedIn(b.items);
    if (b.kind !== 'table') return [];
    const within = b.rows.flatMap((row) => row.flatMap((cell) => pointedIn(cell.content)));
    return b.id ? [b.id, ...within] : within;
  });
}

/**
 * The words that a text of an earlier version has in an image and in a table for their captions, which are
 * passed over as it is read: each caption a paragraph.
 */
function captionsWithin(parent: Y.XmlElement | Y.XmlFragment): Block[] {
  return (parent.toArray() as unknown[]).flatMap((part) => {
    if (!(part instanceof Y.XmlElement)) return [];
    if (part.nodeName === 'figure' || part.nodeName === 'table_caption')
      return [paragraph(readTitle(part))];
    return captionsWithin(part);
  });
}

/** Has the cross-references of a text that was put in as it stood point to what the elements are here. */
function pointAnew(parent: Y.XmlElement | Y.XmlFragment, point: (id: string) => string) {
  for (const part of parent.toArray() as unknown[]) {
    if (!(part instanceof Y.XmlElement)) continue;
    const target = part.nodeName === 'crossref' ? (part.getAttribute('target') as unknown) : null;
    if (typeof target === 'string' && point(target) !== target)
      part.setAttribute('target', point(target));
    pointAnew(part, point);
  }
}

/** Names alike, whatever their case and spaces. */
const alike = (a: string, b: string) =>
  a.replace(/\s+/g, ' ').trim().toLocaleLowerCase() ===
  b.replace(/\s+/g, ' ').trim().toLocaleLowerCase();

/**
 * The elements, each with all under it, in a form another project can take;
 * `from`, the id of the project, so that a copy made in another says where
 * it came from. With `asWritten` their texts go as they stand, and are not
 * read and written anew: for a document of an earlier version, whose texts
 * may hold what is no longer read (`holdsOldShape`) and would be lost.
 */
export function portable(
  p: Project,
  ids: string[],
  from?: string | null,
  asWritten = false,
): Portable {
  const tops = topmost(
    p.tree(),
    ids.filter((id) => id !== PROJECT && p.node(id)),
  );
  return carry(p, tops, from, asWritten);
}

/**
 * A whole project as one element, in a form another project can take: its
 * top as an element named as the project is, with its text, its sources and
 * what `TOP_TAKES` names of what is said of it, and all that stands in the
 * project under it. What a document moved or copied into another is made
 * of, and a document laid out on a surface.
 */
export function portableWhole(p: Project, from?: string | null): Portable {
  return carry(p, p.node(PROJECT) ? [PROJECT] : [], from);
}

/** The elements named, which are none under another of them, each with all under it; the top of the project among them is read as an element. */
function carry(p: Project, tops: string[], from?: string | null, asWritten = false): Portable {
  const empty: Portable = { elements: [], links: [], kinds: [], passageKinds: [], references: [] };
  const tree = p.tree();
  if (!tops.length) return empty;
  const carried = new Set<string>();

  const read = (id: string): PortableElement => {
    carried.add(id);
    const facts: Record<string, unknown> = {};
    for (const [key, value] of p.yNodes.get(id) ?? []) {
      if (LEFT.has(key) || value instanceof Y.AbstractType || value === undefined) continue;
      // With the places it is made at, which are other places where it arrives.
      if (isOfPages(key) || isOfNumbering(key)) continue;
      // Of the top of a project, only what an element under another can say too.
      if (id === PROJECT && !TOP_TAKES.includes(key)) continue;
      facts[key] = structuredClone(value);
    }
    // Its numberings as a list, in their order, and the ids of those that are turned off for it.
    const { numberings = [], numberingsOff = [] } = p.node(id) ?? {};
    if (numberings.length) facts.numberings = structuredClone(numberings);
    if (numberingsOff.length) facts.numberingsOff = [...numberingsOff];
    // What is known of it and when it came, where it stays here and not in the document.
    const here = p.keptOf(id);
    if (here?.about && facts.about === undefined) facts.about = structuredClone(here.about);
    if (here?.made && facts.made === undefined) facts.made = here.made;
    const sources = p.sourcesOf(id).map((s) => structuredClone(s));
    const pages = p.pagesCarried(id);
    const comments = p.threadsCarried(id);
    const body = asWritten ? p.fragment(id, 'body') : null;
    return {
      id,
      name: readTitle(p.fragment(id, 'title') ?? undefined),
      text: structuredClone(p.blocksOf(id)),
      ...(body
        ? { parts: body.toArray().map((part) => part.clone() as Y.XmlElement | Y.XmlText) }
        : {}),
      facts,
      ...(sources.length ? { sources } : {}),
      ...(pages ? { pages } : {}),
      ...(comments.length ? { comments } : {}),
      children: (tree.children.get(id) ?? []).map(read),
    };
  };
  const elements = tops.map(read);

  const kinds = new Map<string, Omit<KindRecord, 'order'>>();
  const passageKinds = new Map<string, Omit<PassageKindRecord, 'order'>>();
  const references = new Map<string, RefRecord>();
  const own = (id: string | undefined) => {
    // With what it is based on, where that is of the project's own too.
    while (id && !passageKinds.has(id)) {
      const k = p.passageKind(id);
      if (!k) return;
      passageKinds.set(id, {
        id,
        name: k.name,
        family: k.family,
        basedOn: k.basedOn,
      });
      id = k.basedOn;
    }
  };
  /** The kinds that texts are of whose document does not come along, by the element that this is typeset from. */
  const usedIn = new Map<string, Set<string>>();
  for (const id of carried) {
    const n = p.node(id);
    if (!n) continue;
    const at = typesetAt(p, id);
    const comes = carried.has(at) && !!p.node(at)?.document.template;
    const use = (kind: string | undefined) => {
      own(kind);
      if (kind && !comes) usedIn.set(at, (usedIn.get(at) ?? new Set()).add(kind));
    };
    const kind = p.kind(n.kind);
    if (kind && !kinds.has(kind.id)) {
      kinds.set(kind.id, {
        id: kind.id,
        name: kind.name,
        colour: kind.colour,
        template: kind.template,
        ...(kind.begins ? { begins: kind.begins } : {}),
      });
    }
    use(kind?.begins);
    const body = asWritten ? p.fragment(id, 'body') : null;
    const old = body ? bodyFacts(captionsWithin(body)) : null;
    for (const used of [...n.uses, ...(old?.uses ?? [])]) use(used);
    for (const { kinds } of n.numberings)
      for (const counted of Object.keys(kinds ?? {})) own(counted);
    for (const cited of [...n.cited, ...(old?.cited ?? [])]) {
      const record = p.refs.get(cited);
      if (record) references.set(cited, structuredClone(record));
    }
  }

  const kindsSaid: Record<string, KindWhole> = {};
  for (const [at, used] of usedIn)
    for (const [id, whole] of kindsWith(p, at, used)) {
      own(id);
      if (Object.keys(whole.said).length) kindsSaid[id] ??= whole;
    }

  const shown = new Set<string>();
  const look = (list: PortableElement[]) => {
    for (const e of list) {
      filesShown(e.text, shown);
      for (const said of [e.facts.heldType, e.pages])
        for (const { file } of groundImagesIn(said)) shown.add(file);
      look(e.children);
    }
  };
  look(elements);
  for (const { file } of groundImagesIn(kindsSaid)) shown.add(file);
  const files = [...shown].flatMap((hash): PortableFile[] => {
    const file = p.fileNow(hash);
    if (!file) return [];
    const { source, ...rest } = file;
    const record = source ? p.sources.get(source) : undefined;
    return [{ ...rest, ...(record ? { source: structuredClone(record) } : {}) }];
  });

  const fonts = p.fonts.length ? fontsNamed(p, elements, kindsSaid) : [];
  const fontsChosen = Object.fromEntries(
    fonts.flatMap((font) =>
      font.families.flatMap((family) => {
        const chosen = chosenOf(p, family);
        return chosen === undefined ? [] : [[called(family), chosen] as const];
      }),
    ),
  );
  const profiles = p.profiles.length ? profilesNamed(p, elements) : [];
  const parts = ownPartsOf(p, carried);
  return {
    elements,
    links: p.links
      .filter((l) => carried.has(l.from) && carried.has(l.to))
      .map((l) => ({ from: l.from, to: l.to, ...lookOf(l) })),
    // In the order they have where they came from, which they keep where they are added.
    kinds: p.kinds.flatMap((k) => kinds.get(k.id) ?? []),
    passageKinds: p.passageKinds.flatMap((k) => passageKinds.get(k.id) ?? []),
    ...(Object.keys(kindsSaid).length ? { kindsSaid } : {}),
    references: [...references.values()],
    ...(files.length ? { files } : {}),
    ...(fonts.length ? { fonts } : {}),
    ...(Object.keys(fontsChosen).length ? { fontsChosen } : {}),
    ...(profiles.length ? { profiles } : {}),
    ...(parts.length ? { parts } : {}),
    ...(from ? { came: { project: from, name: p.name } } : {}),
  };
}

/** The fonts a project carries that some elements name in what they say of their pages and the types they hold, or that is said of their kinds. */
function fontsNamed(
  p: Project,
  elements: PortableElement[],
  kindsSaid: Portable['kindsSaid'],
): CarriedFont[] {
  const named = new Set<string>();
  textsIn(kindsSaid, named);
  const look = (list: PortableElement[]) => {
    for (const { facts, pages, children } of list) {
      textsIn([facts.heldType, facts.numberings, pages], named);
      look(children);
    }
  };
  look(elements);
  return p.fonts.filter((font) => isNamed(font, named)).map((font) => structuredClone(font));
}

/** The profiles of presses a project carries that some elements, as documents, are exported for. */
function profilesNamed(p: Project, elements: PortableElement[]): CarriedProfile[] {
  const named = new Set<string>();
  const look = (list: PortableElement[]) => {
    for (const { facts, children } of list) {
      const press = (facts.print as { press?: unknown } | undefined)?.press;
      if (press && typeof press === 'object' && 'own' in press && typeof press.own === 'string')
        named.add(press.own);
      look(children);
    }
  };
  look(elements);
  return p.profiles.filter((one) => named.has(one.hash)).map((one) => structuredClone(one));
}

/**
 * The kinds of paragraph and of words that arrive: those of the same id
 * here are used, else those of the same name and family, else they are
 * added with the id they had. Says, of each id that arrives, the id it has here.
 */
function takePassageKinds(p: Project, carried: Portable): Map<string, string> {
  const ids = new Map<string, string>();
  const added: Omit<PassageKindRecord, 'order'>[] = [];
  for (const k of carried.passageKinds) {
    if (p.yPassageKinds.has(k.id)) ids.set(k.id, k.id);
    else {
      const named = p.passageKinds.find((o) => o.family === k.family && alike(o.name, k.name));
      if (named) ids.set(k.id, named.id);
      else {
        ids.set(k.id, k.id);
        added.push(k);
      }
    }
  }
  let last = p.passageKinds.length ? p.passageKinds[p.passageKinds.length - 1].order : null;
  for (const k of added) {
    const y = new Y.Map<unknown>();
    y.set('name', k.name);
    y.set('family', k.family);
    const base = ids.get(k.basedOn) ?? k.basedOn;
    if (base) y.set('basedOn', base);
    last = generateKeyBetween(last, null);
    y.set('order', last);
    p.yPassageKinds.set(k.id, y);
  }
  return ids;
}

/** So with the kinds of element: by id, else by name, else added. */
function takeKinds(p: Project, carried: Portable, passages: Map<string, string>) {
  const ids = new Map<string, string>();
  let last = p.kinds.length ? p.kinds[p.kinds.length - 1].order : null;
  for (const k of carried.kinds) {
    if (p.yKinds.has(k.id)) {
      ids.set(k.id, k.id);
      continue;
    }
    const named = p.kinds.find((o) => alike(o.name, k.name));
    if (named) {
      ids.set(k.id, named.id);
      continue;
    }
    ids.set(k.id, k.id);
    const y = new Y.Map<unknown>();
    y.set('name', k.name);
    y.set('colour', k.colour);
    if (k.template) y.set('template', k.template);
    if (k.begins) y.set('begins', passages.get(k.begins) ?? k.begins);
    last = generateKeyBetween(last, null);
    y.set('order', last);
    p.yKinds.set(k.id, y);
  }
  return ids;
}

/**
 * A text as it is to be written where it arrives: its kinds of paragraph
 * and of words named as they are there (`kind`), words that point to
 * an element that came with it pointing to what it is there (`point`), and
 * a field of a part of the writer's own of what that is there (`part`). An image, an
 * equation, a table, a count and words that are made a target are called what they are there (`thing`).
 */
function retold(
  blocks: Block[],
  kind: (id: string) => string,
  point: (id: string) => string,
  part: (id: string) => string,
  thing: (id: string) => string,
) {
  const marks = (had: InlineText['marks']): InlineText['marks'] => {
    const said = had.kind;
    const [target] = targetIn(had);
    return {
      ...had,
      ...(said && typeof said === 'object' && typeof said.name === 'string'
        ? { kind: { ...said, name: kind(said.name) } }
        : {}),
      ...(target ? { [TARGET]: { id: thing(target) } } : {}),
    };
  };
  const line = (inlines: Inline[]): Inline[] =>
    inlines.map((i): Inline => {
      if (i.kind === 'text') return { ...i, marks: marks(i.marks) };
      if (i.kind === 'field')
        return {
          ...i,
          ...(i.of ? { of: part(i.of) } : {}),
          ...(i.id ? { id: thing(i.id) } : {}),
          ...(i.marks ? { marks: marks(i.marks) } : {}),
        };
      if (i.kind === 'footnote') return { ...i, content: line(i.content) };
      const said = i.kind === 'crossref' ? { ...i, target: point(i.target) } : i;
      return 'marks' in said && said.marks ? { ...said, marks: marks(said.marks) } : said;
    });
  const list = (bs: Block[]): Block[] => bs.map(block);
  function block(b: Block): Block {
    switch (b.kind) {
      case 'paragraph':
        return { ...b, name: kind(b.name), content: line(b.content) };
      case 'parallel':
        return { ...b, left: list(b.left), right: list(b.right) };
      case 'table':
        return {
          ...b,
          id: b.id && thing(b.id),
          rows: b.rows.map((row) => row.map((cell) => ({ ...cell, content: list(cell.content) }))),
        };
      case 'figure':
      case 'equation':
        return { ...b, id: b.id && thing(b.id) };
      case 'row':
        return { ...b, items: list(b.items) };
      default:
        return b;
    }
  }
  return { blocks: list(blocks), line };
}

/**
 * Makes the elements of a portable form in a project, with new ids: under
 * an element, at the end of what is under it or before one of them, at a
 * place when one is given, one under another. The kinds they use are found here or added;
 * the links among them are made again. Returns the ids of the topmost; of
 * one element that the place became (`Making.fill`), the place.
 */
export function makePortable(
  p: Project,
  carried: Portable,
  place: Place,
  /** The id of the project they are made in: where it is another than they came from, each remembers where it was copied from. */
  here?: string | null,
  how: Making = {},
): string[] {
  const parent = p.node(place.under);
  if (!parent || !carried.elements.length) return [];
  /** The one element the place becomes, where that is how they are made. */
  const filled = how.fill ? carried.elements[0] : null;
  if (how.fill && carried.elements.length !== 1) return [];
  const tree = p.tree();

  const ids = new Map<string, string>();
  const things = new Map<string, string>();
  const name = (list: PortableElement[]) => {
    for (const e of list) {
      ids.set(e.id, how.keepIds && !p.yNodes.has(e.id) && !ids.has(e.id) ? e.id : newId());
      name(e.children);
    }
  };
  name(carried.elements);
  if (filled) ids.set(filled.id, parent.id);
  // What stands in the texts has ids of its own here (`changing/copied.ts`). In a new document that is made of one element
  // there are no others that it could be taken for.
  const rename = (list: PortableElement[]) => {
    for (const e of list) {
      for (const id of [...pointedInLine(e.name), ...pointedIn(e.text), ...namedIn(e.pages)])
        if (!things.has(id)) things.set(id, newId());
      rename(e.children);
    }
  };
  if (!how.keepIds && !how.keepThings && !how.fill) rename(carried.elements);
  for (const [had, id] of [...things, ...ids]) how.ids?.set(had, id);
  const thing = (id: string) => things.get(id) ?? id;
  const point = (id: string) => ids.get(id) ?? thing(id);
  const made: string[] = [];
  /** The kinds of its own that the project has before any arrives. */
  const had = new Set(p.passageKinds.map((k) => k.id));
  /** Where they were copied from, where it is another project than this. */
  const copied =
    carried.came && carried.came.project !== here ? { ...carried.came, at: nowIso() } : null;

  p.transact(() => {
    const passages = takePassageKinds(p, carried);
    const kinds = takeKinds(p, carried, passages);
    const kindOf = (id: string) => passages.get(id) ?? id;
    // The parts of the writer's own they are set as, by the ids they have in this document.
    const parts = takeOwnParts(p, parent.id, carried.parts ?? []);
    const partOf = (id: string) => parts.get(id) ?? id;

    // What the project it came from knew of the files the texts show, for those this one does not know.
    for (const { source, ...file } of carried.files ?? []) {
      if (p.yFiles.has(file.hash)) continue;
      let from: string | null = null;
      if (source) {
        const { id: _id, ...rest } = source;
        from = p.addSource(rest);
      }
      const { hash, ...kept } = file;
      p.yFiles.set(hash, plain({ ...kept, source: from }));
    }

    /** Gives an element that is there its sources, its name and its text, and makes what stood under it. */
    const say = (n: Y.Map<unknown>, id: string, e: PortableElement, named: boolean) => {
      const when = e.facts.when as When | undefined;
      if (when && typeof when === 'object' && when.start) n.set('when', whenPointed(when, point));
      const timeline = e.facts.timeline as TimelineSettings | undefined;
      if (timeline?.lanes)
        n.set(
          'timeline',
          timelinePointed(timeline, point, (of) => kinds.get(of) ?? of),
        );
      // Its sources as it had them, and, made in another project, that project and the element.
      const sources: NewSource[] = (e.sources ?? []).flatMap((s) => {
        const read = sourceOf(s.id, s);
        if (!read) return [];
        const { id: _id, ...rest } = read;
        return [rest];
      });
      if (copied)
        sources.push({
          sort: 'element',
          project: copied.project,
          projectName: copied.name,
          element: e.id,
          name: inlineText(e.name).trim(),
          copied: copied.at,
        });
      if (sources.length) p.addSourcesTo(id, sources);
      const { blocks, line } = retold(e.text, kindOf, point, partOf, thing);
      const title = n.get('title');
      const body = n.get('body');
      if (named && title instanceof Y.XmlFragment) writeName(title, line(e.name));
      if (body instanceof Y.XmlFragment && e.parts) {
        putParts(body, e.parts, blocks);
        pointAnew(body, point);
      } else if (body instanceof Y.XmlFragment) writeBody(body, blocks);
      if (e.pages) p.takePages(id, e.pages, point, kindOf);
      // Its numberings count the writer's own kinds by their ids, which may be others here.
      const numberings = numberingsIn(e.facts.numberings);
      const off = idsIn(e.facts.numberingsOff);
      if (numberings.length || off.length) raiseForm(p.doc, FORM);
      addNumberingsTo(
        n,
        numberings.map((of) => kindsRenamed(structuredClone(of), kindOf)),
      );
      turnNumberings(n, off, false);
      if (how.moved && e.comments) p.takeThreads(id, e.comments);
    };

    /** The type that an element held, as it holds it here; nothing where it held none. */
    const typeOf = (value: unknown): HeldType | null => {
      if (!value || typeof value !== 'object') return null;
      const held = heldPointed(structuredClone(value) as HeldType, point);
      return [...passages].every(([a, b]) => a === b) ? held : kindsRenamed(held, kindOf);
    };

    /** Whether an element has boxes of its own (`hasBoxes`). */
    const isTypeset = ({ facts }: PortableElement) =>
      !!facts.heldType || !!(facts.document as { template?: unknown } | undefined)?.template;

    /** Makes an element with what stands under it; `typeset`, where one over it that came with it has boxes of its own. */
    const write = (e: PortableElement, under: string | null, order: string, typeset = false) => {
      const id = ids.get(e.id)!;
      const n = makeNode(p, id, { parent: under, order });
      for (const [key, value] of Object.entries(e.facts)) {
        if (LEFT.has(key) || value === undefined || value === null) continue;
        // What was given by a type is the writer's own where what has the type did not come with it.
        if (!typeset && OF_THE_TYPESET.some((one) => one === key)) continue;
        n.set(key, structuredClone(value));
      }
      // The type it holds names elements by their ids, and says how the writer's own kinds look by theirs, which may
      // be others here.
      const held = typeOf(e.facts.heldType);
      if (held) n.set('heldType', held);
      if (typeof e.facts.newTextsIn === 'string') n.set('newTextsIn', point(e.facts.newTextsIn));
      const as = e.facts.as;
      if (typeof as === 'string' && parts.has(as)) n.set('as', parts.get(as));
      const kind = e.facts.kind;
      // A kind that was not there where it came from is not here either.
      if (typeof kind === 'string')
        if (kinds.has(kind)) n.set('kind', kinds.get(kind));
        else n.delete('kind');
      // Where what is under it lies on its surface, by their new ids.
      const surface = e.facts.surface;
      if (surface && typeof surface === 'object')
        n.set(
          'surface',
          Object.fromEntries(Object.entries(surface).map(([k, v]) => [point(k), v])),
        );
      say(n, id, e, true);
      const keys = e.children.length ? generateNKeysBetween(null, null, e.children.length) : [];
      e.children.forEach((child, i) => write(child, id, keys[i], typeset || isTypeset(e)));
      return n;
    };

    const siblings = (tree.children.get(parent.id) ?? []).slice();
    if (filled) {
      // The place becomes the element: it is not made, and what stood under it is made under the place.
      const n = p.yNodes.get(parent.id);
      if (n) {
        for (const key of TOP_TAKES) {
          const value = filled.facts[key];
          if (value !== undefined && value !== null) n.set(key, structuredClone(value));
        }
        const held = typeOf(filled.facts.heldType);
        if (held) n.set('heldType', held);
        if (typeof filled.facts.newTextsIn === 'string')
          n.set('newTextsIn', point(filled.facts.newTextsIn));
        // A name of its own is the place's from then; one without a name leaves the place its own.
        say(n, parent.id, filled, inlineText(filled.name).trim() !== '');
        let at = atEnd(p, siblings);
        for (const child of filled.children) {
          write(child, parent.id, keyAt(p, siblings, at), isTypeset(filled));
          siblings.splice(at++, 0, ids.get(child.id)!);
        }
        made.push(parent.id);
      }
    } else {
      const before = place.before ? siblings.indexOf(place.before) : -1;
      let index = before >= 0 ? before : atEnd(p, siblings);
      for (const e of carried.elements) {
        const n = write(e, parent.id, keyAt(p, siblings, index));
        const id = ids.get(e.id)!;
        siblings.splice(index++, 0, id);
        made.push(id);
        if (place.pos)
          n.set('pos', {
            x: Math.round(place.pos.x),
            y: Math.round(place.pos.y + (made.length - 1) * 60),
          });
        else n.delete('pos');
      }
      const under = p.yNodes.get(parent.id);
      if (!place.keepFolded && under?.get('collapsed') === true) under.delete('collapsed');
    }

    // What the documents that they were in say of their kinds is said by this one, of those that it had not.
    const kindsCome = Object.entries(carried.kindsSaid ?? {})
      .map(([id, whole]) => [kindOf(id), kindsRenamed(whole, kindOf)] as const)
      .filter(([id]) => !had.has(id));
    if (kindsCome.length) {
      const at = filled && isTypeset(filled) ? parent.id : typesetAt(p, parent.id);
      p.sayDesign(at, kindsTaken(p, at, kindsCome));
    }

    // Also those with the element they are put under itself, as a mind map has with the topic in its middle.
    const end = (id: string) => ids.get(id) ?? (id === parent.id ? id : undefined);
    for (const l of carried.links) {
      const [from, to] = [end(l.from), end(l.to)];
      if (from && to && from !== to) makeLink(p, from, to, l);
    }
  });
  // What did not come out of a document, as a note or a mind map, says its kinds by their ids alone.
  if (!carried.kindsSaid) bringKindsOf(p, ids.values());

  // Not part of undo, as where a work is cited: it is not the writer's writing.
  for (const record of carried.references) p.putReference(structuredClone(record));
  // Nor are the fonts and the profiles of presses they bring, which are among the files of the library.
  if (carried.fonts) p.keepFonts(carried.fonts);
  // What was said of them where they came from, where nothing is said of them here.
  for (const [family, chosen] of Object.entries(carried.fontsChosen ?? {}))
    if (typeof chosen === 'boolean' && chosenOf(p, family) === undefined)
      p.chooseFont(family, chosen);
  for (const profile of carried.profiles ?? []) p.keepProfile(profile);
  return made;
}
