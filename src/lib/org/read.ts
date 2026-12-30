/**
 * The Org form of a project, read. The
 * reader is tolerant and never fails on what a file holds: a sign it does
 * not know stays the text it is; an unknown keyword line is ignored; a
 * block of a name that no kind of its document is called by makes a kind of
 * the writer's own, based on text; Org's own
 * things that have no place here — tags other than `noexport`, states of
 * tasks, priorities, scheduling, drawers it does not know, properties it
 * does not know — are kept as text in a draft paragraph at the start of
 * the element's text, so that nothing is lost. A file that does not begin
 * with the project's headline is taken whole as the project: what stands
 * before the first headline is its text, and every headline stands under
 * it.
 *
 * What the file says of its elements is read before any of their texts, since
 * those are read by the numberings and by the kinds that it says there.
 */

import type { Block } from '$lib/api/text';
import type { BasedKind } from '$lib/project/model/families';
import { partSpec } from '$lib/project/model/parts';
import type { KindRecord, PassageKindRecord, RefRecord } from '$lib/project/model/types';
import { HEADLINE_WORDS, headlineSign, slug, trimLine } from './escape';
import { keptAsDraft, readBody, textContext, type TextContext } from './blocks';
import { readLine } from './inline';
import { kindsOfElements } from './kinds';
import {
  byWords,
  numberingsOf,
  readNumberingLines,
  wordsFor,
  wordsIn,
  type NumberingLine,
  type Words,
} from './numberings';
import {
  readComments,
  readElementKinds,
  readParagraphKinds,
  readProperties,
  readStyle,
  readHeldType,
  readPages,
} from './properties';
import type { OrgElement, OrgLink, OrgProject, OrgTextOptions, OrgThread } from './types';

const HEADLINE = /^(\*+)(?:[ \t]+(.*?))?[ \t]*$/;

/** A section of the file: a headline and the lines under it, to the next. */
interface Section {
  stars: number;
  title: string;
  lines: string[];
}

/** The end of a drawer that begins at `from`: the line of its `:END:`, or -1. */
function drawerEnd(lines: string[], from: number): number {
  for (let i = from + 1; i < lines.length; i++) if (/^\s*:END:\s*$/i.test(lines[i])) return i;
  return -1;
}

