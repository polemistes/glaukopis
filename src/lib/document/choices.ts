/**
 * The choices of a document: *Page* with *A5* and *A4*. They are held with its type, each option a
 * piece of design (`Choice` in `$lib/api/templates`), and those that come with a type are of the same
 * sort as those that the writer makes. Plain functions over designs; what is written of them in a
 * document is `held-choices.ts`, and which of them is being changed `pages/choosing/changing.svelte.ts`.
 *
 * - **All options of a choice say the same paths**, so that one is laid over another. The types that come
 *   with Glaukopis say in each only what is otherwise than in the type, and are made whole as a document
 *   comes to hold them (`wholeChoices`).
 * - **An option is changed by changing the document**: what its whole design comes to before and after is
 *   compared, the option says what is after, and the others what was before (`changedOption`).
 * - **The option that a document has** is the one of which its design has all; none, where something of it
 *   was changed since.
 */

import type { Choice, ChoiceOption } from '$lib/api/templates';
import { has, t } from '$lib/i18n';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { newId } from '$lib/util/id';
import { fromStep } from '$lib/project/model/design-paths';
import {
  differing,
  isLeaf,
  isRecord,
  isSame,
  isWhole,
  laidOver,
  putAt,
  saidAll,
  takeAt,
  valueAt,
  type Said,
} from '$lib/project/model/laid';

// ---- what they are called ----

/** What a choice is called: by the writer, or by the words there are for it. */
export const choiceName = ({ id, name }: Choice): string =>
  name || (has(`type-choice-${id}`) ? t(`type-choice-${id}`) : id);

/** What an option of a choice is called. */
export const optionName = (choice: Choice, { id, name }: ChoiceOption): string =>
  name || (has(`type-choice-${choice.id}-${id}`) ? t(`type-choice-${choice.id}-${id}`) : id);

/** *Option 3*: a name that none of some others has. */
function unnamed(message: string, others: readonly string[]): string {
  const numbers = others.map((_, i) => others.length + 1 + i);
  const names = [...numbers, 2 * others.length + 1].map((number) => t(message, { number }));
  return names.find((name) => !others.includes(name)) ?? names[0];
}

// ---- an option and a design ----

/** Whether a design has all that a piece of one says: a null is had where nothing is there too. */
function holds(design: unknown, piece: unknown): boolean {
  if (isLeaf(piece)) return piece === null ? (design ?? null) === null : isSame(design, piece);
  return (
    isRecord(design) &&
    Object.entries(piece as Said).every(([name, value]) => holds(design[name], value))
  );
}

/** Whether a design has all of an option. */
export const isIn = (design: Said, option: ChoiceOption): boolean =>
  holds(design, option.design) &&
  (option.without ?? []).every((path) => (valueAt(design, path) ?? null) === null);

/** Whether it has it to the letter, where what is not said is told from what is said to be nothing. */
const isJust = (design: Said, { design: piece, without = [] }: ChoiceOption): boolean =>
  [...saidAll(piece)].every(([path, value]) => isSame(valueAt(design, path), value)) &&
  without.every((path) => valueAt(design, path) === undefined);

const saysSo = ({ design, without = [] }: ChoiceOption): number =>
  [...saidAll(design)].length + without.length;

/** The option of a choice that a design has: of several the one that says the most, and the first of those that say as much. */
export function optionIn(choice: Choice, design: Said): ChoiceOption | undefined {
  const all = choice.options.filter((option) => isIn(design, option));
  if (all.length < 2) return all[0];
  const just = all.filter((option) => isJust(design, option));
  const most = (of: ChoiceOption[]) => {
    const said = of.map(saysSo);
    return of[said.indexOf(Math.max(...said))];
  };
  return most(just.length ? just : all);
}

/** What all options of some choices say, also those that no design has now: whatever goes through a design for what it names goes through these too. */
export const optionDesigns = (choices: readonly Choice[] = []): Said[] =>
  choices.flatMap(({ options }) => options.map(({ design }) => design));

/** Every path that the options of a choice say something at. */
const pathsOf = (choice: Pick<Choice, 'options'>): string[] =>
  choice.options.flatMap(({ design, without = [] }) => [
    ...[...saidAll(design)].map(([path]) => path),
    ...without,
  ]);

/** Every path at which an option says something. */
export const pathsIn = (option: ChoiceOption): string[] => pathsOf({ options: [option] });

const BOX = /^(.*\/)?boxes\/[^/]+$/;
/** The box that something of a design is said within, by its path. */
const boxOver = (path: string): string | undefined => /^((.*\/)?boxes\/[^/]+)\//.exec(path)?.[1];

/**
 * A design with an option of a choice laid over it. Where the choice is not of whether there is a box, what is
 * said within that is passed over where the design has not the box, as one that was taken away.
 */
