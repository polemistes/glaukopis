/**
 * An element as a document: the elements under it in the order of the
 * text, with the level of each heading, as preview and export want it.
 *
 * - The name of the element at the top is the title; its text stands before
 *   the first section.
 * - What is not printed is left out, with everything under it (`standing.ts`).
 * - An element without a name gives its text only, and does not deepen
 *   what is under it.
 * - The children of every element stand in the order of the tree:
 *   nothing an element is set as moves it, and as many of a part as
 *   the writer has are printed; one printed nowhere is left out. Those set as
 *   a part of the catalogue (`project/model/parts.ts`) among the direct children of
 *   the element at the top are the parts of the document, each a branch of its
 *   own: its text at level 0, its children from level 1. Among them are those
 *   of what Glaukopis makes itself, a title page, a table of contents, a
 *   bibliography: each is printed where its element stands, and nothing of
 *   it where there is none. Deeper down such an element is a section
 *   in its place, which says what it is about (`made`): everything printed
 *   of the element directly over it, by where that stands in the same list,
 *   with that element's details; where that element is the top of the list,
 *   the document itself or a part, the whole list and the document's
 *   details.
 * - `order` says where the parts stand among the runs of the text.
 * - What every element is set as (`as`, an id of a level or an other part) is
 *   sent with it, and nothing of the writer's labels, which print nothing.
 * - What boxes on the pages show of the text stands in it where it was written, and the pages
 *   take it out of that. What they show that is not in it, as all that is *Only in
 *   boxes* or stands under such, stands beside it (`boxed`), each as a text of its own with its
 *   name. What a document type calls an element that it gave is said of those
 *   of this document alone (`given`), as another in it may have the same type.
 */

import type {
  ExportAbout,
  ExportDocument,
  ExportPart,
  ExportPlaced,
  ExportReference,
  ExportSection,
  LeanDocument,
  LeanSection,
  NumberingHanded,
  OutlineDocument,
} from '$lib/api/documents';
import { partOf, type PartSpec } from './parts';
import { kindsCarried } from './changing/passage-kinds';
import type { InBoxes } from './changing/in-boxes';
import { kindsAt } from './document-kinds';
import type { Project } from './project.svelte';
import { holding, keyOf, numberingsReaching } from './numberings-reach';
import { outlineAsked } from './outline';
import { isLeftOut, isOfText, isOut, isWithoutText, standsIn, type Standing } from './standing';
import { readTitle } from './text';
import type { Block, Inline } from '$lib/api/text';
import type { Contributor } from '$lib/api/people';

const DEEPEST = 12;

/** An element as it stands in the document. */
export interface Placed {
  id: string;
  /** The level of its heading; 0 for what stands before the first section. */
  level: number;
  /** How deep it stands under the top of its branch, whatever names there are. */
  depth: number;
  /** Whether it has a name, which is its heading. */
  printed: boolean;
  /** Whether it says its name is printed, which wins over what its level says. */
  said?: boolean;
  /** The top of a branch: of the document itself, or of a part of it. */
  root: boolean;
  /** The element the document is made of, whose name is the title. */
  top: boolean;
  /** The part of the catalogue it is set as, by its id; nothing where it is set as none of them. */
  kind?: string;
  /** The part of the document it is, or stands within: a direct child of the top, of a matter or cover kind. */
  part?: string;
  /** Of a kind Glaukopis makes, deeper down than the parts: printed where it stands, and about what is over it. */
  made?: boolean;
  /**
   * The element that a part Glaukopis makes here would be about, and whose
   * details it would print, where that is no top of a list: the element
   * directly over it.
   */
  about?: string;
}

interface Child {
  id: string;
  part: PartSpec | null;
}

/**
 * The children of an element as the document has them, in the order of the
 * tree: all but what is left out, and what is set as a part printed nowhere.
 */
