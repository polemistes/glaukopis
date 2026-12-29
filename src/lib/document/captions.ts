/**
 * What a caption begins with. The design of a document says it, for images,
 * for tables and for equations (`captions/figure` and the others): words with
 * fields in them, as `@figure {count}.`, where a word after `@` is one in the
 * language of the document, and with the words that go with a field, as
 * `{number-chapter||.}{count}`, whose stop is printed only where the chapter has a
 * number; and the kind of words they are of, which says how
 * they look. What is added gets it as a caption where the design says any, and
 * from then on it is the writer's own.
 */

import type { Inline, ParagraphBlock, Says } from '$lib/api/text';
import {
  begunAs,
  CAPTIONED,
  captionKind,
  givenTo,
  type Begins,
  type Captioned,
  type Lacks,
  type WrittenCaption,
} from '$lib/project/model/captions';
import { walkDocument, walkPrinted } from '$lib/project/model/document';
import { CAPTION_KINDS } from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { saysOf } from '$lib/project/model/schema';
import { field, paragraph } from '$lib/project/model/text';
import { subtree } from '$lib/project/model/tree';
import type { NodeRecord } from '$lib/project/model/types';
import { asStep } from '$lib/project/model/design-paths';
import { holderOf } from './documents.svelte';
import { designReader } from './levels';
import { inLanguage } from './words';

/** What the design says that the caption of a sort of thing begins with: words, and the kind they are of; either is empty where it says none. */
export interface CaptionSaid {
  text: string;
  kind: string;
}
/** That of what a design has there. */
export function captionRead(said: unknown): CaptionSaid {
  const { text, kind } = (said ?? {}) as Record<string, unknown>;
  const word = (of: unknown) => (typeof of === 'string' ? of : '');
  return { text: word(text), kind: word(kind) };
}
export const captionSaid = (project: Project, element: string, of: Captioned): CaptionSaid =>
  captionRead(designReader(project, holderOf(project, element).holder)(`captions/${of}`));

/**
 * The field that stands so in the words of a design: `page`, `count`, `count-i`, `number-chapter`; and after an upright
 * line each the words right before it and right after it.
 */
function fieldNamed(said: string): Inline | null {
  const [name, before, after] = said.split('|');
  const [, first, rest] = /^([a-z]+)(?:-(.+))?$/.exec(name.trim()) ?? [];
  const says: Says | null = saysOf(first);
  if (!says || (rest && !['count', 'name', 'number'].includes(says))) return null;
  return field({ says, ...(says === 'count' ? { written: rest } : { of: rest }), before, after });
}

/** Words of a design with fields in them, as a text has them. What stands in braces and is no field is words. */
export function wordsWithFields(said: string, language: string | null | undefined): Inline[] {
  const out: Inline[] = [];
  const words = (text: string) => {
    if (text) out.push({ kind: 'text', text: inLanguage(text, language), marks: {} });
  };
  let from = 0;
  for (const found of said.matchAll(/\{([^{}]+)\}/g)) {
    const one = fieldNamed(found[1]);
    if (!one) continue;
    words(said.slice(from, found.index));
    out.push(one);
    from = found.index + found[0].length;
  }
  words(said.slice(from));
  return out;
}

/** The same the other way: words with fields in them as they are written in one line, `Continued on page {next}`. */
export const wordsOfFields = (content: readonly Inline[]): string =>
  content
    .map((one) => {
      if (one.kind === 'text') return one.text;
      if (one.kind !== 'field') return '';
      const more = one.says === 'count' ? one.written : one.of;
      const words = one.before || one.after ? `|${one.before ?? ''}|${one.after ?? ''}` : '';
      return `{${one.says}${more ? `-${more}` : ''}${words}}`;
    })
    .join('');

/**
 * What something in an element begins with, by what a design says of that, with a space after it to write
 * on from: that which the design says at the end of it, as a wider one, or else an ordinary one, or none
 * where it stands `alone`. Nothing where the design says nothing.
 */
export function beginsOf(
  project: Project,
  element: string,
  { text, kind }: CaptionSaid,
  alone = false,
): Inline[] {
  if (!text.trim()) return [];
  const { language } = project.documentOf(element).settings;
  const begins = text.trim();
  const room = alone ? '' : /\s+$/u.exec(text)?.[0] || ' ';
  if (!kind) return wordsWithFields(begins + room, language);
  // The space to write on from is of no kind, and nor is what is written after it.
  const marks = { kind: { name: kind, lang: '' } };
  const words = wordsWithFields(begins, language).map((i) =>
    i.kind === 'text' || i.kind === 'field' ? { ...i, marks } : i,
  );
  return room ? [...words, { kind: 'text', text: room, marks: {} }] : words;
}

/** What a caption of something in an element begins with. The number of an equation stands alone. */
export const captionBegins = (project: Project, element: string, of: Captioned): Inline[] =>
  beginsOf(project, element, captionSaid(project, element, of), of === 'equation');

