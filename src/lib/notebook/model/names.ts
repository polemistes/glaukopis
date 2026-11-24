/**
 * The names of snippets and stacks (`docs/plans/snippets-and-stacks.md`,
 * *Names*). Every snippet has one: where none is given, what the setting says
 * names begin with, a space, and the time, `2026-11-24 14:32:07`, in the time
 * of the device; the second and later of one second get ` 2`, ` 3`. Names
 * are sorted with the numbers in them compared as numbers, so that the time
 * names stand in the order of their times and `… 10` after `… 9`.
 */

/** How names are sorted, wherever they are: numbers in them as numbers. */
export const nameOrder = new Intl.Collator(undefined, { numeric: true });

const two = (n: number) => String(n).padStart(2, '0');

/**
 * The name of a time: what names begin with, a space, and the time in the
 * device's time to the second; without the beginning where none is set. A
 * time given as text is read as `Date` reads it: an ISO time with its zone
 * as that moment, one without a zone (as a photograph says when it was
 * taken) as a time of this device. Empty for a time that is none.
 */
export function nameFor(time: Date | string, prefix = ''): string {
  const at = typeof time === 'string' ? new Date(time) : time;
  if (Number.isNaN(at.getTime())) return prefix.trim();
  const stamp =
    `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())} ` +
    `${two(at.getHours())}:${two(at.getMinutes())}:${two(at.getSeconds())}`;
  const begins = prefix.replace(/\s+/g, ' ').trim();
  return begins ? `${begins} ${stamp}` : stamp;
}

/**
 * The names the notebook has read, each with how many have it, so that a new
 * name is told apart from those there without a search through them.
 */
export class Names {
  #count = new Map<string, number>();

  clear() {
    this.#count.clear();
  }

  /** A name was there and is now another (none for one that came or went). */
  change(before: string | null, now: string | null) {
    if (before === now) return;
    if (before) {
      const n = (this.#count.get(before) ?? 0) - 1;
      if (n > 0) this.#count.set(before, n);
      else this.#count.delete(before);
    }
    if (now) this.#count.set(now, (this.#count.get(now) ?? 0) + 1);
  }

  has(name: string): boolean {
    return this.#count.has(name);
  }

  /**
   * The name given where no other has it, nor is it `taken` otherwise; else
   * the same with ` 2`, ` 3` after it, the first that is free.
   */
  free(name: string, taken: (name: string) => boolean = () => false): string {
    const had = (n: string) => this.has(n) || taken(n);
    if (!had(name)) return name;
    let n = 2;
    while (had(`${name} ${n}`)) n++;
    return `${name} ${n}`;
  }
}
