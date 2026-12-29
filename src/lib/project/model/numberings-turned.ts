/**
 * What is said of where a numbering is started and stopped (`NumberingsTurned`) so that it is on, or off, for some
 * paragraphs of a text: from the first of them on, or for exactly those, with every other paragraph as it was.
 *
 * - **Turned on, it is started at the first of them**, also where it is on already: that begins another stretch.
 * - **A stop is said only where there is something to stop.**
 * - **For exactly those**, what was said within them is said no more, and what comes after them is as it was: the
 *   paragraph that follows the last of them says so, or, where none follows it in what holds them, the last says it of what
 *   comes after it. At the end of one of two texts side by side nothing is said, as what is said in it holds no further.
 */

import type { Numbering } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block } from '$lib/api/text';
import { standingIn, type StoodAt } from './numberings';

/** What is said at a paragraph, by the way to it: `null` of what is said no more, and nothing of what stays as it is. */
export interface TurnedAt {
  steps: Step[];
  from?: boolean | null;
  after?: boolean | null;
}

const wayOf = (steps: readonly Step[]) => JSON.stringify(steps);

/** Whether a paragraph stands right after another in what holds them. */
function follows(next: StoodAt, { steps }: StoodAt): boolean {
  const [last, before] = [next.steps.at(-1), steps.at(-1)];
  return (
    typeof last === 'object' &&
    typeof before === 'object' &&
    'block' in last &&
    'block' in before &&
    last.block === before.block + 1 &&
    wayOf(next.steps.slice(0, -1)) === wayOf(steps.slice(0, -1))
  );
}

/**
 * What to say so that a numbering is on, or off, for the paragraphs of a text that `ways` lead to: for `exactly` those, or
 * else from the first of them on. `before` is whether it is on as the text begins (`onBefore`). Only what is to be said
 * otherwise than it is is given.
 */
export function turnedFor(
  blocks: readonly Block[],
  { id }: Pick<Numbering, 'id'>,
  before: boolean,
  ways: readonly (readonly Step[])[],
  on: boolean,
  exactly: boolean,
): TurnedAt[] {
  const all = [...standingIn(blocks, { id }, before)];
  const chosen = new Set(ways.map(wayOf));
  const isChosen = (one: StoodAt) => chosen.has(wayOf(one.steps));
  const out: TurnedAt[] = [];
  /** Has something said at a paragraph, where it is not said so already. */
  const say = (one: StoodAt, said: { from?: boolean | null; after?: boolean | null }) => {
    const is = one.p.numberings?.[id] ?? {};
    const change: Omit<TurnedAt, 'steps'> = {};
    for (const where of ['from', 'after'] as const)
      if (said[where] !== undefined && said[where] !== (is[where] ?? null))
        change[where] = said[where];
    if (Object.keys(change).length) out.push({ steps: one.steps, ...change });
  };
  if (!exactly) {
    const first = all.find(isChosen);
    if (first) say(first, { from: on || first.before ? on : null });
    return out;
  }
  /** The next paragraph of the same text: of the text itself, or of the same of two side by side. */
  const next = (nth: number) => all.slice(nth + 1).find((one) => one.text === all[nth].text);
  // How it stands as what is said is gone through: in the text itself, and in the one of two side by side that is gone through.
  let [inText, inSide, side] = [before, before, 0];
  let isFirst = true;
  for (const [nth, one] of all.entries()) {
    if (one.text && one.text !== side) inSide = inText;
    side = one.text;
    let now = one.text ? inSide : inText;
    const said = one.p.numberings?.[id] ?? {};
    if (isChosen(one)) {
      const from = on ? (isFirst || !now ? true : null) : now ? false : null;
      isFirst = false;
      now = on;
      const after = next(nth);
      let then: boolean | null = null;
      // Where nothing of the text follows it in what holds it, it says itself how what comes after it is to be.
      const isLast = !after || !(isChosen(after) || follows(after, one));
      if (isLast && (after || !one.text) && one.after !== now) then = one.after;
      now = then ?? now;
      say(one, { from, after: then });
    } else {
      if (said.from !== undefined) now = said.from;
      else if (now !== one.on) {
        say(one, { from: one.on });
        now = one.on;
      }
      now = said.after ?? now;
    }
    if (one.text) inSide = now;
    else inText = now;
  }
  return out;
}
