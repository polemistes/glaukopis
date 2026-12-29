/**
 * The Org form of a project, written: the file's
 * title and language, then every element as a headline at the depth it
 * has in the tree, the project first; under each its drawer of
 * properties, its comments, and its text. The project's headline holds
 * the kinds of the project as well; an element the document type it holds.
 */

import type { Block, Inline } from '$lib/api/text';
import { headlineSign } from './escape';
import { bodyLines, slugsOf, targetsOf, textContext, type TextContext } from './blocks';
import { writeLine } from './inline';
import { kindsOfElements } from './kinds';
import { byWords, wordsFor, writeNumberings, type Words } from './numberings';
import {
  writeComments,
  writeElementKinds,
  writeParagraphKinds,
  writeProperties,
  writeStyle,
  writeHeldType,
  writePages,
} from './properties';
import type { OrgElement, OrgProject, OrgTextOptions, PointedAs } from './types';

/**
 * The words of a writing that no way of writing reads back the same: said
 * once in the log for the whole, with how many and the first of them, so
 * that a fault of the reader is found rather than hidden. The copy is
 * written as near as can be all the same.
 */
function unsureWords() {
  let count = 0;
  let first = '';
  return {
    add: (text: string) => {
      if (!count) first = text;
      count++;
    },
    tell: (what: string) => {
      if (count)
        console.warn(
          `the Org form of the ${what} has ${count} passage(s) that will not read back as they are; the first: ${JSON.stringify(first.slice(0, 200))}`,
        );
    },
  };
}

/** An element's name as the words of its headline, kept from reading as Org's own things at its start or its end. */
function headlineWords(name: Inline[], ctx: TextContext): string {
  let words = writeLine(name, ctx.writing, ctx.reading);
  if (headlineSign(words)) words = `\\${words}`;
  // Words that end as tags do: a backslash before the last colon.
  const tags = /(^|\s)(:[\w@#%:]+:)\s*$/.exec(words);
  if (tags)
    words = `${words.slice(0, words.lastIndexOf(':'))}\\:${words.slice(words.lastIndexOf(':') + 1)}`;
  return words;
}

function elementLines(
  e: OrgElement,
  p: OrgProject,
  ctx: TextContext,
  first: boolean,
  slugs: Map<string, string>,
  numberings: Words,
): string[] {
  const named = new Map<string, number>();
  for (const k of p.elementKinds) named.set(k.name, (named.get(k.name) ?? 0) + 1);
  const kindName = (id: string) => {
    const kind = p.elementKinds.find((k) => k.id === id);
    return kind && named.get(kind.name) === 1 && kind.name.trim() && !/\n/.test(kind.name)
      ? kind.name
      : id;
  };
  const words = headlineWords(e.name, ctx);
  const head = `${'*'.repeat(Math.max(0, e.depth) + 1)}${words ? ` ${words}` : ''}${e.excluded ? ' :noexport:' : ''}`;
  const out = [
    head,
    ...writeProperties(e, {
      kindName,
      links: p.links.filter((l) => l.from === e.id),
      numberingWord: numberings.wordOf,
    }),
  ];
  if (first) {
    if (p.elementKinds.length) out.push(...writeElementKinds(p.elementKinds));
    if (p.paragraphKinds.length) out.push(...writeParagraphKinds(p.paragraphKinds, slugs));
  }
  out.push(...writeNumberings(e.numberings ?? [], numberings, byWords(slugs)));
  out.push(...writeComments(p.comments.filter((c) => c.element === e.id)));
  if (e.heldType) out.push('', ...writeHeldType(e.heldType));
  if (e.pages) out.push('', ...writePages(e.pages));
  if (first) {
    for (const [id, style] of Object.entries(p.styles ?? {}))
      out.push('', ...writeStyle(id, style));
  }
  const body = bodyLines(e.blocks, ctx);
  if (body.length) out.push('', ...body);
  return out;
}

/** The whole project as Org. */
export function writeProject(p: OrgProject): string {
  const kindsAt = kindsOfElements(p);
  const documents = new Set(p.elements.map((_, n) => kindsAt(n)));
  const slugs = slugsOf(p.paragraphKinds, [...documents].flat());
  const targets = new Map<string, PointedAs>();
  for (const e of p.elements) targetsOf(e.blocks, targets);
  const unsure = unsureWords();
  const numberings = wordsFor(p.elements.flatMap((e) => e.numberings ?? []));
  const contexts = new Map(
    [...documents].map((documentKinds) => [
      documentKinds,
      textContext({
        ...{ paragraphKinds: p.paragraphKinds, documentKinds, slugs, numberings, targets },
        ...{ references: p.references, unsure: unsure.add },
      }),
    ]),
  );
  const out = [`#+TITLE: ${p.title.replace(/\s*\n\s*/g, ' ')}`];
  if (p.language) out.push(`#+LANGUAGE: ${p.language}`);
  out.push('#+BIBLIOGRAPHY: references.bib');
  for (const [n, e] of p.elements.entries())
    out.push('', ...elementLines(e, p, contexts.get(kindsAt(n))!, n === 0, slugs, numberings));
  unsure.tell('project');
  return `${out.join('\n')}\n`;
}

/** One element's text as Org. */
export function writeBlocks(blocks: Block[], options: OrgTextOptions = {}): string {
  const unsure = unsureWords();
  const ctx = textContext({
    paragraphKinds: options.paragraphKinds ?? [],
    documentKinds: options.documentKinds,
    references: options.references ?? [],
    targets: options.targets ?? targetsOf(blocks),
    numberings: wordsFor(options.numberings ?? []),
    unsure: unsure.add,
  });
  const lines = bodyLines(blocks, ctx);
  unsure.tell('text');
  return lines.length ? `${lines.join('\n')}\n` : '';
}
