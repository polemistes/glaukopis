/**
 * How the panel beside the pages stands in one view of them, kept while it is closed, so that it is
 * as it was when it is opened: which groups of settings are open, whatever is taken, since who works
 * with the indents of one text does so with those of the next; how far it was scrolled; and whether
 * *Layers* is folded. Whether it is shown and how wide it is are the window's (`sides/panes.svelte.ts`).
 */

import { SvelteSet } from 'svelte/reactivity';

export class PanelState {
  /** The groups that are open, by their names. */
  readonly opened = new SvelteSet<string>();
  /** Whether *Layers* has only its head. */
  folded = $state(false);
  /** How far down what is shown was scrolled. */
  top = 0;

  toggle(group: string) {
    if (this.opened.has(group)) this.opened.delete(group);
    else this.opened.add(group);
  }
}
