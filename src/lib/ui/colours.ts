/**
 * Colours as they are kept, and the plain ones offered wherever a colour is
 * chosen. It takes nothing from the rest of the interface, so that whatever
 * reads a text may use it.
 */

/** The plain colours offered wherever a colour is chosen, by the last word of their names (`ui-colour-red`). */
export const PLAIN_COLOURS: readonly (readonly [string, string])[] = [
  ['black', '#000000'],
  ['grey', '#666666'],
  ['red', '#b0322a'],
  ['orange', '#c46a16'],
  ['green', '#2f7a3e'],
  ['blue', '#2060a0'],
  ['purple', '#7a3f98'],
  ['brown', '#7b4a12'],
];

/** A colour as it is kept: `#rrggbb` in small letters; nothing where it is no such colour. */
export function colourOf(value: unknown): string | null {
  const given =
    typeof value === 'object' && value !== null ? (value as { value?: unknown }).value : value;
  if (typeof given !== 'string') return null;
  const hex = given.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(hex)) return hex;
  // The short form, as it is often written by hand.
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(hex);
  return short ? `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}` : null;
}
