/**
 * The numbers written into the names of a document that is brought in, *3.
 * The sea* and *Chapter 4: Spring*, and in its captions, *Figure 1:*,
 * which Glaukopis puts there itself: before a name where the type has them,
 * and in a caption by a count. How much of a name is a number, and what a
 * caption begins with that is a word and a number, is told by the core
 * (`numbered.rs`, `captions.rs`), which leaves both as they are written; here
 * they are left out of the names, and a count takes the place of the number
 * in a caption, where the writer checks that they do (it is off until then).
 *
 * A name that is nothing but its number, *Chapter 4*, is left empty only
 * where a level of the type chosen shows its number where there is no name
 * (always, or where there is none): else the name would be lost.
 */

import type { CaptionFound, Imported, ImportedSection } from '$lib/api/imported';
import type { Design } from '$lib/api/pages';
import { designReader } from '$lib/document/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { fieldName } from '$lib/figures/fields';
import { CAPTION_NUMBER, captionSide } from '$lib/project/model/families';
import { inlineText } from '$lib/project/model/text';
import type { Block, Inline, InlineField } from '$lib/api/text';

/** Where a level's number is shown that may stand for a name: always, or where there is no name. */
const ALONE = new Set(['always', 'nameless']);

/**
 * Whether a level shows its number where an element of it has no name, of a
 * design read by its paths. Only the levels are asked: what is brought in
 * becomes levels, and an other part, as an appendix, says nothing of them.
 */
function namelessLevel(read: (path: string) => unknown): boolean {
  const levels = read('levels');
  return (
    Array.isArray(levels) && levels.some((id) => ALONE.has(String(read(`parts/${id}/numbered`))))
  );
}

/** The same of the design of a type. */
export function mayBeNameless(design: Design | null | undefined): boolean {
  const { levels, parts } = (design ?? {}) as {
    levels?: unknown;
    parts?: Record<string, { numbered?: unknown }>;
  };
  return namelessLevel((path) =>
    path === 'levels' ? levels : parts?.[path.split('/')[1]]?.numbered,
  );
}

/** The same of the document that a file is brought into, at an element of it: what the writer said of its levels holds over its type. */
export const mayBeNamelessAt = (project: Project, at: string): boolean =>
  namelessLevel(designReader(project, at));

/** A name without the signs it begins with. */
function without(heading: Inline[], signs: number): Inline[] {
  const out: Inline[] = [];
  for (const i of heading) {
    if (signs <= 0 || i.kind !== 'text') {
      out.push(i);
      continue;
    }
    const letters = Array.from(i.text);
    const text = letters.slice(signs).join('');
    signs -= letters.length;
    if (text) out.push({ ...i, text });
  }
  return out;
}

/** What a section is called without its number; nothing where none is left out of it. */
function bare({ heading, numbered }: ImportedSection, nameless: boolean): Inline[] | null {
  if (!numbered) return null;
  const name = without(heading, numbered);
  return inlineText(name).trim() || nameless ? name : null;
}

/** What of the word and the number that a caption begins with was found, where it begins so; and how many signs to leave out, with the room before them. */
function captionFound(caption: Inline[], found: readonly CaptionFound[]) {
  // The text it begins with, up to what is no text, as the core reads it.
  const upTo = caption.findIndex((i) => i.kind !== 'text');
  const begins = (upTo < 0 ? caption : caption.slice(0, upTo))
    .map((i) => (i.kind === 'text' ? i.text : ''))
    .join('');
  const room = Array.from(begins).length - Array.from(begins.trimStart()).length;
  const one = found.find(({ written }) => written && begins.trimStart().startsWith(written));
  return one ? { ...one, signs: room + Array.from(one.written).length } : null;
}

/** How a number is written, as a count says it: figures, or the letters it has. */
function writtenAs(number: string): string | undefined {
  if (/^\d+$/.test(number)) return undefined;
  if (/^[ivxlcdm]+$/.test(number)) return 'i';
  if (/^[IVXLCDM]+$/.test(number)) return 'I';
  return number === number.toLowerCase() ? 'a' : 'A';
}

/**
 * The number that what a caption begins with ends in, of *Figure 2.3* the last of them, and where it
 * stands there. Of one that a program counted by a field, and that did not come with the file (*Figure :*),
 * it is empty, before the sign that ends the word.
 */
function numberIn(written: string): { number: string; at: number } {
  const ends = /[\s:.–—-]*$/u.exec(written)!;
  const words = written.slice(0, ends.index);
  const last =
    /^(?=.*\s)(.*[\s.–-]|.*(?<=\p{L})(?=\d)|.*(?<=\d)(?=\p{L}))(\d+|[ivxlcdm]+|[IVXLCDM]+|\p{L})$/u.exec(
      words,
    );
  if (last) return { number: last[2], at: last[1].length };
  return { number: '', at: written.length - ends[0].trimStart().length };
}