function childrenPrinted(project: Project, children: readonly string[], boxes: InBoxes): Child[] {
  const out: Child[] = [];
  for (const id of children) {
    const node = project.node(id);
    if (!node || isWithoutText(node) || boxes.get(id)?.gone) continue;
    const part = partOf(project, id);
    if (part?.place === 'none') continue;
    out.push({ id, part });
  }
  return out;
}

/**
 * The elements of the text of a document in its order, each with its place there. What
 * is not printed is passed over with everything under it.
 */
export function walkDocument(project: Project, id: string, visit: (placed: Placed) => void) {
  walk(project, id, visit, false);
}

/**
 * The same of an element that a box shows and that is not in the text of the document, with what is under it and is
 * printed with it. It is at level 0 and depth 1, and its children are from level 1.
 */
export function walkBoxed(project: Project, id: string, visit: (placed: Placed) => void) {
  walk(project, id, visit, true);
}

/**
 * All that is printed of a document: its text, and then what boxes on its pages show that is not in that (`boxed`), in
 * the order of the tree. What stands in the text, or in another of those, is there already; `isThere` says whether one
 * that was visited is on the pages by that, which a cover is not.
 */
export function walkPrinted(
  project: Project,
  id: string,
  visit: (placed: Placed, boxed: boolean) => void,
  isThere: (placed: Placed) => boolean = () => true,
) {
  const there = new Set<string>();
  const see = (boxed: boolean) => (placed: Placed) => {
    if (isThere(placed)) there.add(placed.id);
    visit(placed, boxed);
  };
  walkDocument(project, id, see(false));
  const boxes = project.inBoxes(id);
  for (const of of project.elementsOnPages(id))
    if (!there.has(of) && !isOut(project, id, of) && !boxes.get(of)?.gone)
      walkBoxed(project, of, see(true));
}

function walk(project: Project, id: string, visit: (placed: Placed) => void, boxed: boolean) {
  const tree = project.tree();
  const boxes = project.inBoxes(project.pagesOf(id));
  /** A branch: the document itself, or a part of it, `kind` of the catalogue. */
  const walkBranch = (top: string, kind?: string) => {
    const isPart = kind !== undefined;
    const part = isPart ? top : undefined;
    const walk = (
      nodeId: string,
      at: number,
      isRoot: boolean,
      kind: string | undefined,
      depth: number,
      /** The element over it, for a part Glaukopis makes. */
      about: string | undefined,
      made: boolean,
    ) => {
      const node = project.node(nodeId);
      /** The element that a box shows, which is the top of what is walked. */
      const inBox = boxed && isRoot;
      // What is typeset can be *Only in boxes* of what it stands in itself: that is nothing to its own pages.
      const isTop = isRoot && !isPart;
      if (!node || (isTop ? isLeftOut(node) : isWithoutText(node))) return;
      // The name of the document itself is the title, and stands over nothing.
      const printed = (!isRoot || isPart) && node.titleHtml.length > 0;
      visit({
        ...(node.printed !== null ? { said: node.printed } : {}),
        id: nodeId,
        level: Math.min(at, DEEPEST),
        depth,
        printed,
        root: isRoot,
        top: isRoot && !isPart,
        ...(kind ? { kind } : {}),
        ...(part ? { part } : {}),
        ...(made ? { made } : {}),
        ...(about ? { about } : {}),
      });

      const next = isRoot ? 1 : printed ? at + 1 : at;

      // What a part Glaukopis makes among the children would be about: the
      // whole list, under the top of the document or of a part; else this element.
      const over = !isRoot || inBox ? nodeId : undefined;
      for (const child of childrenPrinted(project, tree.children.get(nodeId) ?? [], boxes)) {
        // A part of the document: a direct child of the top, of a kind of the catalogue.
        if (isRoot && !isPart && child.part && !boxed) {
          walkBranch(child.id, child.part.id);
          continue;
        }
        // Deeper down, what a cover output alone prints is not printed. What
        // Glaukopis makes is printed where it stands, about what is over it.
        if (child.part?.place === 'cover') continue;
        walk(child.id, next, false, child.part?.id, depth + 1, over, !!child.part?.made);
      }
    };
    walk(top, 0, true, kind, boxed ? 1 : 0, undefined, false);
  };
  if (project.node(id)) walkBranch(id);
}

