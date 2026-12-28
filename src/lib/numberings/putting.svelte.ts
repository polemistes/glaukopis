/**
 * Numbers put at places in the text. The next number at a place that is given (`nextPlace`), as by *Number* in the menu
 * *Insert*; and *Place numbers*, a mode turned on for one numbering: while it is on, each press in the text puts the next
 * number at the letter that is pressed, and what is then typed takes its place. Backspace takes away what was typed, and
 * then the number, and Escape ends it.
 *
 * It knows a place in the text as the pages know it (`Spot`), and nothing of where that is pressed: an editor asks it
 * (`editor/place-numbers.svelte.ts`), and so can the pages.
 */

import type { Numbering } from '$lib/api/numberings';
import type { Spot } from '$lib/api/pages';
import { documents } from '$lib/document/documents.svelte';
import { placesIn } from '$lib/project/model/in-lines';
import {
  holding,
  keyOf,
  numberingsReaching,
  type Reached,
} from '$lib/project/model/numberings-reach';
import type { Reaching } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import { menuState } from '$lib/ui/menu.svelte';
import { namesAt, ownerIn } from './changing';
import { labelAfter, numbersOfTexts } from './counted.svelte';
import { nameOf } from './names';

/** The numberings that hold in the text of an element, in the document of another: also where that is not printed there. */
export function numberingsAt(project: Project, at: string, element: string): Reached[] {
  const counted = numbersOfTexts(project, at).texts.get(element)?.reached;
  const all =
    counted ??
    numberingsReaching(project, element, documents.shownAt(project, at)?.numberings ?? []);
  return holding(all);
}

/** Those of them whose numbers are put at places by hand. */
export const placingsAt = (project: Project, at: string, element: string): Reached[] =>
  numberingsAt(project, at, element).filter(({ of }) => of.numbers === 'places');

/** Does what is undone as one, however long it takes. */
export function asOneStep<T>(project: Project, change: () => T): T {
  project.checkpoint();
  const undo = project.undoManager;
  const before = undo.captureTimeout;
  undo.captureTimeout = Infinity;
  try {
    return change();
  } finally {
    undo.captureTimeout = before;
    project.checkpoint();
  }
}

/**
 * Puts the next number at a place, of the numbering given, or of the one of places that holds there. Where none does, the
 * document is given one, *Places*, so that the numbers go on in the next element. Gives which it was; nothing where several hold there and none is given, or where no number can
 * stand.
 */
export function nextPlace(project: Project, at: string, spot: Spot, of?: Reached): Reached | null {
  const { element } = spot;
  if (!element || !project.takesPlace(spot)) return null;
  const there = placingsAt(project, at, element);
  if (!of && there.length > 1) return null;
  return asOneStep(project, () => {
    const which = of ?? there[0] ?? placingMade(project, ownerIn(project, at, element));
    return which && project.putPlace(spot, which.of.id) ? which : null;
  });
}

/** Gives an element a numbering of places. */
export function placingMade(
  project: Project,
  element: string,
  draft: Parameters<Project['addNumbering']>[1] = { numbers: 'places' },
): Reached | null {
  const id = project.addNumbering(element, draft);
  return id ? { of: { ...draft, id }, at: element, off: false } : null;
}

