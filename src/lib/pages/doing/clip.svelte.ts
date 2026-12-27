/**
 * What was copied or cut of the pages, to be put on them again: boxes, one or several, an image, a
 * table or an equation of a text, or a page. It is held for the whole window, so that it can be put on
 * the pages of another document, and holds nothing of the document it came from: texts are carried as
 * elements that another document can take (`projects/portable.ts`).
 */

import type { BoxSaid, CarriesSaid } from '$lib/api/pages';
import type { Portable } from '$lib/projects/portable';
import type { Project } from '$lib/project/model/project.svelte';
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
}

class Clip {
  held = $state.raw<Held | null>(null);
}
export const clip = new Clip();