/** A list of sections as it is made: how deep each stands, and where each element's section stands. */
interface Listed {
  sections: ExportSection[];
  depths: number[];
  where: Map<string, number>;
}

/** A part Glaukopis makes, deeper down, waiting for the end of what it is about. */
interface Waiting {
  list: Listed;
  section: ExportSection;
  /** Where the section of the element over it stands; nothing where that is the top of the list. */
  at?: number;
  about?: string;
}

/** The title of an element as a document has it: the title of its Document properties, else its name. */
function titleOf(project: Project, id: string, settings: { title?: string }): Inline[] {
  return settings.title?.trim()
    ? [{ kind: 'text', text: settings.title.trim(), marks: {} }]
    : project.node(id)
      ? readTitle(project.fragment(id, 'title') ?? undefined)
      : [];
}

/**
 * The details of an element that a title page, a half title or the keywords
 * under it print. Its contributors are only those its own Document properties
 * say: none of the document over it.
 */
function aboutOf(project: Project, id: string): ExportAbout {
  const { settings } = project.documentOf(id);
  return {
    title: titleOf(project, id, settings),
    ...(settings.subtitle ? { subtitle: settings.subtitle } : {}),
    contributors: ownContributors(project, id),
    ...(settings.date ? { date: settings.date } : {}),
    keywords: settings.keywords ?? [],
  };
}

/** The contributors with a name that an element's own Document properties say, in their order. */
function ownContributors(project: Project, id: string): Contributor[] {
  return (project.node(id)?.document?.contributors ?? []).filter((c) => c.name?.trim());
}

/**
 * What an element's own Document properties say: the names of its authors,
 * which its part or division may print of its name, where the first of them is,
 * and its subtitle. Nothing of what it says nothing of, though it shows what the
 * document over it says.
 */
function ownDetails(
  project: Project,
  id: string,
): Pick<ExportSection, 'authors' | 'affiliation' | 'subtitle'> {
  const authors = ownContributors(project, id).filter((c) => c.role === 'author');
  const affiliation = authors[0]?.affiliation?.trim();
  const subtitle = project.node(id)?.document?.subtitle?.trim();
  return {
    ...(authors.length ? { authors: authors.map((c) => c.name.trim()) } : {}),
    ...(affiliation ? { affiliation } : {}),
    ...(subtitle ? { subtitle } : {}),
  };
}

/** What an element is set as, by an id of a level or an other part; nothing where it is as it stands. */
function asOf(project: Project, id: string): string | undefined {
  return project.node(id)?.as ?? undefined;
}

export function buildDocument(project: Project, id: string): ExportDocument {
  return built(project, id, {
    blocks: (element) => project.blocksOf(element),
    name: (element) => readTitle(project.fragment(element, 'title') ?? undefined),
  });
}

/** How the text and the name of an element are read where a document is made of it. */
interface Reading {
  blocks: (element: string) => Block[];
  name: (element: string) => Inline[];
}

/** The id by which something numbered is asked about: the element it stands in, and the how manieth in that it is. */
export const numberedId = (element: string, nth: number) => `${element}#${nth}`;

/** The id by which what a field says of its element or its document is asked about, by what it asks for (`askOf`). */
export const askedId = (element: string, ask: string) => `${element}?${ask}`;

/**
 * An element as a document whose numbers are asked for: whether each element
 * has a name, and not which, and of the texts as much as the numbers in them
 * go by (`outline.ts`), so that no text is read, and nothing in it is other
 * for a word written elsewhere than right before a count. The names, and what
 * is told of the document, are there only where some field says them, or an
 * element prints them: a contents, and a half title or a title block.
 */
