/**
 * What was copied or cut of the pages, to be put on them again: boxes, one or several, an image, a
 * table or an equation of a text, or a page. It is held for the whole window, so that it can be put on
 * the pages of another document, and holds nothing of the document it came from: texts are carried as
 * elements that another document can take (`projects/portable.ts`). An image that was copied elsewhere is held here
 * too, once it is pasted (`outside.ts`).
 */

import { filesCopied } from '$lib/api/clipboard';
import type { BoxSaid, CarriesSaid } from '$lib/api/pages';
import type { Portable } from '$lib/projects/portable';
import type { Project } from '$lib/project/model/project.svelte';
import type { SaidWithin } from '$lib/project/model/things-said';
import type { Rect } from '../drawn-boxes';

/** The text that a box had. */
export interface TextHeld {
  /** The element, where it came from. */
  id: string;
  portable: Portable;
  /** All of it stood in that box: a copy of the box has a copy of it. Else it goes on in the copy. */
  whole: boolean;
  /** It is in more boxes than this one, and goes on from it, or would: also in one that it does not come to yet. */
  goesOn: boolean;
}

/** A box: all that was said of it but where it stood and what it contained. */
export interface BoxHeld {
  is: 'box';
  said: BoxSaid;
  rect: Rect;
  /** Its height was said, or follows from more than what was in it. */
  high: boolean;
  carries: CarriesSaid;
  text: TextHeld | null;
}

/** An image, a table or an equation with its captions, as an element that has nothing else. */
export interface ThingHeld {
  is: 'thing';
  portable: Portable;
  rect: Rect;
  /** Its id, by which it is pointed to, and the element that it stood in. */
  id: string;
  element: string;
  /** What was said of it on the pages, which goes with it where it was cut: within it, as it stood in its text. */
  within: SaidWithin | null;
  /** The same of the box, where it had one: all but where that stood, and whether its height was said. */
  box: { said: BoxSaid; high: boolean } | null;
}

/** A page: its design, and what its boxes contained, by their names. */
export interface PageHeld {
  is: 'page';
  design: Record<string, unknown>;
  boxes: Map<string, BoxHeld | ThingHeld>;
}

/** Where something was copied: put on the same page again it stands a little aside. */
export interface From {
  project: Project;
  at: string;
  page: number;
}

export interface Held {
  all: (BoxHeld | ThingHeld)[] | PageHeld;
  from: From;
  cut: boolean;
  /** So many times it was put on the page that it came from. */
  times: number;
  /** What it was before it was put on some pages the last time, and what came of that, boxes or things of a text: where that is undone, it is this again. */
  before?: {
    held: Held;
    project: Project;
    at: string;
    boxes: readonly string[];
    things: readonly string[];
  };
}

class Clip {
  held = $state.raw<Held | null>(null);
  /** What was last taken from the clipboard of the system, or put there, by its sign: it is held already (`outside.ts`). */
  sign: string | null = null;
  /** Whether that clipboard may have something newer than what is held: something may have been copied elsewhere since, in another program or in a text of this window. */
  isOlder = $state(true);
  #watches = false;

  /** Holds what was copied on the pages just now. */
  hold(held: Held) {
    this.held = held;
    this.looked();
  }

  /** The clipboard of the system was looked at, and what it has is held, or is nothing for the pages. */
  looked() {
    this.isOlder = false;
    if (this.#watches) return;
    this.#watches = true;
    const other = () => (this.isOlder = true);
    for (const event of ['blur', 'copy', 'cut']) window.addEventListener(event, other, true);
    filesCopied.addEventListener('copy', other);
  }
}
export const clip = new Clip();
