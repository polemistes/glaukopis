/**
 * A document that was read from a file, made into a branch of the project:
 * its title the top, what stands before the first heading the text of the
 * top, every heading an element under the heading above it, in the order
 * of the document. See `crates/core/src/import/document.rs`, which reads
 * the file, and `document.ts`, which goes the other way.
 */

import type { Imported, ImportedSection } from '$lib/api/imported';
import { t, term } from '$lib/i18n';
import { writeBody, writeName } from './blocks';
import { ordinaryKind } from './families';
import type { Project } from './project.svelte';
import { inlineText, paragraph } from './text';
import type { Block, Inline } from '$lib/api/text';
import type { DocumentSettings } from './types';

export interface Made {
  /** The element at the top of the branch. */
  top: string;
  /** The elements, the top first, in the order of the document. */
  elements: string[];
  /** Ids of the references that are cited in it, each once. */
  cited: string[];
}

/** The title of a document as it is shown, and changed, before the branch is made. */
export function titleOf(imported: Imported): string {
  return inlineText(imported.title).replace(/\s+/g, ' ').trim();
}

function citedIn(blocks: Block[], out: Set<string>) {
  const line = (inlines: Inline[]) => {
    for (const i of inlines) {
      if (i.kind === 'citation') for (const item of i.items) out.add(item.id);
      else if (i.kind === 'footnote') line(i.content);
    }
  };
  for (const b of blocks) {
    if (b.kind === 'paragraph') line(b.content);
    else if (b.kind === 'parallel') {
      citedIn(b.left, out);
      citedIn(b.right, out);
    } else if (b.kind === 'row') citedIn(b.items, out);
    else if (b.kind === 'table')
      for (const row of b.rows) for (const cell of row) citedIn(cell.content, out);
  }
}

/**
 * What the writer said a style found is: a kind, by its id (`text` for plain text), or a kind
 * of their own to be made, by its name.
 */
export type StyleChoice = { kind: string } | { own: string };

/** The prefix of the name of a paragraph of a style found, before the writer has said what it is. */
const STYLE = 'style:';

function renamedBlocks(blocks: Block[], rename: (name: string) => string): Block[] {
  return blocks.map((b): Block => {
    switch (b.kind) {
      case 'paragraph': {
        const name = rename(b.name);
        return name === b.name ? b : { ...b, name };
      }
      case 'parallel':
        return { ...b, left: renamedBlocks(b.left, rename), right: renamedBlocks(b.right, rename) };
      case 'row':
        return { ...b, items: renamedBlocks(b.items, rename) };
      case 'table':
        return {
          ...b,
          rows: b.rows.map((row) =>
            row.map((cell) => ({ ...cell, content: renamedBlocks(cell.content, rename) })),
          ),
        };
      default:
        return b;
    }
  });
}

/**
 * A document with the paragraphs of its styles found named by the kinds
 * they were given, by the number of the style: `style:<n>` becomes the id
 * of the kind given to style `n`, or of the ordinary one where none was. Wherever
 * paragraphs stand, in sections, side by side, in rows and in tables. The
 * styles are then said.
 */
export function nameStyles(imported: Imported, kinds: ReadonlyMap<number, string>): Imported {
  const rename = (name: string) => {
    if (!name.startsWith(STYLE)) return name;
    return kinds.get(Number(name.slice(STYLE.length))) || ordinaryKind();
  };
  return {
    ...imported,
    sections: imported.sections.map((s) => ({ ...s, blocks: renamedBlocks(s.blocks, rename) })),
    styles: [],
  };
}

/**
 * The kinds the styles found were given, by the number of the style; the
 * kinds of the writer's own among them are made first, based on the ordinary one,
 * with no look, as every kind is made, last among the project's. A name
 * the project already has a kind of paragraph by is that kind, and a name
 * given to two styles makes one kind. A style given no kind, or a name of
 * nothing but spaces, is of the ordinary one.
 */
function styleKinds(
  project: Project,
  choices: ReadonlyMap<number, StyleChoice> | undefined,
): Map<number, string> {
  const out = new Map<number, string>();
  if (!choices) return out;
  const key = (name: string) => name.replace(/\s+/g, ' ').trim().toLocaleLowerCase();
  const byName = new Map(
    project.passageKinds.filter((k) => k.family === 'paragraph').map((k) => [key(k.name), k.id]),
  );
  for (const [style, choice] of choices) {
    if ('kind' in choice) {
      if (choice.kind) out.set(style, choice.kind);
      continue;
    }
    const name = key(choice.own);
    if (!name) continue;
    let id = byName.get(name);
    if (!id) {
      id =
        project.createPassageKind({
          name: choice.own,
          family: 'paragraph',
          basedOn: ordinaryKind(),
        }) ?? undefined;
      if (!id) continue;
      byName.set(name, id);
    }
    out.set(style, id);
  }
  return out;
}

