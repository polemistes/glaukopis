/**
 * What is asked before a document is printed through the system's dialog
 * where boxes of its pages do not show all that is in them (`short.ts`):
 * they are said, each leading to its box, and the writer prints all the same
 * or does not. The window mounts the dialog once (`ProjectDialogs.svelte`).
 */

import type { PageOf } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import type { Short } from './short';

/** What the dialog says. */
export interface ShortAsked {
  project: Project;
  pages: readonly PageOf[];
  called: Readonly<Record<string, string>>;
  short: readonly Short[];
  /** The side whose pages a box is shown in; nothing where none can show them. */
  side?: string;
}

class ShortUi {
  /** What is asked; nothing while nothing is. */
  asked = $state.raw<(ShortAsked & { answer: (print: boolean) => void }) | null>(null);

  /** Whether the writer prints all the same. */
  ask(asked: ShortAsked): Promise<boolean> {
    this.asked?.answer(false);
    return new Promise((answer) => {
      this.asked = { ...asked, answer };
    });
  }

  answer(print: boolean) {
    const asked = this.asked;
    this.asked = null;
    asked?.answer(print);
  }
}

export const shortUi = new ShortUi();
