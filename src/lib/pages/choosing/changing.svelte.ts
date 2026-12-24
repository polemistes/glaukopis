/**
 * The choices of a document as the panel beside the pages has them, and the option of one that is being
 * changed: from the pencil at it until *Done*, all that is said of the whole is said of that option alone.
 * Meanwhile the document is changed as it always is; *Done* compares what its design was with what it is
 * (`changedOption` in `document/choices.ts`).
 *
 * What is drawn on a page is said in the design while an option is changed, for all pages that are made as
 * that one (`optionChanged`, read by `drawn-boxes.ts`): what is said of a page alone is of no option.
 *
 * One for each view of the pages, which ends what is being changed as it goes (`stop`).
 */

import { SvelteSet } from 'svelte/reactivity';
import type { Choice, ChoiceOption } from '$lib/api/templates';
import { changedOption, optionIn, optionName } from '$lib/document/choices';
import {
  choicesOf,
  designNow,
  newChoice,
  newOption,
  sayChoice,
  takeOption,
} from '$lib/document/held-choices';
import type { Said } from '$lib/document/laid';
import type { Project } from '$lib/project/model/project.svelte';

/** The documents of which an option is being changed: followed by what reads it, where a view of the pages is there. */
const changed = new WeakMap<Project, SvelteSet<string>>();
/** Whether an option of the document is being changed, in any view of its pages. */
export const optionChanged = (project: Project, at: string): boolean =>
  !!changed.get(project)?.has(at);

interface Underway {
  choice: string;
  option: string;
  /** The whole design as it was when it began. */
  was: Said;
}

export class Changing {
  readonly project: Project;
  readonly at: string;
  #underway = $state.raw<Underway | null>(null);
  /** The choices that are open to be changed, by their ids. */
  readonly opened = new SvelteSet<string>();

  constructor(project: Project, at: string) {
    this.project = project;
    this.at = at;
    if (!changed.has(project)) changed.set(project, new SvelteSet());
  }

  /** What is said of the pages, in few signs: what is worked out of the design is so only where that is another. */
  readonly #said = $derived.by(() => JSON.stringify(this.project.designSaid(this.at)));
  readonly #design = $derived.by((): Said => {
    void this.#said;
    return designNow(this.project, this.at);
  });

  readonly all = $derived.by((): readonly Choice[] => choicesOf(this.project, this.at));
  /** The option that is being changed, with its choice; nothing where none is, or it is there no more. */
  readonly now = $derived.by((): { choice: Choice; option: ChoiceOption } | null => {
    const under = this.#underway;
    const choice = under && this.all.find(({ id }) => id === under.choice);
    const option = choice && choice.options.find(({ id }) => id === under.option);
    return option ? { choice, option } : null;
  });

  /** The option that the document has, or that is being changed; nothing where something of it was changed since. */
  optionOf(choice: Choice): ChoiceOption | undefined {
    return this.now?.choice.id === choice.id ? this.now.option : optionIn(choice, this.#design);
  }

  /** What the document has of each choice, in a few words. */
  readonly told = $derived.by(() =>
    this.all
      .flatMap((choice) => {
        const option = this.optionOf(choice);
        return option ? [optionName(choice, option)] : [];
      })
      .join(', '),
  );

  /** A change that is one step of undo. */
  #step(change: () => void) {
    const { project } = this;
    project.checkpoint();
    project.transact(change);
    project.checkpoint();
  }

  // ---- what is done ----

  /** Chooses an option. Where another of the same choice is being changed, that is done first. */
  choose(choice: string, option: string) {
    if (this.now?.choice.id === choice) this.done();
    const of = this.all.find(({ id }) => id === choice);
    const to = of?.options.find(({ id }) => id === option);
    if (of && to) this.#step(() => takeOption(this.project, this.at, of, to));
  }

  /** *New choice*, which is open to be called something. */
  make() {
    let id: string | null = null;
    this.#step(() => (id = newChoice(this.project, this.at)));
    if (id) this.opened.add(id);
  }

  makeOption(choice: string) {
    this.#step(() => newOption(this.project, this.at, choice));
  }

  /** Has a choice be another, or none. */
  #say(choice: string, next: (now: Choice) => Choice | null) {
    const now = this.all.find(({ id }) => id === choice);
    if (now) this.#step(() => sayChoice(this.project, this.at, choice, next(now)));
  }

  /** Calls a choice something; whether it could be: not nothing. */
  call(choice: string, written: string): boolean {
    const name = written.trim();
    if (!name) return false;
    this.#say(choice, (now) => ({ ...now, name }));
    return true;
  }

  callOption(choice: string, option: string, written: string): boolean {
    const name = written.trim();
    if (!name) return false;
    this.#say(choice, (now) => ({
      ...now,
      options: now.options.map((one) => (one.id === option ? { ...one, name } : one)),
    }));
    return true;
  }

  /** Takes a choice away, and an option of one: the document stays as it is. */
  remove(choice: string) {
    if (this.now?.choice.id === choice) this.#end();
    this.#say(choice, () => null);
    this.opened.delete(choice);
  }

  removeOption(choice: string, option: string) {
    if (this.now?.option.id === option) this.#end();
    this.#say(choice, (now) => ({
      ...now,
      options: now.options.filter(({ id }) => id !== option),
    }));
  }

  // ---- an option changed ----

  /** Begins to change an option, which the document then has. */
  begin(choice: string, option: string) {
    this.done();
    const of = this.all.find(({ id }) => id === choice);
    if (!of?.options.some(({ id }) => id === option)) return;
    if (this.optionOf(of)?.id !== option) this.choose(choice, option);
    this.#underway = { choice, option, was: designNow(this.project, this.at) };
    changed.get(this.project)!.add(this.at);
  }

  /** *Done*: the option says what was changed, and the others what was there before. One step of undo. */
  done() {
    const under = this.#underway;
    const { now, project, at } = this;
    this.#end();
    if (!under || !now || project.closed) return;
    const next = changedOption(now.choice, under.option, under.was, designNow(project, at));
    if (next) this.#step(() => sayChoice(project, at, under.choice, next));
  }

  #end() {
    this.#underway = null;
    changed.get(this.project)?.delete(this.at);
  }

  /** The view goes. */
  stop() {
    this.done();
  }
}