/** What the headings of a depth become: elements set as a level or an other part, or as they stand where nothing is said; or none, where they are of no level. */
export type DepthMade = { as: string | null } | 'none';

/** How deep the heading of each section stands: no deeper than one under what stands before it; 0 for what is under none. */
function depthsOf(sections: readonly ImportedSection[]): number[] {
  let before = 0;
  return sections.map(({ level }) => {
    if (level <= 0) return 0;
    before = Math.min(Math.round(level), before + 1);
    return before;
  });
}

/** How many depths of headings a document that was read has. */
export const depthsIn = ({ sections }: Imported): number => Math.max(0, ...depthsOf(sections));

/**
 * Makes the branch under an element, in one step that undo takes back as
 * one, with what the caller does after it until it says that the step is done (`takeImported` in `document/imported.ts`,
 * which has the document have the kinds that the texts are of). `title` is the title as it was changed by the one who brings the
 * document in; when it is as the document has it, the marks it has there
 * are kept. `styles`: what the writer said each style found is, by its
 * number; the kinds of their own named there are made in the project, and
 * a style not said is text. With `itself`, `under` becomes the document
 * that was read, and nothing is made over its parts: it is the top of a
 * document that was just made of the file. `depths` says what the headings of
 * each depth become, the first first. One that is of no level is a paragraph of
 * the text before it, with what stands under it, and what stands deeper is
 * under what it would be under itself.
 */
export function makeImported(
  project: Project,
  under: string,
  read: Imported,
  title?: string,
  styles?: ReadonlyMap<number, StyleChoice>,
  itself = false,
  depths: readonly DepthMade[] = [],
): Made | null {
  const imported = nameStyles(read, styleKinds(project, styles));
  const given = titleOf(imported);
  const wanted = title?.replace(/\s+/g, ' ').trim() || given || t('project-untitled');
  const name: Inline[] =
    wanted === given ? imported.title : [{ kind: 'text', text: wanted, marks: {} }];

  // The top, and then the parts that have a heading.
  const parts: { under: number; heading: Inline[]; blocks: Block[]; as?: string }[] = [
    { under: 0, heading: name, blocks: [] },
  ];
  /** The part that was last met at each depth, or that what is of no level there is in; the top is at none. */
  const above: number[] = [0];
  const deep = depthsOf(imported.sections);
  imported.sections.forEach(({ heading, blocks }, i) => {
    const depth = deep[i];
    if (!depth) {
      parts[0].blocks.push(...blocks);
      return;
    }
    above.length = depth;
    const under = above[depth - 1];
    const become = depths[depth - 1];
    if (become === 'none') {
      const { blocks: text } = parts[parts.length - 1];
      if (inlineText(heading).trim()) text.push(paragraph(heading));
      text.push(...blocks);
      above.push(under);
      return;
    }
    parts.push({ under, heading, blocks: [...blocks], as: become?.as ?? undefined });
    above.push(parts.length - 1);
  });

  const settings: DocumentSettings = {
    subtitle: imported.subtitle?.trim() || undefined,
    contributors: imported.authors
      .filter((a) => a.name?.trim())
      .map((a) => ({ ...a, role: 'author' as const })),
    date: imported.date?.trim() || undefined,
    keywords: imported.keywords.map((k) => k.trim()).filter(Boolean),
    language: imported.language?.trim() || undefined,
  };

  // The abstract is an element, first under the top, set as the part `abstract`.
  const abstract = imported.abstract?.trim() ?? '';
  if (abstract) {
    for (const part of parts) if (part.under > 0) part.under += 1;
    const language = settings.language ?? project.documentOf(under).settings.language;
    parts.splice(1, 0, {
      under: 0,
      heading: [
        { kind: 'text', text: term(language, 'document-abstract') ?? 'Abstract', marks: {} },
      ],
      blocks: abstract
        .split(/\n+/)
        .filter((line) => line.trim())
        .map((line) => paragraph([{ kind: 'text', text: line.trim(), marks: {} }])),
    });
  }

  project.checkpoint();
  const made = project.buildBranch(
    under,
    wanted,
    parts,
    (part, nameOf, body) => {
      writeName(nameOf, parts[part].heading);
      writeBody(body, parts[part].blocks);
    },
    settings,
    itself,
  );
  if (made && abstract) project.setAs([made.nodes[1]], 'abstract');
  if (made)
    for (const as of new Set(parts.map((part) => part.as)))
      if (as)
        project.setAs(
          made.nodes.filter((_, n) => parts[n].as === as),
          as,
        );
  // Of the numbers that stood in it, as those beside the lines of a scan.
  if (made && imported.numberings?.length) project.addNumberings(made.top, imported.numberings);
  if (!made) return null;

  const cited = new Set<string>();
  for (const part of parts) citedIn(part.blocks, cited);
  return { top: made.top, elements: made.nodes, cited: [...cited] };
}
