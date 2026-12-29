/**
 * What stands in a document that has no text yet, on the pages that its type is chosen by (`Choosing.svelte`): a
 * text, a name or a line of a cover is there as grey lines, where the type has it stand and as large as it is there,
 * so that one sees what each type looks like. No word is made up. The lines are words of a letter that is nobody's,
 * which the engine draws so (`UNWRITTEN` in `crates/pages/src/set/lines.rs`); they are on those pages alone, and
 * never in the document.
 */

import type { LeanDocument, LeanSection } from '$lib/api/documents';
import type { Design } from '$lib/api/pages';
import type { Block, Inline } from '$lib/api/text';
import { groupingOf, ordinaryKind, renamed } from '$lib/project/model/families';

/** The letter of words that are not written. */
const UNWRITTEN = '\u{10E6E0}';

/** How long the words of a text are, one after another, and then from the first again. */
const LETTERS = [3, 6, 2, 8, 4, 5, 7, 2, 9, 4, 3, 6, 11, 3, 5];

/** So many words that are not written. */
export const unwritten = (words: number, from = 0): string =>
  Array.from({ length: words }, (_, i) =>
    UNWRITTEN.repeat(LETTERS[(from + i) % LETTERS.length]),
  ).join(' ');

const inline = (text: string): Inline[] => [{ kind: 'text', text, marks: {} }];

/** Whether the lines of a kind are lines, as those of verse. */
const isOfLines = (kind: string): boolean => groupingOf(kind) === 'lines';

/** A verse, each of its lines ended. */
const verse = (from: number): Inline[] =>
  [6, 5, 7, 4].flatMap((words, i) => [
    ...(i ? [{ kind: 'break' } as Inline] : []),
    ...inline(unwritten(words, from + i * 3)),
  ]);

/** How many words the paragraphs of a text have, one after another. */
const WORDS = [58, 41, 73];
/** So many paragraphs are under a name; and under the last, where they are to fill a page. */
const FEW = 3;
const MANY = 18;

/**
 * The kinds of paragraph that a text in a design is of, one after another: those that stand in the menu beside the
 * plain ones and have the first digits, as a speaker and a direction; and the ordinary kind, or the one whose lines are
 * lines, as verse, where that stands there.
 */
export function kindsOf(design: Design): string[] {
  const keys = (design.keys ?? {}) as Record<string, string | null>;
  const kinds = (design.kinds ?? {}) as Record<string, { menu?: boolean } | null>;
  const inMenu = (kind: string | null | undefined) => !!kind && !!kinds[kind]?.menu;
  const own: string[] = [];
  for (let digit = 1; inMenu(keys[digit]); digit++) own.push(keys[digit]!);
  const verse = Object.keys(kinds).find((kind) => inMenu(kind) && isOfLines(kind));
  return [...own, verse ? renamed(verse) : ordinaryKind()];
}

/** A text of so many paragraphs of the kinds: of those that a type has of its own one is short and the next longer. */
const body = (many: number, kinds: readonly string[]): Block[] =>
  Array.from({ length: many * Math.min(3, kinds.length) }, (_, i) => {
    const at = i % kinds.length;
    const words = at === kinds.length - 1 ? WORDS[i % WORDS.length] : at % 2 ? 14 : 2;
    const content = isOfLines(kinds[at]) ? verse(i) : inline(unwritten(words, i * 4));
    return { kind: 'paragraph', name: kinds[at], indent: 0, content };
  });

/** Whether nothing stands in a text: no words, and no image, table or the like. */
const isEmpty = (blocks: readonly Block[] | null): boolean =>
  !!blocks?.every((block) => block.kind === 'paragraph' && !block.content.length);

type Said = Record<string, unknown> | null;

/** The levels of a design, the outermost first; none where all names are alike. */
const levelsOf = (design: Design): string[] => (design.levels as string[] | undefined) ?? [];

/**
 * How many levels, from the outermost, have nothing under their name but what is one level in: those over the last one
 * that begins a page, as the parts of a book, whose name has a page to itself.
 */
function bare(design: Design): number {
  const uses = (design.uses ?? {}) as Record<string, { begins?: string } | null>;
  const begins = levelsOf(design).map((id) =>
    ['page', 'left', 'right'].includes(uses[id]?.begins ?? ''),
  );
  return Math.max(0, begins.lastIndexOf(true));
}

/** An image that there is none of: its place is grey. */
const IMAGE: Block = {
  kind: 'figure',
  id: 'unwritten-image',
  file: '',
  extension: '',
  name: '',
  alt: '',
  width: 100,
};

/**
 * Whether the text of a level begins with an image: where the text of the page that it begins on goes over the edge,
 * as in a picture book, whose images go across two pages and whose words stand on them.
 */
function beginsWithImage(design: Design, level: string | undefined): boolean {
  const uses = (design.uses ?? {}) as Record<string, { page?: string } | null>;
  const pages = (design.pages ?? {}) as Record<string, { boxes?: Record<string, Said> } | null>;
  const box = pages[uses[level ?? '']?.page ?? '']?.boxes?.text;
  return (
    box?.from === 'page' && ['inner', 'outer', 'top', 'foot'].some((side) => Number(box[side]) < 0)
  );
}

/** One of the elements that a document without any is shown with. */
const element = (depth: number): LeanSection => ({
  level: depth,
  heading: inline(unwritten(2, depth * 3)),
  element: `unwritten-${depth}`,
  depth,
  stamp: `?unwritten-${depth}`,
  blocks: [],
});

/**
 * A document without text as the pages of a type are asked for, with grey lines where its text, its names and those who
 * wrote it would stand; and the elements that text was put in, the first page of which stands for the type. Nothing,
 * where something is written in it.
 */
export function standingIn(
  document: LeanDocument,
  design: Design,
): { document: LeanDocument; running: Set<string> } | null {
  if (!document.sections.every((section) => isEmpty(section.blocks))) return null;
  // Its own names where it has elements, and else one for each of the outermost levels.
  const from = bare(design);
  const depths = Math.min(Math.max(1, levelsOf(design).length), from + 3);
  const sections = document.sections.length
    ? document.sections
    : Array.from({ length: depths }, (_, i) => element(i + 1));
  const has = sections.map(
    (section) => !section.made && !section.as && (section.depth ?? 1) > from,
  );
  const last = has.lastIndexOf(true);
  const kinds = kindsOf(design);
  const running = new Set<string>();
  const filled = sections.map((section, i) => {
    if (!has[i]) return section;
    if (section.element) running.add(section.element);
    const blocks = body(i === last ? MANY : FEW, kinds);
    if (beginsWithImage(design, levelsOf(design)[(section.depth ?? 1) - 1])) blocks.unshift(IMAGE);
    return { ...section, stamp: `${section.stamp}?`, blocks };
  });
  const [title, subtitle, name, affiliation, email, date] = [3, 5, 2, 3, 1, 2].map((many, i) =>
    unwritten(many, i * 2),
  );
  return {
    running,
    document: {
      ...document,
      sections: filled,
      title: document.title.length ? document.title : inline(title),
      subtitle: document.subtitle || subtitle,
      contributors: document.contributors.length
        ? document.contributors
        : [{ name, affiliation, email, role: 'author' }],
      date: document.date || date,
      ...(document.sections.length ? {} : { order: [{ sections: [0, filled.length] }] }),
      ...(document.boxed
        ? {
            boxed: document.boxed.map((section) =>
              isEmpty(section.blocks) ? { ...section, blocks: body(1, [ordinaryKind()]) } : section,
            ),
          }
        : {}),
    } as LeanDocument,
  };
}