export function outlineDocument(project: Project, id: string): OutlineDocument {
  const named: Inline[] = [{ kind: 'text', text: '-', marks: {} }];
  let says = new Set<string>();
  for (const { asks } of project.nodes.values())
    if (asks.length) says = new Set([...says, ...asks.map((ask) => ask.split(':')[0])]);
  const set = new Set([...project.nodes.values()].map((node) => node.as));
  const names = says.delete('name') || set.has('contents');
  says.delete('number');
  const whole = built(project, id, {
    blocks: (element) => {
      const { outline, asks } = project.node(element) ?? { outline: [], asks: [] };
      return outlineAsked(
        outline,
        asks,
        (nth) => numberedId(element, nth),
        (ask) => askedId(element, ask),
      );
    },
    name: (element) =>
      !project.node(element)?.titleHtml.length
        ? []
        : names
          ? readTitle(project.fragment(element, 'title') ?? undefined)
          : named,
  });
  const { language, parts, sections, boxed, order, kinds } = whole;
  const { title, subtitle, contributors, anonymous, date, identifiers } = whole;
  return {
    ...(language ? { language } : {}),
    parts,
    sections,
    ...(boxed ? { boxed } : {}),
    order,
    ...(kinds?.length ? { kinds } : {}),
    ...(says.size || set.has('half-title') || set.has('title-page')
      ? { title, subtitle, contributors, anonymous, date, identifiers }
      : {}),
  };
}

