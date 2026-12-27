/**
 * Where the contributors of a document are named in what would be printed
 * of it: said where the document is anonymized, which takes
 * them out of everything Glaukopis makes of them and leaves what the writer
 * wrote as it is. Gone through is all that is handed over to be printed or
 * written to a file (`buildDocument` in `project/model/document.ts`), also
 * what only boxes on the pages show, and the words that the design prints.
 * Asked by the window of Document properties, of the
 * contributors as they stand there, and by the checklist, of those that are
 * kept.
 *
 * A name is found whole, the first name first or last, with capitals or
 * without; and the last name alone where it is written with a capital.
 * Whole words only, by what the search takes for one (`search/matching.ts`),
 * with its letters with and without accents alike. Citations and the
 * bibliography are not gone through: a contributor's own works are cited as
 * any other's.
 */

import { walkBoxed, walkDocument, type Placed } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
import { readTitle } from '$lib/project/model/text';
import type { Block, Inline } from '$lib/api/text';
import type { Contributor } from '$lib/api/people';
import { Matcher, NO_OPTIONS, type Made } from '$lib/search/matching';
import { bodyPassages, titlePassage } from '$lib/search/passages';
import { designNow } from '../held-choices';
import { isRecord, saidAll } from '../laid';

/** What the window has that is not kept yet, said of the element the document is of. */
export interface AsWritten {
  contributors?: readonly Contributor[];
  title?: string;
  subtitle?: string;
  date?: string;
  keywords?: readonly string[];
  identifiers?: Readonly<Record<string, string>>;
}

const OPTIONS = { ...NO_OPTIONS, accentsAlike: true, wholeWords: true };

/** A name in its two orders, and the last name alone; nothing of a name of one word. */
function formsOf(name: string): { whole: string[]; last: string | null } {
  const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);
  // Written with the last name first, as a bibliography has it.
  const [before, ...after] = name.split(',');
  const given = words(after.join(' '));
  const all = given.length ? [...given, ...words(before)] : words(before);
  if (all.length < 2) return { whole: all, last: null };
  const last = all[all.length - 1];
  const whole = [all.join(' '), `${last}, ${all.slice(0, -1).join(' ')}`];
  if (given.length) whole.push(`${words(before).join(' ')}, ${given.join(' ')}`);
  return { whole: [...new Set(whole)], last };
}

/** What finds the names of these persons in a line; nothing where none has a name. */
export function namedIn(
  persons: Iterable<Pick<Contributor, 'name'>>,
): ((text: string) => boolean) | null {
  const whole = new Set<string>();
  const last = new Set<string>();
  for (const person of persons) {
    const forms = formsOf(person.name);
    for (const form of forms.whole) whole.add(form);
    if (forms.last) last.add(forms.last);
  }
  const made = (words: Set<string>) =>
    [...words]
      .map((name): Made => Matcher.make(name, OPTIONS))
      .flatMap((m) => (m && 'matcher' in m ? [m.matcher] : []));
  const names = made(whole);
  const lasts = made(last);
  if (!names.length) return null;
  return (text) =>
    names.some((m) => m.find(text).length > 0) ||
    lasts.some((m) => m.find(text).some((hit) => /^\p{Lu}/u.test(text.slice(hit.start))));
}

/** Every block of a text and all that stands in its lines, what is in a cell and in a note too. */
function* within(blocks: readonly Block[]): Generator<Block | Inline> {
  const line = function* (inlines: readonly Inline[]): Generator<Inline> {
    for (const i of inlines) {
      yield i;
      if (i.kind === 'footnote') yield* line(i.content);
    }
  };
  for (const b of blocks) {
    yield b;
    if (b.kind === 'paragraph') yield* line(b.content);
    else if (b.kind === 'parallel') yield* within([...b.left, ...b.right]);
    else if (b.kind === 'row') yield* within(b.items);
    else if (b.kind === 'table') for (const cell of b.rows.flat()) yield* within(cell.content);
  }
}

/**
 * What is printed of something in a text and is in no passage of it: words in the margin beside a line, those about
 * a citation or a field, a formula, what a list has for a caption, and what is said of an image for those who do not
 * see it.
 */
function besides(of: Block | Inline): (string | undefined)[] {
  switch (of.kind) {
    case 'paragraph':
      return [of.short];
    case 'figure':
      return [of.alt];
    case 'equation':
    case 'math':
      return [of.tex];
    case 'linemark':
      return [of.margin];
    case 'refmark':
      return [of.label];
    case 'field':
      return [of.before, of.after];
    case 'citation':
      return of.items.flatMap((item) => [item.prefix, item.locator, item.suffix]);
    default:
      return [];
  }
}

/** What is said of pages that is printed as it is written there, by the end of its path. */
const WORDS =
  /(^|\/)(short|sign|called|breakUnder|breakOver|continuedOnSays|continuedFromSays)$|^(notes\/title|contents\/between)$/;