export function withOption(
  design: Said,
  choice: Pick<Choice, 'options'>,
  option: ChoiceOption,
): Said {
  const whole = new Set(pathsOf(choice).filter((path) => BOX.test(path)));
  const laid = structuredClone(option.design);
  for (const box of new Set(pathsIn(option).map(boxOver)))
    if (box && !whole.has(box) && valueAt(design, box) === null) takeAt(laid, box);
  const out = structuredClone(laidOver(design, laid)) as Said;
  for (const path of option.without ?? []) {
    takeAt(out, path);
    // A style of which nothing is said any more was made for another option.
    const [style] = /^styles\/[^/]+/.exec(path) ?? [];
    const left = style && valueAt(out, style);
    if (isRecord(left) && !Object.keys(left).length) takeAt(out, style!);
  }
  return out;
}

// ---- choices whose options all say the same ----

/** What a design has at a path, and where: nearer the outside where a box, say, on the way there is not there. */
function toldAt(design: Said, path: string): [path: string, value: unknown] {
  const steps = path.split('/');
  let at: unknown = design;
  for (let i = 0; i < steps.length; i++) {
    const over = steps.slice(0, i + 1).join('/');
    if (at !== undefined && !isRecord(at)) return [steps.slice(0, i).join('/'), at];
    at = (at as Said | undefined)?.[fromStep(steps[i])];
    if ((at ?? null) === null && isWhole(over)) return [over, at];
  }
  return [path, at];
}

/** An option that says of a design what stands at some paths. */
function optionOf(
  option: Pick<ChoiceOption, 'id' | 'name'>,
  whole: Said,
  paths: Iterable<string>,
): ChoiceOption {
  const told = new Map([...paths].map((path) => toldAt(whole, path)));
  const design: Said = {};
  const without: string[] = [];
  for (const path of [...told.keys()].sort()) {
    const value = told.get(path);
    const steps = path.split('/');
    // What is said of a box that is not there is that alone.
    const over = steps.slice(1).map((_, i) => steps.slice(0, i + 1).join('/'));
    if (over.some((one) => told.has(one) && !isRecord(told.get(one)))) continue;
    if (value === undefined) without.push(path);
    else putAt(design, path, value);
  }
  const { id, name } = option;
  return { id, ...(name ? { name } : {}), design, ...(without.length ? { without } : {}) };
}

/** A choice whose options say what some designs have, one for each, at all paths that any of them says or where they differ. */
function choiceOf(choice: Choice, wholes: readonly Said[], more: Iterable<string> = []): Choice {
  const paths = new Set([...pathsOf(choice), ...more]);
  for (const whole of wholes.slice(1))
    for (const path of differing(wholes[0], whole)) paths.add(path);
  return {
    ...choice,
    options: choice.options.map((option, i) => optionOf(option, wholes[i], paths)),
  };
}

/** The choices of a type with all that each option comes to in its design, so that all options of a choice say the same paths. */
export const wholeChoices = (choices: readonly Choice[], base: Said): Choice[] =>
  choices.map((choice) =>
    choiceOf(
      choice,
      choice.options.map(({ design, without = [] }) => {
        // Over the type's own design, where every box is that the option says something of.
        const out = laidOver(base, design) as Said;
        for (const path of without) takeAt(out, path);
        return out;
      }),
    ),
  );

/** A choice as it is once one of its options was changed, by the whole design before that and after; nothing where there is no such option. */
export function changedOption(choice: Choice, id: string, was: Said, now: Said): Choice | null {
  if (!choice.options.some((option) => option.id === id)) return null;
  const wholes = choice.options.map((option) =>
    option.id === id ? now : withOption(was, choice, option),
  );
  // What the options differ in otherwise is said already: only what was changed comes to it.
  const paths = [...pathsOf(choice), ...differing(was, now)];
  return {
    ...choice,
    options: choice.options.map((option, i) => optionOf(option, wholes[i], paths)),
  };
}

/** A new option of a choice: what a design is now, at all that the choice is of. */
export function optionAsNow(choice: Choice, whole: Said): ChoiceOption {
  const names = choice.options.map((option) => optionName(choice, option));
  const name = unnamed('choice-option-unnamed', names);
  return optionOf({ id: newId(), name }, whole, pathsOf(choice));
}

/** A new choice beside some others, with one option, which says nothing yet. */
export const choiceUnnamed = (beside: readonly Choice[]): Choice => ({
  id: newId(),
  name: unnamed('choice-unnamed', beside.map(choiceName)),
  options: [{ id: newId(), name: unnamed('choice-option-unnamed', []), design: {} }],
  own: true,
});

// ---- those of a type ----

/** What a type that is taken anew keeps of the choices that the writer made or changed in the document. */
export function keepingOwn(held: HeldType, before: HeldType | null | undefined): HeldType {
  const own = (before?.type.choices ?? []).filter((choice) => choice.own);
  if (!own.length) return held;
  const there = held.type.choices ?? [];
  const choices = [
    ...there.map((choice) => own.find(({ id }) => id === choice.id) ?? choice),
    ...own.filter(({ id }) => !there.some((choice) => choice.id === id)),
  ];
  return { ...held, type: { ...held.type, choices } };
}

/** Choices as a type is saved with them, in which none is more the writer's than another. */
export const savedChoices = (choices: readonly Choice[]): Choice[] =>
  choices.map(({ own: _own, ...choice }) => choice);
