/**
 * *Mirror on facing pages*. A box stands from the spine, so on two pages that face each other it stands
 * mirrored. One that is to stand at the same place on every page is said to stand elsewhere at the left of
 * the spine (`pages/<design>/left/boxes/<name>`): as far from there as brings it to where it is at the
 * right. Where it is moved or made wider on a page at one side, the other is said anew with it. Plain
 * functions, tested on their own.
 */

import type { PageMap } from '$lib/api/pages';
import { asStep, fromStep } from '$lib/document/design-paths';
import { designOf, sayDesignIn } from '$lib/document/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { boxSaidAt, boxSaidIn, pagesSaid } from './in-design';

/** How far a box is from the sides that it stands from; nothing of one that it is not said to stand from. */
export interface Across {
  inner?: number;
  outer?: number;
}

/** The page across, in points: how wide it is, and its margins; none where the box stands from its edges. */
export interface Sheet {
  width: number;
  margins?: { inner: number; outer: number };
}

export const sheetOf = (
  { margins }: Pick<PageMap, 'margins'>,
  { width }: { width: number },
): Sheet => ({
  width,
  ...(margins ? { margins: { inner: margins.inner, outer: margins.outer } } : {}),
});

/** The settings that say where a box stands across its page. */
const PLACE = ['inner', 'outer'] as const;
/** What else its place at the other side follows from. */
const ALSO = ['width', 'from'] as const;

const round = (points: number) => Math.round(points * 1e4) / 1e4;

/**
 * What a box says at the other side of the spine to stand at the same place there, where it says this at
 * the one; the same way about, whichever of the two it is. `width` is how wide the box is, and `isSaid`
 * whether that is said, or follows from both its sides.
 */
export function sameAcross(
  { inner, outer }: Across,
  { width: page, margins }: Sheet,
  width: number,
  isSaid: boolean,
): Across {
  const { inner: spine, outer: edge } = margins ?? { inner: 0, outer: 0 };
  if (inner !== undefined && outer !== undefined && !isSaid)
    return { inner: round(edge + outer - spine), outer: round(spine + inner - edge) };
  if (inner === undefined && outer !== undefined)
    return { outer: round(page - 2 * edge - outer - width) };
  // What only its width is said of stands at the spine.
  return { inner: round(page - 2 * spine - (inner ?? 0) - width) };
}

const boxAt = (design: string, name: string, left: boolean) =>
  `pages/${asStep(design)}/${left ? 'left/' : ''}boxes/${asStep(name)}`;

const acrossOf = (said: Record<string, unknown> | null): Across => {
  const { inner, outer } = said ?? {};
  return {
    ...(typeof inner === 'number' ? { inner } : {}),
    ...(typeof outer === 'number' ? { outer } : {}),
  };
};

/** What the type itself says of where a box stands at the left of the spine; nothing where it says nothing. */
function typedAtLeft(project: Project, at: string, design: string, name: string): Across | null {
  const typed = (designOf(project, at).design ?? {}) as { pages?: Record<string, unknown> };
  const said = boxSaidAt(typed.pages ?? {}, design, name, true);
  return said && PLACE.some((side) => side in said) ? acrossOf(said) : null;
}

/** Whether a box of a design is said to stand elsewhere at the left of the spine. */
export function isElsewhereAtLeft(
  project: Project,
  at: string,
  design: string,
  name: string,
): boolean {
  const said = boxSaidAt(pagesSaid(project, at), design, name, true);
  if (!said || !PLACE.some((side) => side in said)) return false;
  if (!typedAtLeft(project, at, design, name)) return true;
  // Over what the type says there, what it says for both sides is said again.
  const [left, both] = [true, false].map((is) =>
    acrossOf(boxSaidIn(project, at, design, name, is)),
  );
  return PLACE.some((side) => left[side] !== both[side]);
}

/** Where a box is to be at the other side for what its design says at one of them. */
function otherSide(
  project: Project,
  at: string,
  design: string,
  name: string,
  left: boolean,
  sheet: Sheet,
  width: number,
): Across {
  const said = boxSaidIn(project, at, design, name, left);
  const own = typeof said?.width === 'number' ? said.width : null;
  const { margins, ...page } = sheet;
  const from = said?.from === 'page' ? page : { ...page, margins };
  return sameAcross(acrossOf(said), from, own ?? width, own !== null);
}

/**
 * What is said at the left of the spine for a box to stand mirrored, or at the same place, in the order of
 * its names (`inner`, `outer`): what is not given is said no more. Where the type itself has it elsewhere
 * there, mirrored is what it says for both sides.
 */
export function mirrorSaid(
  project: Project,
  at: string,
  design: string,
  name: string,
  mirrored: boolean,
  sheet: Sheet,
  width: number,
): readonly unknown[] {
  if (!mirrored) {
    const { inner, outer } = otherSide(project, at, design, name, false, sheet, width);
    return [inner, outer];
  }
  const typed = typedAtLeft(project, at, design, name);
  const both = acrossOf(boxSaidIn(project, at, design, name));
  return PLACE.map((side) => (typed && side in typed ? (both[side] ?? null) : undefined));
}

/**
 * After something was said in the design, by its paths: where that was of the place of a box that stands at the
 * same place on every page, its other side is said anew. Part of the same step of undo.
 */
export function keepInPlace(
  project: Project,
  at: string,
  changes: Readonly<Record<string, unknown>>,
  sheet: Sheet,
  width: number,
) {
  const places = Object.keys(changes).flatMap((path) => {
    const steps = path.split('/').map(fromStep);
    const left = steps[2] === 'left';
    const [pages, design, ...rest] = left ? [...steps.slice(0, 2), ...steps.slice(3)] : steps;
    const [boxes, name, setting, ...more] = rest;
    const is = pages === 'pages' && boxes === 'boxes' && !more.length;
    const of = [...PLACE, ...ALSO] as readonly (string | undefined)[];
    return is && of.includes(setting) ? [{ design, name, left, setting }] : [];
  });
  const [one] = places;
  if (!one || !isElsewhereAtLeft(project, at, one.design, one.name)) return;
  // What was said of both sides holds where the place at the left was not given with it.
  const left = places.some((place) => place.left && place.setting !== 'width');
  const { design, name } = one;
  const { inner, outer } = otherSide(project, at, design, name, left, sheet, width);
  const other = boxAt(design, name, !left);
  sayDesignIn(project, at, { [`${other}/inner`]: inner, [`${other}/outer`]: outer });
}