/** What a caption begins with is of the kind of words for that, unless the file has it as another. */
const begins = (i: Inline): Inline =>
  i.kind === 'text' || i.kind === 'field'
    ? { ...i, marks: { kind: { name: CAPTION_NUMBER, lang: '' }, ...i.marks } }
    : i;

/** A caption with a count in the place of the number that it begins with, the words about that staying as they are. */
function captionCounted(caption: Inline[], found: readonly CaptionFound[]): Inline[] | null {
  const one = captionFound(caption, found);
  if (!one) return null;
  const { number, at } = numberIn(one.written);
  const upTo = one.signs - Array.from(one.written.slice(at)).length;
  const written = number ? writtenAs(number) : undefined;
  const count: Inline = { kind: 'field', says: 'count', ...(written ? { written } : {}) };
  const after = without(caption, upTo + Array.from(number).length);
  const sign = one.signs - upTo - Array.from(number).length;
  return [
    ...[...first(caption, upTo), count, ...first(after, sign)].map(begins),
    ...without(after, sign),
  ];
}

/** So many of the signs that a line begins with. */
function first(line: Inline[], signs: number): Inline[] {
  const out: Inline[] = [];
  for (const i of line) {
    if (signs <= 0 || i.kind !== 'text') break;
    const letters = Array.from(i.text);
    out.push({ ...i, text: letters.slice(0, signs).join('') });
    signs -= letters.length;
  }
  return out;
}

/** The blocks with a count in the captions that begin with a number, however deep they stand. */
function blocksCounted(blocks: Block[], found: readonly CaptionFound[]): Block[] {
  return blocks.map((block): Block => {
    switch (block.kind) {
      case 'paragraph': {
        const counted = captionSide(block.name) ? captionCounted(block.content, found) : null;
        return counted ? { ...block, content: counted } : block;
      }
      case 'row':
        return { ...block, items: blocksCounted(block.items, found) };
      case 'parallel':
        return {
          ...block,
          left: blocksCounted(block.left, found),
          right: blocksCounted(block.right, found),
        };
      default:
        return block;
    }
  });
}

/** The document with the numbers left out of its names, and counts in the place of those in its captions. */
export function withoutNumbers(imported: Imported, nameless: boolean): Imported {
  const found = imported.captions ?? [];
  const sections = imported.sections.map((section) => {
    const heading = bare(section, nameless);
    const blocks = found.length ? blocksCounted(section.blocks, found) : section.blocks;
    return heading ? { ...section, heading, blocks, numbered: undefined } : { ...section, blocks };
  });
  return { ...imported, sections };
}

/** A name as it is written, and as it is without its number: empty where it is nothing else. */
export interface Example {
  written: string;
  left: string;
}

/** The captions among some blocks, however deep they stand. */
function* captionsIn(blocks: Block[]): Generator<Inline[]> {
  for (const block of blocks) {
    if (block.kind === 'paragraph' && captionSide(block.name)) yield block.content;
    else if (block.kind === 'row') yield* captionsIn(block.items);
    else if (block.kind === 'parallel') yield* captionsIn([...block.left, ...block.right]);
  }
}

/**
 * How many names a number is left out of, and in how many captions a count
 * takes the place of one, and the first of each way they are written, by the
 * word before the number, *Chapter*, or none: so that what was taken for a
 * number and is none is seen.
 */
export function numbersIn(imported: Imported, nameless: boolean) {
  const examples = new Map<string, Example>();
  let count = 0;
  const found = imported.captions ?? [];
  for (const section of found.length ? imported.sections : []) {
    for (const caption of captionsIn(section.blocks)) {
      const counted = captionCounted(caption, found);
      if (!counted) continue;
      count += 1;
      const key = `caption ${/^\P{L}*(\p{L}*)/u.exec(inlineText(caption))?.[1].toLowerCase()}`;
      const field = (of: InlineField) => `[${fieldName(of)}]`;
      if (!examples.has(key))
        examples.set(key, {
          written: inlineText(caption).trim(),
          left: inlineText(counted, false, field).trim(),
        });
    }
  }
  for (const section of imported.sections) {
    const name = bare(section, nameless);
    if (!name) continue;
    count += 1;
    const written = inlineText(section.heading).trim();
    const number = Array.from(inlineText(section.heading)).slice(0, section.numbered).join('');
    const [first, next] = number.trim().toLocaleLowerCase().split(/\s+/);
    const before = next && /[\p{L}\d]/u.test(next) ? first : '';
    if (!examples.has(before)) examples.set(before, { written, left: inlineText(name).trim() });
  }
  return { count, examples: [...examples.values()] };
}
