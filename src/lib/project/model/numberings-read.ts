/**
 * What is kept of numberings, read: a numbering of an element, what is said by hand at a line or a place, and which
 * numberings are started and stopped at a paragraph. What cannot be read of one is left out, and takes nothing else with it.
 */

import {
  NUMBER_POSITIONS,
  NUMBERS,
  type Numbering,
  type NumberingsTurned,
  type NumberingTurned,
  type NumberPosition,
  type NumbersAgain,
  type NumberSaid,
  type NumbersSaid,
} from '$lib/api/numberings';

const recordOf = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const words = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const positionIn = (value: unknown): NumberPosition | undefined =>
  NUMBER_POSITIONS.find((one) => one === value);

const whole = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : undefined;

/** What is said of one number by hand; nothing where that is nothing. */
export function numberSaidIn(value: unknown): NumberSaid | null {
  const said = recordOf(value);
  if (!said) return null;
  const out: NumberSaid = {};
  if (words(said.number)) out.number = words(said.number);
  for (const key of ['counted', 'shown', 'again'] as const)
    if (typeof said[key] === 'boolean') out[key] = said[key];
  const position = positionIn(said.position);
  if (position) out.position = position;
  if (said.joined === true) out.joined = true;
  return Object.keys(out).length ? out : null;
}

/** What is said at a line in each numbering; nothing where that is nothing. */
export function numbersSaidIn(value: unknown): NumbersSaid | null {
  const out: NumbersSaid = {};
  for (const [id, one] of Object.entries(recordOf(value) ?? {})) {
    const said = numberSaidIn(one);
    if (id && said) out[id] = said;
  }
  return Object.keys(out).length ? out : null;
}

/** Where one numbering is started and stopped at a paragraph; nothing where that is nothing. */
export function numberingTurnedIn(value: unknown): NumberingTurned | null {
  const said = recordOf(value);
  const out: NumberingTurned = {};
  if (typeof said?.from === 'boolean') out.from = said.from;
  if (typeof said?.after === 'boolean') out.after = said.after;
  return Object.keys(out).length ? out : null;
}

/** The numberings that are started and stopped at a paragraph; nothing where none is. */
export function numberingsTurnedIn(value: unknown): NumberingsTurned | null {
  const out: NumberingsTurned = {};
  for (const [id, one] of Object.entries(recordOf(value) ?? {})) {
    const turned = numberingTurnedIn(one);
    if (id && turned) out[id] = turned;
  }
  return Object.keys(out).length ? out : null;
}

/** What is ticked and what is not, by names, as the kinds that a numbering counts; nothing where nothing is said. */
export function ticksIn(value: unknown): Record<string, boolean> | null {
  const out: Record<string, boolean> = {};
  for (const [id, on] of Object.entries(recordOf(value) ?? {}))
    if (id && typeof on === 'boolean') out[id] = on;
  return Object.keys(out).length ? out : null;
}

function againIn(value: unknown): NumbersAgain | undefined {
  if (value === 'page' || value === 'element' || value === 'start') return value;
  const at = words(recordOf(value)?.at);
  return at ? { at } : undefined;
}

/** A numbering as it is kept, with nothing in it that says nothing; nothing where it is none. */
export function numberingIn(value: unknown): Numbering | null {
  const said = recordOf(value);
  const id = words(said?.id);
  const numbers = NUMBERS.find((one) => one === said?.numbers);
  if (!said || !id || !numbers) return null;
  const out: Numbering = { id, numbers };
  for (const key of ['name', 'form', 'text', 'refers', 'begin'] as const)
    if (typeof said[key] === 'string' && said[key].trim())
      // The spaces about the words are a part of what is printed.
      out[key] = key === 'text' || key === 'refers' ? said[key] : said[key].trim();
  const every = whole(said.every);
  if (every && every > 0) out.every = every;
  const step = whole(said.step);
  if (step && step !== 1) out.step = step;
  if (typeof said.distance === 'number' && said.distance >= 0) out.distance = said.distance;
  for (const key of ['chosen', 'empty', 'fromParagraph'] as const)
    if (said[key] === true) out[key] = true;
  if (said.first === 'always' || said.first === 'never') out.first = said.first;
  const position = positionIn(said.position);
  if (position) out.position = position;
  const again = againIn(said.again);
  if (again) out.again = again;
  const kinds = ticksIn(said.kinds);
  if (kinds) out.kinds = kinds;
  const look = recordOf(said.look);
  if (look && Object.keys(look).length) out.look = look;
  return out;
}

/** Numberings that stand in a list, as those that are saved, each with an id of its own. How an element keeps its own is in `numberings-kept.ts`. */
export function numberingsIn(value: unknown): Numbering[] {
  const out: Numbering[] = [];
  for (const one of Array.isArray(value) ? value : []) {
    const read = numberingIn(one);
    if (read && !out.some(({ id }) => id === read.id)) out.push(read);
  }
  return out;
}

/** The ids that a list is kept as, each once. */
export const idsIn = (value: unknown): string[] => [
  ...new Set((Array.isArray(value) ? value : []).map(words).filter(Boolean)),
];

/** Whether two that were read say the same. */
export const saysSame = (a: unknown, b: unknown): boolean =>
  JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));

/** The same with its names in order, as what goes over in the shared document keeps none. */
const sorted = (value: unknown): unknown => {
  const record = recordOf(value);
  if (!record) return Array.isArray(value) ? value.map(sorted) : value;
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((key) => [key, sorted(record[key])]),
  );
};

// ---- what a numbering calls others ----

/** What is printed of a number, naming other numberings, `%{…}`, as `name` says of what it called them. */
export const othersNamed = (pattern: string, name: (had: string) => string): string =>
  pattern.replace(/%(?:%|\{([^}]*)\})/g, (sign, had: string | undefined) =>
    had === undefined ? sign : `%{${name(had)}}`,
  );

/** A numbering by the id that `now` says of its own, and naming others by theirs. */
export const withIds = (of: Numbering, now: (id: string) => string): Numbering => ({
  ...of,
  id: now(of.id),
  ...(typeof of.again === 'object' ? { again: { at: now(of.again.at) } } : {}),
  ...(of.text ? { text: othersNamed(of.text, now) } : {}),
  ...(of.refers ? { refers: othersNamed(of.refers, now) } : {}),
});
