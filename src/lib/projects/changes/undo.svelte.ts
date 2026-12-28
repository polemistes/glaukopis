/**
 * The changes made to folders and projects on the home, kept while the
 * application runs, so that each can be undone and done again: a name, a
 * move, a making, a deletion. Each is said in a message at the foot of the
 * window, with a button that undoes it. Only the latest change is said: its
 * button undoes the latest, so a message of an earlier one would undo the
 * wrong thing; each takes the place of the one before. A change that cannot
 * be undone any more, because what it changed is gone, is said so, and
 * forgotten.
 *
 * What is done from the list to an element of an open document is among them
 * too, in its order, with nothing said of it (`in-document.ts`).
 */

import { t } from '$lib/i18n';
import { notify, notifyError, toasts, type Toast } from '$lib/ui/toast.svelte';

/**
 * Thrown by an undo or a redo that cannot be done now but may be later, as
 * one that would take away a project open in the window: nothing is done,
 * the change is kept to be undone again, and its message says why.
 */
export class NotNow extends Error {}

export interface HomeChange {
  /** What was done, as the message says it: “Iliad” was moved to Greek. Without one nothing is said, also as it is undone. */
  message?: string;
  /** `false` where it was undone elsewhere already, in the document itself: then the change before it is undone. */
  undo: () => Promise<void | false>;
  /** The same, where it was done again elsewhere. */
  redo: () => Promise<void | false>;
}

class HomeUndo {
  done = $state.raw<HomeChange[]>([]);
  undone = $state.raw<HomeChange[]>([]);
  /** One change at a time: a second press of Ctrl+Z waits for the first. */
  #busy: Promise<void> = Promise.resolve();
  /** The message that says the latest change, while it is shown. */
  #shown: number | null = null;

  /** Says the latest change; or nothing, and then the message of the one before goes, since its button would undo this. */
  #say(toast: Omit<Toast, 'id'> | null) {
    if (this.#shown !== null) toasts.dismiss(this.#shown);
    this.#shown = toast && toasts.show(toast);
  }

  /** Says that a change was made, with a way back. */
  #sayDone({ message }: HomeChange) {
    const action = { label: t('common-undo'), run: () => void this.undo() };
    this.#say(message ? { kind: 'ok', message, action } : null);
  }

  /**
   * Remembers a change that was just made, and says so, with a way back;
   * quietly, where the change is the arranging of a map, which a message
   * would only disturb. Undone, it is said either way.
   */
  remember(change: HomeChange, options: { quietly?: boolean } = {}) {
    this.done = [...this.done, change];
    this.undone = [];
    if (options.quietly) this.#say(null);
    else this.#sayDone(change);
  }

  undo(): Promise<void> {
    return this.#queue(async () => {
      const change = await this.#take('done', 'undo');
      if (!change) return;
      this.undone = [...this.undone, change];
      const { message } = change;
      this.#say(
        message
          ? {
              kind: 'info',
              message: t('home-undone', { what: message }),
              action: { label: t('home-redo'), run: () => void this.redo() },
            }
          : null,
      );
    });
  }

  redo(): Promise<void> {
    return this.#queue(async () => {
      const change = await this.#take('undone', 'redo');
      if (!change) return;
      this.done = [...this.done, change];
      this.#sayDone(change);
    });
  }

  /**
   * Undoes the last of the changes done, or does the last of those undone again, and gives it; none where there is
   * none, or it could not be. One that was undone, or done again, elsewhere already is passed over and forgotten.
   */
  async #take(from: 'done' | 'undone', how: 'undo' | 'redo'): Promise<HomeChange | null> {
    for (let change = this[from].at(-1); change; change = this[from].at(-1)) {
      this[from] = this[from].slice(0, -1);
      try {
        if ((await change[how]()) !== false) return change;
      } catch (error) {
        if (error instanceof NotNow) {
          this[from] = [...this[from], change];
          notify(error.message);
        } else notifyError(t('home-undo-failed'), error);
        return null;
      }
    }
    return null;
  }

  #queue(step: () => Promise<void>): Promise<void> {
    const next = this.#busy.then(step);
    this.#busy = next.catch(() => {});
    return next;
  }
}

export const homeUndo = new HomeUndo();
