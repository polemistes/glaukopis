/**
 * *Format* of a numbering: how its numbers look. It is said with the names that a design has for what is said of words
 * (`Look` in `crates/pages/src/read/settings.rs`), and lies over the style of the design that numbers have where they
 * stand: `number-text` in the text, and `number-margin` in a margin and above. What is as that has it is not said.
 */

import type { Numbering, NumberPosition } from '$lib/api/numberings';
import { isRecord, isSame } from '$lib/document/laid';
import { designReader } from '$lib/document/levels';
import type { Project } from '$lib/project/model/project.svelte';
import type { Change } from './settings';

type Look = Readonly<Record<string, unknown>>;

/** The styles, as the plain design has them: what holds until the design of the document says otherwise. */
const STYLES = {
  'number-margin': { scale: 0.8 },
  'number-text': { scale: 0.65, raise: 0.5 },
} as const;
/** What a style that says nothing comes to. */
const USUAL: Look = {
  ...{ scale: 1, weight: 400, italic: false, caps: 'none', raise: 0, align: 'start', after: 0 },
};
/** So heavy is bold, and from so heavy on something is. */
const BOLD = 700;
const BOLD_FROM = 600;
/** So high is a number that is raised, in parts of its size. */
const RAISED = 0.5;
/** The size of a text of which nothing is known, in points. */
const TEXT = 10.5;

/** What lies under the look of a numbering. */
export interface Under {
  style: Look;
  /** The size of the running text, in points. */
  text: number;
  /** The fonts and the colours of the document, by their names. */
  fonts: Readonly<Record<string, string>>;
  colours: Readonly<Record<string, string>>;
}

const wordsIn = (value: unknown): Record<string, string> =>
  Object.fromEntries(
    Object.entries(isRecord(value) ? value : {}).filter(
      (one): one is [string, string] => typeof one[1] === 'string',
    ),
  );

/** What the design of a document has for the numbers that stand at a position. Reactive, as the design is. */
export function underOf(project: Project, at: string, position: NumberPosition): Under {
  const read = designReader(project, at);
  const name = position === 'text' ? 'number-text' : 'number-margin';
  const said = read(`styles/${name}`);
  const size = read('styles/text/size');
  return {
    style: isRecord(said) ? said : STYLES[name],
    text: typeof size === 'number' && size > 0 ? size : TEXT,
    fonts: wordsIn(read('fonts')),
    colours: wordsIn(read('colours')),
  };
}

export type SizeOf = 'text' | 'points';

export interface LookTold {
  /** The font and the colour of its own; nothing where they are those of the text. */
  font: string | null;
  colour: string | null;
  /** In per cent of the text, or in points. */
  size: number;
  sizeOf: SizeOf;
  bold: boolean;
  italic: boolean;
  smallCaps: boolean;
  raised: boolean;
  /** Of one that stands above: where on the line, and the room under it, in points. */
  align: string;
  after: number;
}

const short = (n: number, decimals: number) => Number(n.toFixed(decimals));
const number = (value: unknown): number => (typeof value === 'number' ? value : 0);
const words = (value: unknown): string | null =>
  typeof value === 'string' && value ? value : null;

/** How the numbers of a numbering look, with what lies under. */
export function lookTold({ look = {} }: Pick<Numbering, 'look'>, { style }: Under): LookTold {
  const all: Look = { ...USUAL, ...style, ...look };
  // The nearest of the two that is said is the one that holds.
  const inPoints = [look, style].find((one) => 'size' in one || 'scale' in one);
  const sizeOf = inPoints && 'size' in inPoints ? 'points' : 'text';
  return {
    font: words(all.font),
    colour: words(all.colour),
    size: sizeOf === 'points' ? number(all.size) : short(number(all.scale) * 100, 1),
    sizeOf,
    bold: number(all.weight) >= BOLD_FROM,
    italic: all.italic === true,
    smallCaps: all.caps === 'small',
    raised: number(all.raise) > 0,
    align: String(all.align),
    after: number(all.after),
  };
}

/** Says something of the look: what is nothing, and what is as it is without a word, is said no more. */
export function lookChanged(
  { look = {} }: Pick<Numbering, 'look'>,
  { style }: Under,
  said: Look,
): Change {
  const next: Record<string, unknown> = { ...look, ...said };
  // One of them ends the other.
  if ('size' in said) delete next.scale;
  if ('scale' in said) delete next.size;
  const under: Look = { ...USUAL, ...style };
  const isPoints = 'size' in style;
  for (const [name, value] of Object.entries(next)) {
    const holds = name in under && isSame(value, under[name]) && !(name === 'scale' && isPoints);
    if (value === undefined || value === null || holds) delete next[name];
  }
  return { look: Object.keys(next).length ? next : undefined };
}

/** The size as it is written, in per cent of the text or in points; with nothing it is as the style has it. */
export const sizeSaid = (size: number | null, of: SizeOf): Look =>
  of === 'points'
    ? { size: size ?? undefined }
    : { scale: size === null ? undefined : short(size / 100, 4) };

/** The same size, said in the other of the two. */
export const sizeIn = (told: Pick<LookTold, 'size' | 'sizeOf'>, of: SizeOf, text: number): Look =>
  of === told.sizeOf
    ? sizeSaid(told.size, of)
    : of === 'points'
      ? { size: short((told.size / 100) * text, 1) }
      : { scale: short(told.size / text, 2) };

export const boldSaid = (on: boolean): Look => ({ weight: on ? BOLD : 400 });
export const raisedSaid = (on: boolean): Look => ({ raise: on ? RAISED : 0 });
export const smallCapsSaid = (on: boolean): Look => ({ caps: on ? 'small' : 'none' });
