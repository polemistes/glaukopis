/**
 * Colours and shadings as a design says them, read and written. A colour is
 * `#1a2b3c`, with how much of it shows after it, `#1a2b3c80`; inks in per cent,
 * `cmyk(0, 100, 80, 10)`; or one of the document's by its name, `@accent`. A
 * shading goes from one colour to another, and on to others: `linear(90,
 * @accent, #ffffff)`, by the angle in degrees clockwise from left to right, or
 * `round(#fff, @accent 80%, #000)`, from the middle outwards, each colour with
 * its place where that is said. The core reads them in `pages/colour.rs`.
 */

/** Cyan, magenta, yellow and black, each in per cent. */
export type Inks = readonly [number, number, number, number];

export type Colour =
  /** Of the screen, `#rrggbb`, and how much of it shows, 1 for all. */
  | { of: 'screen'; hex: string; shows: number }
  | { of: 'inks'; inks: Inks }
  /** One of the document's. */
  | { of: 'name'; name: string };

/** The document's colours, by their names. */
export type Colours = Readonly<Record<string, string>>;

/** A colour of a shading, and where in it that is, in per cent, where it is said. */
export interface Stop {
  colour: string;
  place: number | null;
}

export interface Shading {
  of: 'linear' | 'round';
  /** In degrees, clockwise from left to right; of no account to one that is round. */
  angle: number;
  stops: Stop[];
}

/** What can be the name of a colour or a font: what would end it in a shading is no part of it. */
const NAME = /^@([^\s@,()%/~]+)$/u;

const limited = (n: number, least: number, most: number) => Math.min(most, Math.max(least, n));
/** Not more exact than anyone can see. */
const short = (n: number) => String(Math.round(n * 100) / 100);
const hexOf = (share: number) =>
  Math.round(limited(share, 0, 1) * 255)
    .toString(16)
    .padStart(2, '0');

/** A colour that is said; nothing where it is none, or is a shading. */
export function colourRead(said: string): Colour | null {
  const text = said.trim();
  const name = NAME.exec(text);
  if (name) return { of: 'name', name: name[1] };
  if (/^#[0-9a-f]+$/i.test(text)) {
    let hex = text.slice(1).toLowerCase();
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map((c) => c + c).join('');
    if (hex.length !== 6 && hex.length !== 8) return null;
    const shows = hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1;
    return { of: 'screen', hex: `#${hex.slice(0, 6)}`, shows };
  }
  const inks = /^cmyk\(([^()]*)\)$/i.exec(text)?.[1].split(',');
  if (inks?.length !== 4) return null;
  const read = inks.map((ink) => {
    const number = ink.trim().replace(/%$/, '').trim();
    return number === '' ? NaN : limited(Number(number), 0, 100);
  });
  if (read.some((ink) => !Number.isFinite(ink))) return null;
  return { of: 'inks', inks: [read[0], read[1], read[2], read[3]] };
}

/** A colour as a design says it. */
export function colourWritten(colour: Colour): string {
  switch (colour.of) {
    case 'screen':
      return colour.shows < 1 ? `${colour.hex}${hexOf(colour.shows)}` : colour.hex;
    case 'inks':
      return `cmyk(${colour.inks.map(short).join(', ')})`;
    case 'name':
      return `@${colour.name}`;
  }
}

/** A colour as someone writes it by hand, as it is kept: the sign before its number may be left out. */
export function colourSaid(written: string): string | null {
  const text = written.trim();
  const colour = colourRead(text) ?? colourRead(`#${text}`);
  return colour && colourWritten(colour);
}

/** What a colour comes to when the names in it are looked up, where that is known. */
export function colourMeant(said: string, colours: Colours): Colour | null {
  const colour = colourRead(said);
  if (colour?.of !== 'name') return colour;
  const meant = Object.hasOwn(colours, colour.name) ? colourRead(colours[colour.name]) : null;
  return meant?.of === 'name' ? null : meant;
}

/** Parts with a comma between them, those within brackets left whole. */
function parted(text: string): string[] {
  const out = [''];
  let deep = 0;
  for (const c of text) {
    if (c === ',' && deep === 0) {
      out.push('');
      continue;
    }
    if (c === '(') deep++;
    if (c === ')') deep--;
    out[out.length - 1] += c;
  }
  return out.map((part) => part.trim());
}

/** A shading that is said; nothing where it is none, or one of its colours cannot be read. */
export function shadingRead(said: string): Shading | null {
  const found = /^(linear|round)\((.*)\)$/is.exec(said.trim());
  if (!found) return null;
  const of = found[1].toLowerCase() as Shading['of'];
  const parts = parted(found[2]);
  let angle = 0;
  if (of === 'linear') {
    angle = Number(parts.shift()!.replace(/(deg|°)$/, '') || NaN);
    if (!Number.isFinite(angle)) return null;
  }
  const stops: Stop[] = [];
  for (const part of parts) {
    const placed = /^(.*\S)\s+(\d+(?:\.\d+)?)%$/s.exec(part);
    const colour = colourRead(placed ? placed[1] : part);
    if (!colour) return null;
    stops.push({
      colour: colourWritten(colour),
      place: placed ? limited(Number(placed[2]), 0, 100) : null,
    });
  }
  return stops.length < 2 ? null : { of, angle, stops };
}

/** A shading as a design says it. */
export function shadingWritten({ of, angle, stops }: Shading): string {
  const said = stops.map(({ colour, place }) =>
    place === null ? colour : `${colour} ${short(place)}%`,
  );
  return `${of}(${[...(of === 'linear' ? [short(angle)] : []), ...said].join(', ')})`;
}

/** A colour as the window draws it; nothing where what it is cannot be told. */
function drawn(said: string, colours: Colours): string | null {
  const colour = colourMeant(said, colours);
  if (!colour) return null;
  if (colour.of === 'screen') return colourWritten(colour);
  if (colour.of === 'name') return null;
  // Near enough for a small square: how inks look is another thing on every paper.
  const [c, m, y, k] = colour.inks.map((ink) => 1 - ink / 100);
  return `#${hexOf(c * k)}${hexOf(m * k)}${hexOf(y * k)}`;
}

/** What is said as a ground in CSS, a colour or a shading; nothing where it cannot be told. */
export function groundDrawn(said: string, colours: Colours): string | null {
  const shading = shadingRead(said);
  if (!shading) return drawn(said, colours);
  const stops = shading.stops.map(({ colour, place }) => {
    const css = drawn(colour, colours);
    return css && (place === null ? css : `${css} ${place}%`);
  });
  if (stops.includes(null)) return null;
  // In CSS nought is upwards; here it is to the right.
  const from = shading.of === 'linear' ? `${shading.angle + 90}deg` : 'ellipse farthest-corner';
  return `${shading.of === 'linear' ? 'linear' : 'radial'}-gradient(${[from, ...stops].join(', ')})`;
}
