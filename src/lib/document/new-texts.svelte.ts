/**
 * Where what is new in a box goes: the element that the writer has said, by *New texts in* or *New texts here*, and else one
 * that they are asked for, the first time that something is made for a box (`pages/boxes/NewTextsAsked.svelte`).
 *
 * Whoever makes something for a box asks first (`asksFirst`, `placed`), and goes on once the place is said. The place is
 * written in the change that makes the thing (`under`), so that the two are one step of undo; nothing is written where the
 * writer gives up.
 */

import type { Project } from '$lib/project/model/project.svelte';
import { newTextsIn, placeForNew, type Place } from './boxes';

/** What the writer answered, with what they typed on meanwhile; nothing where they gave up. */
type Answered = (place: Place | null, typed?: string) => void;

export class NewTexts {
  readonly #project: Project;
  readonly #at: string;
  /** What was answered, until something is made there. */
  #place: Place | null = null;
  /** The question, while it is asked: called with the answer. */
  asked = $state.raw<Answered | null>(null);

  constructor(project: Project, at: string) {
    this.#project = project;
    this.#at = at;
  }

  /** Whether it is said where something new goes. */
  get isSaid(): boolean {
    return !!this.#place || !!newTextsIn(this.#project, this.#at);
  }

  /**
   * Asks for the place, where none is said, and does something once it is: with what was typed while it was asked, which
   * goes on from what was typed before. Whether it is asked.
   */
  asksFirst(then: (typed: string) => void): boolean {
    if (this.isSaid) return false;
    this.asked?.(null);
    this.asked = (place, typed = '') => {
      this.asked = null;
      if (!place) return;
      this.#place = place;
      then(typed);
      this.#place = null;
    };
    return true;
  }

  /** The same for who can wait: whether something can be made. The place that was answered holds until it is. */
  placed(): Promise<boolean> {
    if (this.isSaid) return Promise.resolve(true);
    this.asked?.(null);
    return new Promise((done) => {
      this.asked = (place) => {
        this.asked = null;
        this.#place = place;
        done(!!place);
      };
    });
  }

  /** The element that something new goes in, which is said, and made where it is a new one, as part of the change that makes the thing. */
  under(): string {
    const id = placeForNew(this.#project, this.#at, this.#place ?? undefined);
    this.#place = null;
    return id;
  }
}
