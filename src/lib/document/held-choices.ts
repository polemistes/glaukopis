/**
 * The choices that a document holds with its type (`choices.ts`), and what is written of them: a choice and
 * an option made, called something, changed or taken away; and an option chosen, which is laid into the
 * design that the document holds, as one is that is taken when the type is chosen, while what the document
 * says otherwise there goes.
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { DesignChanges } from '$lib/api/pages';
import type { Choice, ChoiceOption } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import type { Project } from '$lib/project/model/project.svelte';
import { takeBrought } from './boxes';
import { choiceUnnamed, optionAsNow, pathsIn, withOption } from './choices';
import { heldAt, holderOf } from './documents.svelte';
import { isSame, valueAt, withChanges, type Said } from '$lib/project/model/laid';

/** The whole design of a document as its type and all that is said of its pages have it. */
export function designNow(project: Project, at: string): Said {
  const held = heldAt(project, at);
  return withChanges(
    (held?.design ?? {}) as Said,
    project.designSaid(holderOf(project, at).holder),
  );
}

export const choicesOf = (project: Project, at: string): readonly Choice[] =>
  heldAt(project, at)?.type.choices ?? [];

/** Has a document hold other choices than it has: part of the change of the caller's. */
export function sayChoices(project: Project, at: string, choices: readonly Choice[]) {
  const held = heldAt(project, at);
  if (!held) return;
  const { choices: _was, ...type } = held.type;
  const next = { ...type, ...(choices.length ? { choices: [...choices] } : {}) };
  project.holdType(holderOf(project, at).holder, { ...held, type: next }, true);
}

/** Has one of them be another, or none: the writer's own from then on. */
export function sayChoice(project: Project, at: string, id: string, next: Choice | null) {
  sayChoices(
    project,
    at,
    choicesOf(project, at).flatMap((one) =>
      one.id !== id ? [one] : next ? [{ ...next, own: true }] : [],
    ),
  );
}

/** *New choice*, whose one option is the document as it is. Gives its id. */
export function newChoice(project: Project, at: string): string | null {
  if (!heldAt(project, at)) return null;
  const all = choicesOf(project, at);
  const choice = choiceUnnamed(all);
  sayChoices(project, at, [...all, choice]);
  return choice.id;
}

/** *New option* of a choice: the document as it is now, until the option is changed. Gives its id. */
export function newOption(project: Project, at: string, id: string): string | null {
  const choice = choicesOf(project, at).find((one) => one.id === id);
  if (!choice) return null;
  const option = optionAsNow(choice, designNow(project, at));
  sayChoice(project, at, id, { ...choice, options: [...choice.options, option] });
  return option.id;
}

/**
 * Chooses an option of a choice in a document: it is laid into the design that the document holds, what
 * the document says otherwise goes where the option says something, and the elements that boxes show come
 * and go with them (`boxes.ts`).
 */
export function takeOption(
  project: Project,
  at: string,
  choice: Pick<Choice, 'options'>,
  option: ChoiceOption,
) {
  const { holder } = holderOf(project, at);
  const before = heldAt(project, at);
  if (!before) return;
  const design = (before.design ?? {}) as Said;
  const said = project.designSaid(holder);
  const whole = withOption(withChanges(design, said), choice, option);
  const held: HeldType = { ...before, design: withOption(design, choice, option) };
  const touched = pathsIn(option);
  const isTouched = (key: string) =>
    touched.some(
      (path) => path === key || path.startsWith(`${key}/`) || key.startsWith(`${path}/`),
    );
  const changes: DesignChanges = {};
  for (const key of Object.keys(said).filter(isTouched)) {
    const value = valueAt(whole, key);
    changes[key] = isSame(value, valueAt(held.design, key)) ? undefined : (value ?? null);
  }
  project.transact(() => {
    project.holdType(holder, held, true);
    project.sayDesign(holder, changes);
    takeBrought(project, holder, held, before);
  });
}
