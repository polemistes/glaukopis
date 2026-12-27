/**
 * Colours and shadings as a design says them, read and written. A colour is
 * `#1a2b3c`, with how much of it shows after it, `#1a2b3c80`; inks in per cent,
 * `cmyk(0, 100, 80, 10)`; one of the document's by its name, `@accent`; or a
 * special ink, which a press prints as an ink of its own, by its name, how it
 * looks where it is not printed so, and how much of it is laid:
 * `ink(PANTONE 185 C, cmyk(0, 91, 76, 0), 40%)`. Any colour may be printed
 * over what is under it, `over(…)`, or cut out of it, `out(…)`. A
 * shading goes from one colour to another, and on to others: `linear(90,
 * @accent, #ffffff)`, by the angle in degrees clockwise from left to right, or
 * `round(#fff, @accent 80%, #000)`, from the middle outwards, each colour with
 * its place where that is said. The core reads them in `crates/pages/src/read/colour.rs`.
 */

import { nameTold } from '$lib/fonts/design-names';
import { t } from '$lib/i18n';
import { groundImageRead } from '$lib/project/model/changing/grounds';
import { PLAIN_COLOURS } from '$lib/util/colours';
import { numberTold } from './numbers';

/** Cyan, magenta, yellow and black, each in per cent. */
export type Inks = readonly [number, number, number, number];

/** A colour of the screen or of inks, which a special ink can look like. */
export type Look =
  /** Of the screen, `#rrggbb`, and how much of it shows, 1 for all. */
  { of: 'screen'; hex: string; shows: number } | { of: 'inks'; inks: Inks };

/** How a colour is printed where it meets what is under it, where that is said: over it, or cut out of it. */
export type Printed = 'over' | 'out';

export type Colour = (
  | Look
  /** One of the document's. */
  | { of: 'name'; name: string }
  /** A special ink, and how much of it is laid, 1 for all. */
  | { of: 'special'; name: string; look: Look; tint: number }
) & { printed?: Printed };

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

/** What is said within `word(…)`, where that is what is said. */
const within = (text: string, word: string) =>
  new RegExp(`^${word}\\s*\\((.*)\\)$`, 'is').exec(text)?.[1] ?? null;

/** What a special ink can be named: no comma or bracket, and not what a PDF means all inks or none by. */
export function inkNamed(name: string): boolean {
  const text = name.trim();
  return text !== '' && !/[,()@]/.test(text) && !['all', 'none'].includes(text.toLowerCase());
}

/** A colour that is said; nothing where it is none, or is a shading. */
export function colourRead(said: string): Colour | null {
  const text = said.trim();
  for (const printed of ['over', 'out'] as const) {
    const inner = within(text, printed);
    if (inner === null) continue;
    const colour = colourRead(inner);
    return colour && { ...colour, printed };
  }
  const ink = within(text, 'ink');
  if (ink !== null) return special(ink);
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

/** A special ink, of what is said within `ink(…)`, as the core reads it. */
function special(said: string): Colour | null {
  const comma = said.indexOf(',');
  if (comma < 0) return null;
  const name = said.slice(0, comma).trim();
  let rest = said.slice(comma + 1);
  let tint = 1;
  const last = rest.lastIndexOf(',');
  const amount = last < 0 ? null : /^\s*(\d+(?:\.\d+)?)\s*%\s*$/.exec(rest.slice(last + 1));
  if (amount) {
    tint = limited(Number(amount[1]) / 100, 0, 1);
    rest = rest.slice(0, last);
  }
  const look = colourRead(rest);
  if (!inkNamed(name) || (look?.of !== 'screen' && look?.of !== 'inks') || look.printed)
    return null;
  return { of: 'special', name, look, tint };
}

/** A colour as a design says it. */
export function colourWritten(colour: Colour): string {
  const said = (() => {
    switch (colour.of) {
      case 'screen':
        return colour.shows < 1 ? `${colour.hex}${hexOf(colour.shows)}` : colour.hex;
      case 'inks':
        return `cmyk(${colour.inks.map(short).join(', ')})`;
      case 'name':
        return `@${colour.name}`;
      case 'special': {
        const tint = colour.tint < 1 ? `, ${short(colour.tint * 100)}%` : '';
        return `ink(${colour.name.trim()}, ${colourWritten(colour.look)}${tint})`;
      }
    }
  })();
  return colour.printed ? `${colour.printed}(${said})` : said;
}

/**
 * Another colour where there was one: a special ink stays one, with what is
 * chosen as its look, where that can be one; and how it is printed is kept.
 */
export function colourKept(was: Colour | null, next: Colour): Colour {
  const { printed, ...bare } = next;
  let colour: Colour = bare;
  if (was?.of === 'special' && (bare.of === 'screen' || bare.of === 'inks'))
    colour = { ...was, look: bare, printed: undefined };
  const kept = printed ?? was?.printed;
  return kept ? { ...colour, printed: kept } : colour;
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
  if (!colour || colour.of === 'name') return null;
  return colour.of === 'special' ? looked(colour.look, colour.tint) : looked(colour, 1);
}

/** A colour of the screen or of inks as the window draws it, laid as thinly as is said: so much nearer white. */
function looked(look: Look, laid: number): string {
  if (look.of === 'screen') {
    const thin = (at: number) =>
      hexOf(1 - (1 - parseInt(look.hex.slice(at, at + 2), 16) / 255) * laid);
    const hex = laid < 1 ? `#${thin(1)}${thin(3)}${thin(5)}` : look.hex;
    return colourWritten({ ...look, hex });
  }
  // Near enough for a small square: how inks look is another thing on every paper.
  const [c, m, y, k] = look.inks.map((ink) => 1 - (ink / 100) * laid);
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

// ---- in words ----

/** The plain ones, with white, which a ground may well be. */
export const PLAIN = [['white', '#ffffff'], ...PLAIN_COLOURS] as const;
export const plainTold = (name: string) =>
  name === 'white' ? t('dials-white') : t(`ui-colour-${name}`);

const shareOf = (share: number) => t('dials-percent', { percent: numberTold(share * 100, 0) });
const inksTold = (inks: Inks) =>
  inks.map((ink, i) => `${'CMYK'[i]} ${numberTold(ink, 0)}`).join(' ');

/** What a design says as a colour, a shading or an image, in words. */
export function colourTold(said: string): string {
  const image = groundImageRead(said);
  if (image) return image.name || t('dials-image-unnamed');
  const round = shadingRead(said);
  if (round) return t(round.of === 'linear' ? 'dials-shade-linear' : 'dials-shade-round');
  const colour = colourRead(said);
  if (!colour) return said;
  const printed = colour.printed ? `, ${t(`dials-printed-${colour.printed}`)}` : '';
  return `${oneTold(colour)}${printed}`;
}
function oneTold(colour: Colour): string {
  if (colour.of === 'name') return nameTold(colour.name);
  if (colour.of === 'special')
    return colour.tint < 1 ? `${colour.name} ${shareOf(colour.tint)}` : colour.name;
  if (colour.of === 'inks') return inksTold(colour.inks);
  const plain = PLAIN.find(([, hex]) => hex === colour.hex);
  const told = plain ? plainTold(plain[0]) : colour.hex;
  return colour.shows < 1 ? `${told} ${shareOf(colour.shows)}` : told;
}
