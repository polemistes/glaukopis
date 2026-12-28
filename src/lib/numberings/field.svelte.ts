/**
 * Another number typed in the place of one, in the text and on the pages: a small field over the number that was pressed
 * (`NumberField.svelte`, once in each window). Enter says what is written, an empty field lets go of what was typed before, and
 * Escape leaves it.
 */

import type { Project } from '$lib/project/model/project.svelte';
import type { NumberAt } from '$lib/project/model/numberings';
import type { RectLike } from '$lib/ui/floating';
import { isFixed, numberingOf, spotOf } from './numbers';

export interface NumberTyped {
  project: Project;
  /** The element whose document it is a number of. */
  at: string;
  /** The element whose text it is in. */
  element: string;
  number: NumberAt;
  /**
   * Where the number is seen, in the window. The field is left where that is scrolled; but where it is asked for, the field
   * goes along with it, and is left once it is seen no more.
   */
  rect: RectLike | (() => RectLike | null);
}

class NumberField {
  /** The number that the field is over. */
  asked = $state.raw<NumberTyped | null>(null);
}

export const numberField = new NumberField();

/** Opens the field over a number, in which another is typed. Not over one of which nothing can be said by hand. */
export function typeNumber(ask: NumberTyped) {
  if (!isFixed(ask.number)) numberField.asked = ask;
}

/** Says what was typed in the field: nothing where it is the number that stands there. */
export function sayTyped({ project, at, element, number }: NumberTyped, typed: string) {
  const of = numberingOf(project, at, number)?.of;
  const said = typed.trim();
  if (!of || said === (number.label ?? '')) return;
  const spot = spotOf({ element, number });
  project.checkpoint();
  if (!said) project.sayNumber(spot, of, { number: undefined });
  else
    project.sayNumber(spot, of, {
      number: said,
      // It has a number of its own now, which is printed, also where it was counted with the one before or by none.
      joined: undefined,
      shown: undefined,
      counted: (number.usually?.counted ?? true) ? undefined : true,
    });
  project.checkpoint();
}