function built(project: Project, id: string, read: Reading): ExportDocument {
  const body: Listed = { sections: [], depths: [], where: new Map() };
  const sections = body.sections;
  const parts: ExportPart[] = [];
  const order: ExportPlaced[] = [];
  /** Where the run of the text that is being walked begins, among the sections. */
  let run = 0;
  const endRun = () => {
    if (sections.length > run) order.push({ sections: [run, sections.length] });
    run = sections.length;
  };
  const cited = new Set<string>();
  let list = body;
  const boxed: Listed = { sections: [], depths: [], where: new Map() };
  const waiting: Waiting[] = [];
  const partLists: Listed[] = [];
  const push = (section: ExportSection, depth: number) => {
    if (section.element) list.where.set(section.element, list.sections.length);
    list.sections.push(section);
    list.depths.push(depth);
  };

  /** What the type of this document calls the elements that it gave it, by their ids. */
  const given = new Map<string, string>();
  for (const [name, of] of project.givenIn(id)) given.set(of, name);

  const numberings = new Map<string, NumberingHanded>();
  /** The top of the text that only a box shows, where what is walked is of one. */
  let inBoxOf: string | null = null;
  /** Which numberings hold in the text of an element: its own and those over it, and not of the document type. */
  const numbered = (id: string): Pick<ExportSection, 'numbered' | 'numbersOff'> => {
    const reached = numberingsReaching(project, id, [], inBoxOf);
    const keys = holding(reached).map((one) => {
      const key = keyOf(one);
      if (!numberings.has(key)) numberings.set(key, { ...one.of, key });
      return key;
    });
    const off = new Set(
      project.pathTo(id).flatMap((one) => {
        const node = project.node(one);
        // One of the same id takes the place of that of the type.
        return node ? [...node.numberingsOff, ...node.numberings.map((of) => of.id)] : [];
      }),
    );
    return {
      ...(keys.length ? { numbered: keys } : {}),
      ...(off.size ? { numbersOff: [...off] } : {}),
    };
  };

  const add = (placed: Placed, inBox: boolean) => {
    if (inBox && placed.root) inBoxOf = placed.id;
    // The text ends before the first that only a box shows.
    if (inBox && list !== boxed) {
      endRun();
      list = boxed;
    }
    for (const ref of project.node(placed.id)?.cited ?? []) cited.add(ref);
    const blocks = read.blocks(placed.id);
    const calls = given.get(placed.id);
    if (list !== boxed) list = body;
    if (placed.part) {
      if (placed.part === placed.id) {
        // A part begins: the text before it is a run, and the part stands after it.
        endRun();
        order.push({ part: parts.length });
        const part: ExportPart = {
          as: asOf(project, placed.id) ?? '',
          element: placed.id,
          title: read.name(placed.id),
          sections: [],
          ...(placed.said !== undefined ? { printed: placed.said } : {}),
          // Its name may be numbered, and stands in no section.
          ...numbered(placed.id),
        };
        parts.push(part);
        partLists.push({ sections: part.sections, depths: [], where: new Map() });
      }
      list = partLists[partLists.length - 1];
    }
    if (placed.root && !(placed.top && list === boxed)) {
      // The text of the top of a branch, before its first section. Its name
      // is the title of the document or of the part.
      // A part has its authors there; those of the document are on its title page.
      const own = placed.part === placed.id ? ownDetails(project, placed.id) : {};
      if (blocks.length || Object.keys(own).length)
        push(
          {
            level: placed.level,
            heading: null,
            blocks,
            element: placed.id,
            ...(calls ? { given: calls } : {}),
            ...own,
            ...numbered(placed.id),
          },
          placed.depth,
        );
      return;
    }
    // The name of what a box shows is a title, which the box prints or not.
    const heading = placed.printed || placed.top ? read.name(placed.id) : [];
    const section: ExportSection = {
      level: placed.level,
      heading: heading.length ? heading : null,
      blocks,
      element: placed.id,
      ...(asOf(project, placed.id) ? { as: asOf(project, placed.id) } : {}),
      ...(calls ? { given: calls } : {}),
      ...(placed.said !== undefined ? { printed: placed.said } : {}),
      depth: placed.depth,
      ...ownDetails(project, placed.id),
      ...numbered(placed.id),
    };
    push(section, placed.depth);
    if (placed.made)
      waiting.push({
        list,
        section,
        at: placed.about === undefined ? undefined : list.where.get(placed.about),
        about: placed.about,
      });
  };
  // A cover is on no page, but where a box shows it.
  const isOnPages = ({ part }: Placed) => !part || partOf(project, part)?.place !== 'cover';
  walkPrinted(project, id, add, isOnPages);
  endRun();

  // What each part Glaukopis makes deeper down is about: from the first
  // section of the element over it up to the first section after it that
  // stands no deeper than that element; the whole list where that element
  // is the top of the list.
  for (const { list, section, at: from, about } of waiting) {
    if (from === undefined) {
      section.made = { of: [0, list.sections.length] };
      continue;
    }
    const depth = list.depths[from];
    let to = from + 1;
    while (to < list.sections.length && list.depths[to] > depth) to++;
    section.made = { of: [from, to], ...(about ? { about: aboutOf(project, about) } : {}) };
  }

  const { settings } = project.documentOf(id);
  const title = titleOf(project, id, settings);

  const references: ExportReference[] = [];
  for (const ref of cited) {
    const r = project.refs.get(ref);
    if (r)
      references.push({ id: r.id, key: r.key, type: r.type, fields: r.fields, names: r.names });
  }

  // The kinds of paragraph and of words that the document has, with what each
  // is based on, so that every target can set them as the design says.
  const kinds = kindsCarried(kindsAt(project, id));

  return {
    title,
    subtitle: settings.subtitle,
    contributors: (settings.contributors ?? []).filter((c) => c.name?.trim()),
    ...(settings.anonymous ? { anonymous: true } : {}),
    date: settings.date,
    keywords: settings.keywords ?? [],
    language: settings.language,
    identifiers: settings.identifiers ?? {},
    parts,
    sections,
    ...(boxed.sections.length ? { boxed: boxed.sections } : {}),
    order,
    references,
    kinds,
    ...(numberings.size ? { numberings: [...numberings.values()] } : {}),
  };
}

