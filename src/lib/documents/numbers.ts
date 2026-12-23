/**
 * The numbers written into the names of a document that is brought in, *3.
 * The sea* and *Chapter 4: Spring*, and before its captions, *Figure 1:*,
 * which Glaukopis puts there itself where the type has them. How much of a
 * name is a number, and what a caption begins with that is a word and a
 * number, with the label that gives, is told by the core (`numbered.rs`,
 * `captions.rs`), which leaves both as they are written, and a caption with no
 * label; here they are left out, and the label given, where the writer checks
 * that they are (it is off until then).
 *
 * A name that is nothing but its number, *Chapter 4*, is left empty only
 * where a level of the type chosen shows its number where there is no name
 * (always, or where there is none): else the name would be lost.
 */

import type { CaptionFound, Imported, ImportedSection } from '$lib/api/imported';
import type { Design } from '$lib/api/pages';
import { designOf } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { inlineText } from '$lib/project/model/text';
import { type Block, type Inline } from '$lib/api/text';

/** Where a level's number is shown that may stand for a name: always, or where there is no name. */
const ALONE = new Set(['always', 'nameless']);

/** Whether a level of the design shows its number where an element of it has no name. */
export function mayBeNameless(design: Design | null | undefined): boolean {
  const parts = (design as { parts?: Record<string, { numbered?: unknown }> } | null | undefined)
    ?.parts;
  return Object.values(parts ?? {}).some((said) => ALONE.has(String(said?.numbered)));
}

/** The same of the document that a file is brought into, at an element of it: what the writer said of its levels holds over its type. */
export function mayBeNamelessAt(project: Project, at: string): boolean {
  const { design, changes = [] } = designOf(project, at);
  const numbered = new Map<string, unknown>();
  for (const [id, said] of Object.entries(
    (design as { parts?: Record<string, { numbered?: unknown }> })?.parts ?? {},
  ))
    numbered.set(id, said?.numbered);
  for (const said of changes)
    for (const [path, value] of Object.entries(said as Record<string, unknown>)) {
      const id = /^parts\/([^/]+)\/numbered$/.exec(path)?.[1];
      if (id) numbered.set(id, value);
    }
  return [...numbered.values()].some((value) => ALONE.has(String(value)));
}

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

/** What is said of a figure or a table without the word and the number it begins with, and the label they give. */
function captionBare(caption: Inline[], found: readonly CaptionFound[]) {
  const one = captionFound(caption, found);
  if (!one) return null;
  const left = without(caption, one.signs);
  if (left[0]?.kind === 'text') {
    const text = left[0].text.trimStart();
    if (text) left[0] = { ...left[0], text };
    else left.shift();
  }
  return { caption: left, label: one.label };
}

/** The blocks with the words and numbers left out of what is said of their figures and tables, however deep they stand. */
function blocksBare(blocks: Block[], found: readonly CaptionFound[]): Block[] {
  return blocks.map((block): Block => {
    switch (block.kind) {
      case 'figure':
      case 'table': {
        const bare = captionBare(block.caption, found);
        return bare ? { ...block, ...bare } : block;
      }
      case 'row':
        return { ...block, items: blocksBare(block.items, found) };
      case 'parallel':
        return {
          ...block,
          left: blocksBare(block.left, found),
          right: blocksBare(block.right, found),
        };
      default:
        return block;
    }
  });
}

/** The document with the numbers left out of its names, and the words and numbers out of its captions. */
export function withoutNumbers(imported: Imported, nameless: boolean): Imported {
  const found = imported.captions ?? [];
  const sections = imported.sections.map((section) => {
    const heading = bare(section, nameless);
    const blocks = found.length ? blocksBare(section.blocks, found) : section.blocks;
    return heading ? { ...section, heading, blocks, numbered: undefined } : { ...section, blocks };
  });
  return { ...imported, sections };
}

/** A name as it is written, and as it is without its number: empty where it is nothing else. */
export interface Example {
  written: string;
  left: string;
}

/** Every figure and table of some blocks, however deep they stand. */
function* captioned(blocks: Block[]): Generator<{ caption: Inline[] }> {
  for (const block of blocks) {
    if (block.kind === 'figure' || block.kind === 'table') yield block;
    else if (block.kind === 'row') yield* captioned(block.items);
    else if (block.kind === 'parallel') yield* captioned([...block.left, ...block.right]);
  }
}

/**
 * How many names a number is left out of, and how many captions a word and a
 * number, and the first of each way they are written, by the word before the
 * number, *Chapter*, or none, and by the label of a caption: so that what was
 * taken for a number and is none is seen.
 */
export function numbersIn(imported: Imported, nameless: boolean) {
  const examples = new Map<string, Example>();
  let count = 0;
  const found = imported.captions ?? [];
  for (const section of found.length ? imported.sections : []) {
    for (const { caption } of captioned(section.blocks)) {
      const bare = captionBare(caption, found);
      if (!bare) continue;
      count += 1;
      const key = `caption ${bare.label}`;
      if (!examples.has(key))
        examples.set(key, {
          written: inlineText(caption).trim(),
          left: inlineText(bare.caption).trim(),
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