/** What a box carries, and whether it prints the name of that over it. */
const OF_BOX = /(?:^|\/)boxes\/([^/]+)\/(carries|heading)$/;

/** What the pages of a document print by their design. */
interface ByDesign {
  /** The words that are written there, by the element whose they are. */
  words: Map<string, string[]>;
  /** The elements that a box shows with their name over them. */
  named: Set<string>;
  /** A box prints the name of the element that the page is of. */
  names: boolean;
}

function byDesign(project: Project, at: string): ByDesign {
  const out: ByDesign = { words: new Map(), named: new Set(), names: false };
  const carried: [box: string, element: string][] = [];
  const headed = new Set<string>();
  const read = (by: string, path: string, value: unknown) => {
    const [, box, says] = OF_BOX.exec(path) ?? [];
    if (says === 'heading' && value === true) headed.add(box);
    if (says === 'carries' && value === 'name') out.names = true;
    if (says === 'carries' && isRecord(value) && typeof value.element === 'string')
      carried.push([box, value.element]);
    if (!WORDS.test(path)) return;
    const content = Array.isArray(value) ? (value as Inline[]) : [];
    const words = typeof value === 'string' ? value : bodyPassages([lineOf(content)])[0].text;
    out.words.set(by, [...(out.words.get(by) ?? []), words]);
  };
  for (const [path, value] of saidAll(designNow(project, at))) read(at, path, value);
  const { depth } = project.tree(at);
  for (const id of project.elementsOfPages().filter((id) => depth.has(id)))
    for (const said of [
      ...(id === at ? [] : [project.withinSaid(id)]),
      ...project.adjustedIn(id).map((one) => one.said),
    ])
      for (const [key, value] of Object.entries(said))
        for (const [path, one] of saidAll(value, key)) read(id, path, one);
  const given = project.givenIn(at);
  for (const [box, name] of carried) if (headed.has(box)) out.named.add(given.get(name) ?? name);
  return out;
}

const lineOf = (content: Inline[]): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content,
});

/**
 * The elements the contributors are named in, of those that would be printed
 * of `at`, in the order of the document, each once, and after them those that
 * only boxes on its pages show.
 */
export function namesInText(project: Project, at: string, written: AsWritten = {}): string[] {
  const { settings } = project.documentOf(at);
  const persons: Pick<Contributor, 'name'>[] = [
    ...(written.contributors ?? settings.contributors ?? []),
  ];
  // What is printed, each element once, however many times it is: whether it has a name, and whether that is over its text.
  const printed = new Map<string, { name: boolean; over: boolean }>();
  /** The elements whose own title a title block or a half title under them prints. */
  const titled = new Set<string>([at]);
  const visit = (placed: Placed) => {
    const entry = printed.get(placed.id) ?? { name: false, over: false };
    entry.name ||= placed.printed;
    entry.over ||= placed.printed && placed.said !== false;
    // A clone has no text of its own: its original's follows it.
    printed.set(placed.id, entry);
    if (placed.made && placed.about) titled.add(placed.about);
    if (placed.id !== at) persons.push(...(project.node(placed.id)?.document.contributors ?? []));
  };
  walkDocument(project, at, visit);
  // One that stands in the text of the document too is there already.
  for (const id of project.elementsOnPages(at)) if (!printed.has(id)) walkBoxed(project, id, visit);
  const named = namedIn(persons);
  if (!named) return [];

  const design = byDesign(project, at);
  const texts = new Map<string, readonly Block[]>();
  /** Those whose names are printed elsewhere than over their text: by a header, or by words that point to them. */
  const pointedTo = new Set(design.named);
  let { names } = design;
  for (const id of printed.keys()) {
    const blocks = project.node(id)?.include && id !== at ? [] : project.blocksOf(id);
    texts.set(id, blocks);
    for (const one of within(blocks)) {
      if (one.kind === 'field' && one.says === 'name') names = true;
      if (one.kind === 'crossref' && one.form === 'name') pointedTo.add(one.target);
    }
  }

  const places: string[] = [];
  for (const [id, { name, over }] of printed) {
    const own = id === at ? { ...settings, ...written } : project.documentOf(id).settings;
    const title = own.title?.trim();
    const lines = titled.has(id)
      ? [
          title,
          own.subtitle,
          own.date,
          ...(own.keywords ?? []),
          ...Object.values(own.identifiers ?? {}),
        ]
      : [];
    lines.push(...(design.words.get(id) ?? []));
    if (over || (name && names) || pointedTo.has(id) || (titled.has(id) && !title))
      lines.push(titlePassage(readTitle(project.fragment(id, 'title') ?? undefined)).text);
    const blocks = texts.get(id)!;
    const says = (words: string | undefined) => !!words && named(words);
    if (
      lines.some(says) ||
      bodyPassages([...blocks]).some((passage) => named(passage.text)) ||
      [...within(blocks)].some((one) => besides(one).some(says))
    )
      places.push(id);
  }
  return places;
}
