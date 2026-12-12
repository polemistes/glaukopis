/**
 * The letters of a page as they are quickest to draw. The core writes each
 * as an element of its own that names its outline, some thousands to a page,
 * and the web view of Linux takes four times as long to read those as it
 * takes to read one outline for all the letters that stand together. What is
 * sent stays short: the outlines are put together here.
 *
 * What is not as it is expected stays as it was written: the page is then
 * slower to draw, and the same.
 */

const OUTLINE = /<symbol id="([^"]+)" overflow="visible"><path d="M 0 0([^"]*)"\/><\/symbol>/g;
const LETTER =
  /<use xlink:href="#([^"]+)" x="([^"]+)" y="([^"]+)" fill="(#[0-9a-f]+)" fill-rule="nonzero"\/>/g;

export function outlined(svg: string): string {
  // Each outline goes on from its first point by steps, so that it can begin anywhere.
  const outlines = new Map<string, string>();
  for (const [, id, steps] of svg.matchAll(OUTLINE)) outlines.set(id, steps);
  if (!outlines.size) return svg;

  const out: string[] = [];
  /** Where the letters that are put together end in what was written, and their colour. */
  let end = 0;
  let colour: string | null = null;
  const close = () => {
    if (colour !== null) out.push('"/>');
    colour = null;
  };
  for (const letter of svg.matchAll(LETTER)) {
    const [whole, id, x, y, fill] = letter;
    const steps = outlines.get(id);
    if (steps === undefined) continue;
    if (letter.index !== end || fill !== colour) {
      close();
      out.push(svg.slice(end, letter.index), `<path fill="${fill}" d="`);
      colour = fill;
    }
    out.push(`M${x} ${y}`, steps);
    end = letter.index + whole.length;
  }
  close();
  out.push(svg.slice(end));
  return out.join('');
}
