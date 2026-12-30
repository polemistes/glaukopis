/** A question put to the user, answered by a promise. */

import type { Component } from 'svelte';

export interface Question {
  title: string;
  message?: string;
  confirm?: string;
  /** Empty for a message that leaves nothing to choose. */
  cancel?: string;
  danger?: boolean;
  /** A third choice, between cancel and confirm. */
  alternative?: string;
  /** A box to tick, with these words, not ticked: see `askTicked`. */
  tick?: string;
  /** What is chosen besides, under the message: what draws it, and what that is given, where it puts what is chosen for the one who asks to read. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  more?: { of: Component<any>; props: object };
}

export type Answer = 'confirm' | 'alternative' | 'cancel';

class Confirmations {
  current = $state<(Question & { resolve: (answer: Answer) => void }) | null>(null);
  /** Whether the box of the question asked is ticked. */
  ticked = $state(false);
  /** Whether it was, when the last question was answered. */
  #wasTicked = false;

  ask(question: Question): Promise<Answer> {
    this.current?.resolve('cancel');
    this.ticked = false;
    return new Promise((resolve) => {
      this.current = { ...question, resolve };
    });
  }

  answer(answer: Answer) {
    const q = this.current;
    this.current = null;
    this.#wasTicked = this.ticked;
    q?.resolve(answer);
  }

  get wasTicked(): boolean {
    return this.#wasTicked;
  }
}

export const confirmations = new Confirmations();

/** Resolves to true when the user confirms. */
export async function confirm(question: Question): Promise<boolean> {
  return (await confirmations.ask(question)) === 'confirm';
}

export function ask(question: Question): Promise<Answer> {
  return confirmations.ask(question);
}

/** A question with a box to tick: nothing where it is not confirmed, else whether the box was ticked. */
export async function askTicked(question: Question & { tick: string }): Promise<boolean | null> {
  const answer = await confirmations.ask(question);
  return answer === 'confirm' ? confirmations.wasTicked : null;
}