class Putting {
  #in = $state.raw<{
    project: Project;
    at: string;
    reached: Reached;
    element: string;
  } | null>(null);
  /** The number that was put last, for as long as what is typed is for that. */
  #last = $state.raw<Spot | null>(null);
  #typed = '';

  /** The numbering whose numbers are being put. */
  get on(): Reached | null {
    return this.#in?.reached ?? null;
  }

  /** What that is called, as the list of the element has it that it was turned on in. */
  get name(): string {
    const there = this.#in;
    if (!there) return '';
    const { of } = there.reached;
    return namesAt(there.project, there.at, there.element).get(of.id) ?? nameOf(of);
  }

  /** Whether that is so in a project. */
  isOn = (project: Project | null | undefined): boolean =>
    !!project && this.#in?.project === project;

  /** Turns it on for a numbering, in the text of an element. */
  begin(project: Project, at: string, reached: Reached, element = reached.at ?? at) {
    this.end();
    this.#in = { project, at, reached, element };
    window.addEventListener('keydown', this.#keys, true);
    document.documentElement.dataset.putting = '';
  }

  end() {
    this.#in = null;
    this.#last = null;
    window.removeEventListener('keydown', this.#keys, true);
    delete document.documentElement.dataset.putting;
  }

  /**
   * Puts the next number at a place in the text. One of the same numbering that stands there already is the one that is
   * then typed for. Whether the press was for that: not where the numbering does not hold, or no number can stand.
   */
  press(spot: Spot): boolean {
    const there = this.#in;
    const { element } = spot;
    if (!there || !element) return false;
    const { project, at, reached } = there;
    const { id } = reached.of;
    const isMeant = (one: Reached) => keyOf(one) === keyOf(reached);
    if (!placingsAt(project, at, element).some(isMeant)) return false;
    const standing = placesIn(project.blocksOf(element)).find(
      (one) =>
        one.place.numbering === id &&
        sameWay(one.steps, spot.steps) &&
        (one.at === spot.at || one.at === spot.at - 1),
    );
    this.#typed = '';
    if (standing) {
      this.#last = { ...spot, at: standing.at };
      return true;
    }
    project.checkpoint();
    if (!project.putPlace(spot, id)) return false;
    // Where a line begins it stands after the mark of that.
    const put = placesIn(project.blocksOf(element)).find(
      (one) =>
        one.place.numbering === id &&
        sameWay(one.steps, spot.steps) &&
        (one.at === spot.at || one.at === spot.at + 1),
    );
    this.#last = put ? { ...spot, at: put.at } : spot;
    return true;
  }

  /**
   * The number that the next press puts, where that is right after the one that was put last; or else after the last there is of
   * the numbering, or of the one that it begins again at.
   */
  get next(): string {
    const there = this.#in;
    if (!there) return '';
    const { project, at, reached } = there;
    const { numberings, texts } = numbersOfTexts(project, at);
    const found = numberings.findIndex((one) => keyOf(one) === keyOf(reached));
    const n = found < 0 ? numberings.length : found;
    const { of } = numberings[n] ?? reached;
    const last = this.#last;
    const after = last?.element && texts.has(last.element) ? last : this.#lastOf(n, of);
    // What a page has before it is not known here: it is told as the first of its form then.
    const first = () => labelAfter(project, at, { n, of: { ...of, again: undefined } }, null);
    return labelAfter(project, at, { n, of }, after) ?? first() ?? '';
  }

  /** Where the last number stands of a numbering, or of the one that it begins again at, in the texts that it holds in. */
  #lastOf(n: number, { again }: Numbering): Spot | null {
    const { project, at } = this.#in!;
    for (const [element, { reaching, numbers }] of [
      ...numbersOfTexts(project, at).texts,
    ].reverse()) {
      if (!reaching.some((one) => one.n === n)) continue;
      const isMeant = ({ of, n: its }: Reaching) =>
        its === n || (typeof again === 'object' && of.id === again.at);
      const meant = new Set(reaching.filter(isMeant).map((one) => one.n));
      const last = numbers.findLast((one) => meant.has(one.n) && one.label !== null);
      if (last) return { ...last.spot, element };
    }
    return null;
  }

  /** What is typed is for the number that was put last, and goes nowhere else. */
  #keys = (event: KeyboardEvent) => {
    const { key, ctrlKey, metaKey, altKey } = event;
    const target = event.target instanceof Element ? event.target : null;
    if (menuState.current || target?.closest('input, textarea, select, dialog, [role="dialog"]'))
      return;
    const isAlt = altKey && !event.getModifierState('AltGraph');
    const isLetter = key.length === 1 && !ctrlKey && !metaKey && !isAlt;
    if (key === 'Escape') this.end();
    else if (key === 'Backspace') this.#back();
    else if (key === 'Enter') this.#last = null;
    else if (isLetter) this.#type(this.#typed + key);
    else {
      // Once something is undone it is not known where the number stands.
      if ((ctrlKey || metaKey) && /^[zy]$/i.test(key)) this.#last = null;
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  #type(typed: string) {
    const there = this.#in;
    if (!there || !this.#last) return;
    this.#typed = typed;
    there.project.sayNumber(this.#last, there.reached.of, { number: typed.trim() || undefined });
  }

  #back() {
    const there = this.#in;
    if (!there || !this.#last) return;
    if (this.#typed) return this.#type(this.#typed.slice(0, -1));
    there.project.takePlace(this.#last, there.reached.of.id);
    there.project.checkpoint();
    this.#last = null;
  }
}

/** *Place numbers*, once in the window. */
export const putting = new Putting();