/** A caption for something in an element, as its document begins them. */
export const newCaption = (project: Project, element: string, of: Captioned): ParagraphBlock =>
  paragraph(captionBegins(project, element, of), captionKind(of));

/** The same where the design says what one begins with, and else nothing: what is added gets a caption only then. */
export function captionFor(
  project: Project,
  element: string,
  of: Captioned,
): ParagraphBlock | null {
  const caption = newCaption(project, element, of);
  return caption.content.length ? caption : null;
}

// ---- of a whole document ----

/** What the captions in the document of an element begin with now: read once, and so also after another type is chosen. */
export function captionsAsNow(project: Project, at: string): Begins {
  const now = new Map(CAPTIONED.map((of) => [of, captionFor(project, at, of)]));
  return (of) => now.get(of) ?? null;
}

/** What has no caption in the texts of elements, or none with a number, by what is known of each, which is another when its text is. */
const lacking = new WeakMap<NodeRecord, Lacks[]>();
function lackingIn(project: Project, element: string): Lacks[] {
  const node = project.node(element);
  if (!node) return [];
  const known = lacking.get(node);
  if (known) return known;
  const found = project.lackingCaptions(element);
  lacking.set(node, found);
  return found;
}

/** The elements of a document in which something has no caption, or no number in it, that its design says how begins, each with what is to stand there. */
function lackCaptions(project: Project, at: string): [element: string, Begins][] {
  const begins = new Map<string, Begins>();
  const out: [string, Begins][] = [];
  walkDocument(project, at, ({ id }) => {
    const found = lackingIn(project, id);
    if (!found.length) return;
    const { holder } = holderOf(project, id);
    const said = begins.get(holder) ?? captionsAsNow(project, holder);
    begins.set(holder, said);
    if (found.some((one) => givenTo(one, said))) out.push([id, said]);
  });
  return out;
}

/** Whether something in a document can be given a caption, or its caption a number (`addCaptions`). */
export const canAddCaptions = (project: Project, at: string): boolean =>
  lackCaptions(project, at).length > 0;

/**
 * *Add captions*: a caption to each image, table and equation in a document that has none, as its design begins them,
 * and the same before the words of one that has no number. One step of undo with what is done around it.
 */
export function addCaptions(project: Project, at: string) {
  project.transact(() => {
    for (const [element, begins] of lackCaptions(project, at)) project.addCaptions(element, begins);
  });
}

/** The captions in the texts of elements, by what is known of each, as those that lack one are. */
const written = new WeakMap<NodeRecord, WrittenCaption[]>();
function captionsIn(project: Project, element: string): WrittenCaption[] {
  const node = project.node(element);
  if (!node) return [];
  const known = written.get(node);
  if (known) return known;
  const found = node.set.length ? project.captionsIn(element) : [];
  written.set(node, found);
  return found;
}

/**
 * What the design of a document says that the captions of a sort of thing begin with, and which captions that is of: not
 * those of a kind of the writer's own that says itself how it begins. And the elements in which some of them begin otherwise,
 * also in what boxes show, but for what is typeset by itself.
 */
function beginOtherwise(project: Project, at: string, sort: Captioned) {
  const { holder } = holderOf(project, at);
  const read = designReader(project, holder);
  const saysItself = (kind: string) =>
    !CAPTION_KINDS.includes(kind) &&
    !!captionRead(read(`kinds/${asStep(kind)}/begins`)).text.trim();
  const is = ({ of, kind }: Pick<WrittenCaption, 'of' | 'kind'>) =>
    of === sort && !saysItself(kind);
  const begins = captionBegins(project, holder, sort);
  const elements: string[] = [];
  walkPrinted(project, at, ({ id }) => {
    if (holderOf(project, id).holder !== holder) return;
    if (captionsIn(project, id).some((one) => is(one) && begunAs(one.content, begins)))
      elements.push(id);
  });
  return { is, begins, elements };
}

/** Whether a caption of a sort of thing in a document begins otherwise than its design says (`updateCaptions`). */
export const canUpdateCaptions = (project: Project, at: string, of: Captioned): boolean =>
  beginOtherwise(project, at, of).elements.length > 0;

/**
 * *Update captions*: every caption of a sort of thing in a document begins as its design says now, in the place of what it
 * begins with. One step of undo with what is done around it.
 */
export function updateCaptions(project: Project, at: string, of: Captioned) {
  const { is, begins, elements } = beginOtherwise(project, at, of);
  project.transact(() => {
    for (const element of elements) project.beginCaptions(element, is, begins);
  });
}

/**
 * The captions of a document that are still just as its design began them
 * (`was`) begun as it begins them now, and gone where it says nothing of them
 * any longer. What stands in an element that is typeset by itself is of that.
 */
export function beginCaptionsAnew(project: Project, at: string, was: Begins) {
  const now = captionsAsNow(project, at);
  project.transact(() => {
    for (const element of subtree(project.tree(), at))
      if (holderOf(project, element).holder === at) project.beginCaptionsAnew(element, was, now);
  });
}
