/** The places in a line that a tab goes to, as a style says them (`Tab` in `crates/pages/src/read/settings.rs`). */

export interface Tab {
  /** From the start of the line, in points; nought is where the line ends. */
  at: number;
  /** How what follows stands to it. */
  align: 'start' | 'middle' | 'end' | 'justified';
  /** What fills the room on the way there. */
  fill: string;
  /** It is told from the side of what the paragraph stands in, and not from where its lines end. */
  past: boolean;
}

/** In the order in which a line comes to them: a tab goes to the first that is further on. */
export const inOrder = (tabs: readonly Tab[]): Tab[] =>
  [...tabs].sort((a, b) => (a.at || Infinity) - (b.at || Infinity) || 0);

/** How far it is from one tab to the next that is added, in points: a whole number of millimetres. */
const STEP = (10 * 72) / 25.4;

/** A tab more, after those that are there. */
export function added(tabs: readonly Tab[]): Tab[] {
  const last = Math.max(0, ...tabs.map((tab) => tab.at));
  const at = Math.round((last + STEP) * 1e4) / 1e4;
  return inOrder([...tabs, { at, align: 'start', fill: '', past: false }]);
}
