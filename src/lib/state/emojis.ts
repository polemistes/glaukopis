/** How many emojis are remembered as the last chosen. */
export const MOST_RECENT_EMOJIS = 24;

/** The longest an emoji may be, in UTF-16 units; the longest of Unicode's is eight, a family. */
const LONGEST_EMOJI = 16;

/**
 * The emojis chosen last as they were kept, read with care: what is not a
 * short string is left out, each is kept once, the newest first, and only
 * so many.
 */
export function recentEmojisOf(kept: unknown): string[] {
  if (!Array.isArray(kept)) return [];
  const out: string[] = [];
  for (const emoji of kept) {
    if (typeof emoji !== 'string' || !emoji || emoji.length > LONGEST_EMOJI) continue;
    if (!out.includes(emoji)) out.push(emoji);
    if (out.length === MOST_RECENT_EMOJIS) break;
  }
  return out;
}

/** The emojis chosen last once `emoji` is chosen: it first, and each other once, as many as are kept. */
export function rememberEmoji(recent: readonly string[], emoji: string): string[] {
  return [emoji, ...recent.filter((one) => one !== emoji)].slice(0, MOST_RECENT_EMOJIS);
}
