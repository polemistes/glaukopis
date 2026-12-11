/**
 * Where the contributors of a document are named in what would be printed
 * of it (record 0191): said where the document is anonymized, which takes
 * them out of everything Glaukopis makes of them and leaves what the writer
 * wrote as it is. Asked by the window of Document properties, of the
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

import type { DocumentFormat, Margin } from '$lib/api/documents';
import { walkDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
import { readTitle, type Block, type Inline } from '$lib/project/model/text';
import type { Contributor } from '$lib/project/model/types';
import { Matcher, NO_OPTIONS, type Made } from '$lib/search/matching';
import { bodyPassages, titlePassage } from '$lib/search/passages';

/** A place a name stands in: an element, or what the writer wrote in the header or the footer, of the document or of one element. */
export type NamedPlace =
  { element: string } | { margin: 'header' | 'footer'; element: string | null };

/** What the window has that is not kept yet, said of the element the document is of. */
export interface AsWritten {
  contributors?: readonly Contributor[];
  title?: string;
  subtitle?: string;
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

/** What is printed of a text and is no passage of it: the words in the margin beside its lines, and what is said of a picture for those who do not see it. */
function besides(blocks: readonly Block[]): string[] {
  const out: string[] = [];
  const line = (inlines: readonly Inline[]) => {
    for (const i of inlines) if (i.kind === 'linemark' && i.margin) out.push(i.margin);
  };
  for (const b of blocks) {
    if (b.kind === 'paragraph') line(b.content);
    else if (b.kind === 'parallel') out.push(...besides(b.left), ...besides(b.right));
    else if (b.kind === 'row') out.push(...besides(b.items));
    else if (b.kind === 'figure') out.push(b.alt);
    else if (b.kind === 'table')
      for (const cell of b.rows.flat()) out.push(...besides(cell.content));
  }
  return out;
}

/** The words the writer wrote in a header or a footer that is shown. */
function marginWords(margin: Partial<Margin> | null | undefined): string[] {
  if (!margin || margin.shown === false) return [];
  const sides = [margin, ...(margin.alternate && margin.even ? [margin.even] : [])];
  return sides.flatMap((s) =>
    [s.left, s.center, s.right].flatMap((items) =>
      (items ?? []).flatMap((item) => (item.kind === 'text' ? [item.text] : [])),
    ),
  );
}

/**
 * The places the contributors are named in, in the order of the document:
 * the elements that would be printed of `at`, each once, and the header and
 * the footer last. `format` is the look as the document uses it.
 */
export function namesInText(
  project: Project,
  at: string,
  format: DocumentFormat | null | undefined,
  written: AsWritten = {},
): NamedPlace[] {
  const { settings } = project.documentOf(at);
  const persons: Pick<Contributor, 'name'>[] = [
    ...(written.contributors ?? settings.contributors ?? []),
  ];
  // What is printed, each element once, however many times it is.
  const printed = new Map<string, { name: boolean }>();
  /** The elements whose own title a title block or a half title under them prints. */
  const titled = new Set<string>([at]);
  walkDocument(project, at, (placed) => {
    const entry = printed.get(placed.id) ?? { name: false };
    entry.name ||= placed.printed && placed.said !== false;
    // A clone has no text of its own: its original's follows it.
    printed.set(placed.id, entry);
    if (placed.made && placed.about) titled.add(placed.about);
    if (placed.id !== at) persons.push(...(project.node(placed.id)?.document.contributors ?? []));
  });
  const named = namedIn(persons);
  if (!named) return [];

  const places: NamedPlace[] = [];
  for (const [id, { name }] of printed) {
    const own = id === at ? { ...settings, ...written } : project.documentOf(id).settings;
    const title = own.title?.trim();
    const lines = titled.has(id) ? [title ?? '', own.subtitle ?? ''] : [];
    const says =
      lines.some(named) ||
      ((name || (titled.has(id) && !title)) &&
        named(titlePassage(readTitle(project.fragment(id, 'title') ?? undefined)).text));
    const text = () => {
      if (project.node(id)?.include && id !== at) return false;
      const blocks = project.blocksOf(id);
      return bodyPassages(blocks).some((p) => named(p.text)) || besides(blocks).some(named);
    };
    if (says || text()) places.push({ element: id });
  }
  for (const margin of ['header', 'footer'] as const) {
    if (marginWords(format?.[margin]).some(named)) places.push({ margin, element: null });
    // An element under it may have a header or a footer of its own.
    for (const id of printed.keys()) {
      if (id === at) continue;
      const own = project.node(id)?.document.look?.[margin] as Partial<Margin> | null | undefined;
      if (own && marginWords({ ...format?.[margin], ...own }).some(named))
        places.push({ margin, element: id });
    }
  }
  return places;
}