/** The words of a headline: its state, priority and tags apart from its name; what has no place here, kept. */
function readHeadline(
  title: string,
  words: string[],
): { name: string; excluded: boolean; kept: string[] } {
  const kept: string[] = [];
  let rest = title;
  let excluded = false;
  let tagged = '';
  const tags = /(^|[ \t]+)(:(?:[\w@#%]+:)+)\s*$/.exec(rest);
  if (tags) {
    rest = rest.slice(0, tags.index);
    const names = tags[2].split(':').filter(Boolean);
    if (names.includes('noexport')) excluded = true;
    const others = names.filter((n) => n !== 'noexport');
    if (others.length) tagged = `:${others.join(':')}:`;
  }
  if (rest.startsWith('\\') && headlineSign(rest.slice(1))) {
    // A backslash before what would read as Org's own: the words as they are.
    rest = rest.slice(1);
  } else {
    const state = new RegExp(`^(${words.join('|')})(\\s+|$)`).exec(rest);
    if (state) {
      kept.push(state[1]);
      rest = rest.slice(state[0].length);
    }
    const priority = /^\[#(.)\](\s+|$)/.exec(rest);
    if (priority) {
      kept.push(`[#${priority[1]}]`);
      rest = rest.slice(priority[0].length);
    }
    const comment = /^COMMENT(\s+|$)/.exec(rest);
    if (comment) {
      kept.push('COMMENT');
      rest = rest.slice(comment[0].length);
    }
  }
  if (tagged) kept.push(tagged);
  return { name: rest, excluded, kept };
}

/** The keywords that are states of tasks: Org's own, and those the file names. */
function taskWords(preamble: string[]): string[] {
  const words = new Set(HEADLINE_WORDS.filter((w) => w !== 'COMMENT'));
  for (const line of preamble) {
    const m = /^#\+(?:SEQ_|TYP_)?TODO:\s*(.*)$/i.exec(line.trim());
    if (m)
      for (const w of m[1].split(/\s+/)) if (w && w !== '|') words.add(w.replace(/\(.*\)$/, ''));
  }
  return [...words].filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
}

/**
 * Reads a whole project from its Org form. `references` give the ids of
 * the works cited by their keys, and `citeId` that of a work that is none of
 * them, or null, where a citation of it is to be a loose one. It never fails:
 * what could not be read at all is kept as it is, in a draft paragraph of the
 * project.
 */
export function readProject(
  text: string,
  references: RefRecord[] = [],
  citeId?: (key: string) => string | null,
): OrgProject {
  try {
    return readWhole(text, references, citeId);
  } catch (error) {
    // A fault of the reader, not of the file: the log keeps it, so that it is mended.
    console.error(
      'the Org file could not be read as a project; its text is kept as a draft',
      error,
    );
    return {
      title: '',
      language: null,
      elements: [{ ...blankElement('project', 0), blocks: [keptAsDraft(text.split(/\r?\n/))] }],
      elementKinds: [],
      paragraphKinds: [],
      links: [],
      comments: [],
      references,
    };
  }
}

function readWhole(
  text: string,
  references: RefRecord[],
  citeId?: (key: string) => string | null,
): OrgProject {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const sections: Section[] = [];
  const preamble: string[] = [];
  for (const line of lines) {
    const head = HEADLINE.exec(line);
    if (head) sections.push({ stars: head[1].length, title: head[2] ?? '', lines: [] });
    else if (sections.length) sections[sections.length - 1].lines.push(line);
    else preamble.push(line);
  }
  let title = '';
  let language: string | null = null;
  const preambleBody: string[] = [];
  for (const line of preamble) {
    const kw = /^#\+([^:\s]+):\s?(.*)$/.exec(trimLine(line));
    if (kw && kw[1].toUpperCase() === 'TITLE') title = trimLine(kw[2]);
    else if (kw && kw[1].toUpperCase() === 'LANGUAGE') language = kw[2].trim() || null;
    else if (!kw) preambleBody.push(line);
  }
  const words = taskWords(preamble);

  const project: OrgProject = {
    title,
    language,
    elements: [],
    elementKinds: [],
    paragraphKinds: [],
    links: [],
    comments: [],
    references,
  };
  const ownSlugs = new Map<string, string>();
  /** What the texts of a document are read with, by its kinds. */
  const contextOf = (documentKinds: readonly BasedKind[], numberings: Words): TextContext =>
    textContext({
      ...{ paragraphKinds: project.paragraphKinds, documentKinds, slugs: ownSlugs },
      ...{ references, citeId, numberings, targets: new Map() },
      make: (name, isWords, basedOn) => {
        const id = `own-${slug(name)}`;
        if (!project.paragraphKinds.some((k) => k.id === id)) {
          const kind: PassageKindRecord = {
            id,
            name,
            family: isWords ? 'words' : 'paragraph',
            basedOn,
            order: String(project.paragraphKinds.length),
          };
          project.paragraphKinds.push(kind);
        }
        ownSlugs.set(id, name);
        return id;
      },
    });

  const synthetic =
    !sections.length || !/^\s*:ID:\s+project\s*$/im.test(sectionDrawer(sections[0]));
  if (synthetic) {
    project.elements.push({
      ...blankElement('project', 0),
      name: title ? [{ kind: 'text', text: title, marks: {} }] : [],
    });
  }

  let made = 0;
  /** The elements as their headlines and their drawers say them, each with the lines of its text, and what is of it still to be read. */
  const heads: {
    element: OrgElement;
    name: string;
    kept: string[][];
    links: Omit<OrgLink, 'from'>[];
    kindName: string | null;
    commentLines: string[][];
    numberings: NumberingLine[];
    off: string[];
    body: string[];
  }[] = [];
  for (const section of sections) {
    const head = readHeadline(section.title, words);
    const element = blankElement('', synthetic ? section.stars : section.stars - 1);
    element.excluded = head.excluded;
    const kept: string[][] = head.kept.length ? [head.kept] : [];
    const links: Omit<OrgLink, 'from'>[] = [];
    let kindName: string | null = null;
    const ls = section.lines;
    let i = 0;
    if (ls[i] !== undefined && /^\s*(SCHEDULED|DEADLINE|CLOSED):/.test(ls[i]))
      kept.push([ls[i++].trim()]);
    const commentLines: string[][] = [];
    const lines: NumberingLine[] = [];
    let off: string[] = [];
    for (;;) {
      while (i < ls.length && !trimLine(ls[i])) i++;
      if (i >= ls.length) break;
      const t = trimLine(ls[i]);
      const drawer = /^:([\w-]+):$/.exec(t);
      if (drawer) {
        const end = drawerEnd(ls, i);
        if (end < 0) break;
        const inner = ls.slice(i + 1, end);
        const name = drawer[1].toUpperCase();
        if (name === 'PROPERTIES') {
          const got = readProperties(inner);
          element.id = got.id ?? element.id;
          kindName = got.kind;
          element.status = got.status;
          element.when = got.when;
          element.printed = got.printed;
          element.as = got.as;
          element.onlyInBoxes = got.onlyInBoxes;
          element.ofType = got.ofType;
          element.given = got.given;
          element.newTextsIn = got.newTextsIn;
          element.origin = got.origin;
          off = got.numberingsOff;
          element.pos = got.pos;
          element.collapsed = got.collapsed;
          element.document = got.document;
          element.timeline = got.timeline;
          if (got.sources.length) element.sources = got.sources;
          if (Object.keys(got.about).length) element.about = got.about;
          links.push(...got.links);
          if (got.unknown.length) kept.push([':PROPERTIES:', ...got.unknown, ':END:']);
        } else if (name === 'ELEMENT_KINDS') project.elementKinds.push(...readElementKinds(inner));
        else if (name === 'PARAGRAPH_KINDS') {
          const got = readParagraphKinds(inner);
          project.paragraphKinds.push(...got.kinds);
          for (const [id, s] of got.slugs) ownSlugs.set(id, s);
        } else if (name === 'COMMENTS') commentLines.push(inner);
        else if (name === 'NUMBERINGS') lines.push(...readNumberingLines(inner));
        else kept.push(ls.slice(i, end + 1).map((l) => l.trim()));
        i = end + 1;
        continue;
      }
      if (/^#\+begin_src\s+json\s+:type\s*$/i.test(t)) {
        let end = i + 1;
        while (end < ls.length && !/^\s*#\+end_src\s*$/i.test(ls[end])) end++;
        const got = readHeldType(ls.slice(i + 1, end));
        if (got) element.heldType = got;
        else kept.push(ls.slice(i, end + 1));
        i = end + 1;
        continue;
      }
      if (/^#\+begin_src\s+json\s+:pages\s*$/i.test(t)) {
        let end = i + 1;
        while (end < ls.length && !/^\s*#\+end_src\s*$/i.test(ls[end])) end++;
        const got = readPages(ls.slice(i + 1, end));
        if (got) element.pages = got;
        else kept.push(ls.slice(i, end + 1));
        i = end + 1;
        continue;
      }
      const style = /^#\+begin_src\s+xml\s+:style\s+(\S+)\s*$/i.exec(t);
      if (style) {
        let end = i + 1;
        while (end < ls.length && !/^\s*#\+end_src\s*$/i.test(ls[end])) end++;
        const got = readStyle(style[1], ls.slice(i + 1, end));
        if (got) (project.styles ??= {})[style[1]] = got;
        else kept.push(ls.slice(i, end + 1));
        i = end + 1;
        continue;
      }
      break;
    }
    if (!element.id) element.id = `org-${++made}`;
    heads.push({
      ...{ element, name: head.name, kept, links, kindName, commentLines },
      ...{ numberings: lines, off, body: ls.slice(i) },
    });
  }

  // What the file calls its numberings by, and the kinds of each of its documents, are known before any text is read.
  const numberings = wordsIn(heads.flatMap((head) => head.numberings));
  const kinds = byWords(ownSlugs);
  const { paragraphKinds, elements: before } = project;
  const elements = [...before, ...heads.map(({ element }) => element)];
  const kindsAt = kindsOfElements({ elements, paragraphKinds });
  const contexts = new Map<readonly BasedKind[], TextContext>();
  const contextAt = (at: number) => {
    const documentKinds = kindsAt(at);
    let context = contexts.get(documentKinds);
    if (!context) contexts.set(documentKinds, (context = contextOf(documentKinds, numberings)));
    return context;
  };
  if (synthetic) elements[0].blocks = readBody(preambleBody, contextAt(0));
  for (const { element, name, kept, links, kindName, commentLines, ...head } of heads) {
    const threads: OrgThread[] = [];
    const own = numberingsOf(head.numberings, numberings, kinds);
    if (own.length) element.numberings = own;
    if (head.off.length) element.numberingsOff = head.off.map(numberings.idOf);
    const c = contextAt(project.elements.length);
    element.name = readLine(name, c.reading);
    const body: Block[] = readBody(head.body, c);
    element.blocks = [...kept.map(keptAsDraft), ...body];
    // A file of an earlier version names a part of the catalogue as a kind: it is what the element is set as.
    const part =
      kindName && !project.elementKinds.some((k) => k.name === kindName || k.id === kindName)
        ? partSpec(kindName)
        : undefined;
    if (part) element.as ??= part.id;
    element.kind = kindName && !part ? kindIdOf(kindName, project.elementKinds) : null;
    for (const l of links) project.links.push({ from: element.id, ...l } satisfies OrgLink);
    for (const inner of commentLines) threads.push(...readComments(inner, element.id));
    project.comments.push(...threads);
    project.elements.push(element);
  }
  return project;
}

/** The lines of a section's drawer of properties, as one text, to see what it says before it is read. */
function sectionDrawer(section: Section): string {
  const at = section.lines.findIndex((l) => /^\s*:PROPERTIES:\s*$/i.test(l));
  if (at < 0) return '';
  const end = drawerEnd(section.lines, at);
  return section.lines.slice(at, end < 0 ? undefined : end).join('\n');
}

/** The id of a kind of element by the name it was written by, or by its id; one is made where none has it. */
function kindIdOf(name: string, kinds: KindRecord[]): string {
  const found = kinds.find((k) => k.name === name) ?? kinds.find((k) => k.id === name);
  if (found) return found.id;
  const kind: KindRecord = {
    id: slug(name),
    name,
    colour: 'grey',
    template: '',
    order: String(kinds.length),
  };
  kinds.push(kind);
  return kind.id;
}

function blankElement(id: string, depth: number): OrgElement {
  return {
    id,
    depth,
    name: [],
    blocks: [],
    kind: null,
    status: null,
    when: null,
    printed: null,
    as: null,
    excluded: false,
    onlyInBoxes: false,
    ofType: false,
    given: null,
    newTextsIn: null,
    origin: null,
    pos: null,
    collapsed: false,
    document: {},
    timeline: null,
  };
}

/** One element's text from Org. */
export function readBlocks(text: string, options: OrgTextOptions = {}): Block[] {
  const ctx = textContext({
    paragraphKinds: options.paragraphKinds ?? [],
    documentKinds: options.documentKinds,
    references: options.references ?? [],
    targets: options.targets ?? new Map(),
    numberings: wordsFor(options.numberings ?? []),
  });
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  try {
    return readBody(lines, ctx);
  } catch {
    // What could not be read is kept as it is, so that nothing is lost.
    return [keptAsDraft(lines)];
  }
}
