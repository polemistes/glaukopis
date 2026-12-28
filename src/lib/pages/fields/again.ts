/**
 * What is written or chosen in a field goes for more than what it shows the value of, where that is one of all boxes of a
 * text. Then it is told also where it is what stands there already, since the others have another; else that says nothing
 * new, and is not told. The row of a setting says which it is, and the fields in it ask.
 */

import { getContext, setContext } from 'svelte';

const KEY = Symbol('again');

/** Says, as a row is made, whether what is said in its fields goes for more than the one that they show. */
export const goesForMore = (is: () => boolean) => void setContext(KEY, is);

/** Asks it, as a field is made: whether what stands there already is told as it is written or chosen once more. */
export const toldAgain = (): (() => boolean) =>
  getContext<(() => boolean) | undefined>(KEY) ?? (() => false);
