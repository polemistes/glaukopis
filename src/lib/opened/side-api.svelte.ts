/**
 * What the window asks of a side: each side registers itself by
 * its key while it is shown, so that the keys, the panes, the list and the
 * dialogs, which are the window's, act on the side they mean, mostly the
 * active one.
 */

import { SvelteMap } from 'svelte/reactivity';
import type { MapMode } from '$lib/api/arrangement';
import type { PagesLeft } from '$lib/api/pages';
import type { Surface } from '$lib/search/text.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import type { OpenProject } from './open-projects.svelte';

/** What is asked of the text that a side shows. */
export interface TextOfSide {
  /** Where the text is searched, and how it is shown there. */
  searchSurface(): Surface;
  /** The menu of the element in view, for the path over the side. */
  menuInView(anchor: HTMLElement | null): MenuItem[];
}

/** What is asked of the diagram that a side shows. */
export interface DiagramOfSide {
  /** The elements that are selected. */
  chosen(): string[];
  /** The menu of the element in view, for the path over the side. */
  menuInView(anchor: HTMLElement): MenuItem[];
  /** Brings an element into view, and opens its text to be written in. */
  write(id: string): void;
}

/** What is asked of the pages that a side shows. */
export interface PagesOfSide {
  standAt(left: PagesLeft): void;
}

/** A document to be brought in: a path of this computer, or a file of the library, by its path in the store and its name. */
export type DocumentFile = string | { path: string; name: string };

export interface SideApi {
  readonly key: string;
  /** The project the side shows, as it is opened. */
  readonly open: OpenProject;
  /** The element of the side, within which the writing tools find their editor. */
  readonly el: HTMLElement | undefined;
  /** Enters an element; with an element within it, that one is shown; with a mode, so. */
  show(at: string, options?: { element?: string; mode?: MapMode }): void;
  /** The element in view the side has to be at to show an element. */
  holding(element: string): string;
  /** Goes to an element: in the side as it is, where it is within view, else entering what holds it. */
  goTo(element: string, options?: { mode?: MapMode }): void;
  /** Turns to another view; between the text and the pages, at the place that was read. */
  turn(mode: MapMode): Promise<void>;
  /** Up from the element in view; from the project's top, into the list. */
  up(): void;
  /** The text of the side, where it shows the text. */
  text(): TextOfSide | undefined;
  /** The diagram of the side, where it shows the diagram. */
  diagram(): DiagramOfSide | undefined;
  /** The pages of the side, where it shows them. */
  pages(): PagesOfSide | undefined;
  /** The text of the element in view is searched; from the diagram, the text is turned to first. */
  find(replacing: boolean): void;
  /** Shows the outline, or puts it away: nothing where it has no room. */
  toggleOutline(): void;
  /** Documents brought in, each a branch under an element, the one in view where none is said; the last is shown in the text. */
  documentsIn(files: readonly DocumentFile[], under?: string): Promise<void>;
}

export const sideApis = new SvelteMap<string, SideApi>();
