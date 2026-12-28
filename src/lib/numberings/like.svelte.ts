/** *Make numbers of all like this…*: what is asked for, which `LikeThisDialog.svelte` shows, once in the window. */

import type { TextOf } from './places';
import type { Like, Typed } from './typed';

export interface LikeAsked extends TextOf {
  like: Like;
  /** The one that was selected. */
  typed: Typed;
}

class LikeThis {
  asked = $state.raw<LikeAsked | null>(null);
}

export const likeThis = new LikeThis();

export const askLike = (asked: LikeAsked) => void (likeThis.asked = asked);