/**
 * A document as it is sent to be set into pages: the text of a part is sent only
 * if it was not sent before, which `sent` says, by the stamps of the texts.
 * Of a long document in which a word was changed, the part with the word
 * is what is sent.
 */
export function leanDocument(
  project: Project,
  id: string,
  sent: ReadonlySet<string> = new Set(),
): LeanDocument {
  const whole = buildDocument(project, id);
  let n = 0;
  const lean = (section: ExportSection): LeanSection => {
    // A part that is of no element, or of one that is read as it is asked for, is sent as it is.
    const stamp = (section.element && project.stampOf(section.element)) || `?.${n++}`;
    const known = !stamp.startsWith('?') && sent.has(stamp);
    return {
      level: section.level,
      heading: section.heading,
      element: section.element,
      ...(section.as ? { as: section.as } : {}),
      ...(section.given ? { given: section.given } : {}),
      ...(section.printed !== undefined && section.printed !== null
        ? { printed: section.printed }
        : {}),
      ...(section.depth ? { depth: section.depth } : {}),
      ...(section.made ? { made: section.made } : {}),
      ...(section.authors ? { authors: section.authors } : {}),
      ...(section.affiliation ? { affiliation: section.affiliation } : {}),
      ...(section.subtitle ? { subtitle: section.subtitle } : {}),
      ...(section.numbered ? { numbered: section.numbered } : {}),
      ...(section.numbersOff ? { numbersOff: section.numbersOff } : {}),
      stamp,
      blocks: known ? null : section.blocks,
    };
  };
  const { boxed, ...rest } = whole;
  return {
    ...rest,
    sections: whole.sections.map(lean),
    ...(boxed ? { boxed: boxed.map(lean) } : {}),
  };
}

/**
 * What a document is made of, in few words: whatever changes in the
 * document changes this, the kinds that it has among it, and what
 * changes nothing in the document (where an element stands in the diagram,
 * whether a branch is folded) changes it not, unless the element itself is
 * changed.
 */
export function documentMark(document: LeanDocument): string {
  const { sections, boxed = [], ...head } = document;
  const parts = [...sections, ...boxed].map(
    (s) =>
      `${s.stamp}/${s.level}/${s.depth ?? ''}/${s.printed ?? ''}/${s.as ?? ''}/${s.given ?? ''}/${s.made ? JSON.stringify(s.made) : ''}/${s.heading ? JSON.stringify(s.heading) : ''}/${s.authors || s.subtitle ? JSON.stringify([s.authors, s.affiliation, s.subtitle]) : ''}/${s.numbered ?? ''}/${s.numbersOff ?? ''}`,
  );
  return `${JSON.stringify(head)}\n${sections.length}\n${parts.join('\n')}`;
}

/**
 * The words of a document, as they would be counted by a publisher: without the notes, and with them, since some
 * count them in their limit and some do not (`Requirements.withNotes`). What a box shows is
 * counted with the rest, but not what is the same on many pages.
 */
export function countWords(project: Project, id: string): { text: number; withNotes: number } {
  // The count of each element includes its notes; the notes are counted apart to take them off.
  let withNotes = 0;
  let notes = 0;
  const tree = project.tree();
  const boxes = project.inBoxes(project.pagesOf(id));
  const walk = (nodeId: string, over: Standing) => {
    const node = project.node(nodeId);
    if (!node || (nodeId === id && isLeftOut(node))) return;
    const is = nodeId === id ? over : standsIn(over, nodeId, node, boxes);
    if (isOfText(is)) {
      withNotes += node.words;
      notes += node.noteWords;
    }
    for (const c of tree.children.get(nodeId) ?? []) walk(c, is);
  };
  walk(id, 'text');
  return { text: withNotes - notes, withNotes };
}
