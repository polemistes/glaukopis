/** What numberings are called: by the name the writer gave one, or else by what it numbers. */

import type { Numbering, Numbers } from '$lib/api/numberings';
import { has, t } from '$lib/i18n';

/** What a numbering numbers, in a word or two. */
export const numbersName = (numbers: Numbers): string => t(`numberings-of-${numbers}`);

/** What a numbering is called. */
export const nameOf = (of: Numbering): string => of.name?.trim() || numbersName(of.numbers);

/** What a setting of a numbering is called, where that is another name than its own (`Numbering`). */
const SETTINGS: Readonly<Record<string, string>> = {
  numbers: 'number',
  chosen: 'holds',
  fromParagraph: 'distance',
  look: 'format',
};
/** What a setting of a numbering is called, by the name that it has in one. */
export const settingName = (setting: string): string | null => {
  const id = `numberings-${SETTINGS[setting] ?? setting}`;
  return has(id) ? t(id) : null;
};

/** Names by the ids of what has them, each of which is another than those before it. */
export function toldApart(named: readonly (readonly [id: string, name: string])[]) {
  const out = new Map<string, string>();
  const taken = new Set<string>();
  const key = (name: string) => name.toLocaleLowerCase();
  for (const [id, name] of named) {
    if (out.has(id)) continue;
    let own = name;
    for (let n = 2; taken.has(key(own)); n++) own = `${name} (${n})`;
    taken.add(key(own));
    out.set(id, own);
  }
  return out;
}

/** What each of some numberings is called, by its id, where several may have the same name. */
export const namesOf = (all: readonly Numbering[]): Map<string, string> =>
  toldApart(all.map((of) => [of.id, nameOf(of)] as const));
