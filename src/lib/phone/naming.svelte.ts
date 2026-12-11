/**
 * A name asked for on the phone: of a folder made, of a folder or a
 * document renamed. One question at a time, answered by a promise, shown by
 * `NameHost.svelte`: the name, trimmed, or nothing where it was cancelled or
 * left as it was. Where what the name is given to refuses it, the question
 * stays open and says why, so that it can be written anew.
 */

export interface NameQuestion {
  title: string;
  /** The name it has now; empty for what is made. */
  value: string;
  /** The words of the button that gives it. */
  confirm: string;
  /** Gives the name to what it names; throws where it is refused, and the question says why. */
  give: (name: string) => Promise<unknown>;
}

class Naming {
  current = $state<(NameQuestion & { resolve: (given: boolean) => void }) | null>(null);

  /** Asks for a name, and gives it where it was given and taken; whether it was. */
  ask(question: NameQuestion): Promise<boolean> {
    this.current?.resolve(false);
    return new Promise((resolve) => {
      this.current = { ...question, resolve };
    });
  }

  /** The question answered: whether a name was given. */
  done(given: boolean) {
    const q = this.current;
    this.current = null;
    q?.resolve(given);
  }
}

export const naming = new Naming();

/** Asks for a name and gives it; whether it was given. */
export function askName(question: NameQuestion): Promise<boolean> {
  return naming.ask(question);
}
