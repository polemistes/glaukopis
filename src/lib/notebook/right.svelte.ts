/**
 * The right of the page of Snippets (`docs/plans/the-surface-filled-from-the-list.md`,
 * part 2): what is chosen is shown there, a snippet or a stack, with Snippets
 * shown in the middle as its surface or as a list alike. The stack shown is
 * `pageView.stack`, kept on this computer; the snippet shown is kept here
 * while the program runs, and named by the route. Where both are, the
 * snippet was opened out of the stack, whose name over it is the way back.
 *
 * The list at the left asks the page through this to show what was pressed
 * in it, to spread out on the surface what a folder or a stack holds, and to
 * make a new snippet (from the menu of the + at the head of the list), as the review is asked to open
 * (`review/asked.svelte.ts`): the page does what is asked once it is shown,
 * and takes the asking away.
 */

/** What the page is asked to do from outside it. */
export type PageAsked =
  /** Show a snippet at the right, chosen. */
  | { kind: 'snippet'; id: string }
  /** Show a stack at the right, chosen. */
  | { kind: 'stack'; id: string }
  /** Make a new snippet, from a starting text where one is given, and show it at the right to be written. */
  | { kind: 'new'; start: string | null }
  /** Spread out on the surface what a folder or a stack holds and has no place, and show it there. */
  | { kind: 'spread'; id: string }
  /** Open the window of starting texts. */
  | { kind: 'starts' };

class Right {
  /** The snippet shown at the right; none where none is. */
  snippet = $state<string | null>(null);
  /** What the page is asked to do, until it has done it. */
  asked = $state.raw<PageAsked | null>(null);

  ask(what: PageAsked) {
    this.asked = { ...what };
  }

  /** What was asked, taken away. */
  take(): PageAsked | null {
    const what = this.asked;
    this.asked = null;
    return what;
  }
}

export const right = new Right();
