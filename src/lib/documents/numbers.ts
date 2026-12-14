/**
 * The numbers written into the names of a document that is brought in, *3.
 * The sea* and *Chapter 4: Spring*, which Glaukopis puts there itself where
 * the type has them. How much of a name is a number is told by the core
 * (`numbered.rs`), which leaves the name as it is written; here they are left
 * out of it, where the writer lets them be.
 *
 * A name that is nothing but its number, *Chapter 4*, is left empty only
 * where the type chosen has chapters, or another division, that may be
 * without a name and print their number alone: else the name would be lost.
 */

import type { Imported, ImportedSection } from '$lib/api/imported';
import type { Design } from '$lib/api/pages';
import { designOf } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { inlineText, type Inline } from '$lib/project/model/text';

/** Whether something that the design divides a document into may be without a name. */
export function mayBeNameless(design: Design | null | undefined): boolean {
  const { divisions } = design ?? {};
  return Array.isArray(divisions) && divisions.some((division) => division?.nameless === true);
}

/** The same of the document that a file is brought into, at an element of it: what the writer says of its divisions holds over its type. */
export function mayBeNamelessAt(project: Project, at: string): boolean {
  const { design, changes = [] } = designOf(project, at);
  return mayBeNameless(changes.findLast((said) => said.divisions !== undefined) ?? design);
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

/** The document with the numbers left out of its names. */
export function withoutNumbers(imported: Imported, nameless: boolean): Imported {
  const sections = imported.sections.map((section) => {
    const heading = bare(section, nameless);
    return heading ? { ...section, heading, numbered: undefined } : section;
  });
  return { ...imported, sections };
}

/** A name as it is written, and as it is without its number: empty where it is nothing else. */
export interface Example {
  written: string;
  left: string;
}

/**
 * How many names a number is left out of, and the first of each way they are
 * written, by the word before the number, *Chapter*, or none: so that what
 * was taken for a number and is none is seen.
 */
export function numbersIn(imported: Imported, nameless: boolean) {
  const examples = new Map<string, Example>();
  let count = 0;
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
