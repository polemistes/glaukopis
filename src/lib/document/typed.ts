/**
 * For tests: the types that come with Glaukopis as their files have them, and their designs laid together as the core
 * lays them (`Templates::design_of`). How that is of each is in `crates/pages/src/tried/types.json`, which a test in the
 * core holds to what it does.
 */

import laidTogether from '../../../crates/pages/src/tried/types.json';
import type { Choice, ElementOfType, KindsOfType, Template } from '$lib/api/templates';
import { kindsOfDesign, type KindThere } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { asStep } from '$lib/project/model/design-paths';
import { laidOver, withChanges, type Said } from '$lib/project/model/laid';

const files = import.meta.glob('/resources/templates/*.json', {
  import: 'default',
  eager: true,
}) as Record<string, Partial<Template> & { id: string }>;
const plain = (
  import.meta.glob('/crates/pages/src/read/plain.json', {
    import: 'default',
    eager: true,
  }) as Record<string, Said>
)['/crates/pages/src/read/plain.json'];

/** Of each type: those whose designs are laid over the plain one, the nearest last; what is laid over that; and the one whose choices it offers. */
const laid = laidTogether as unknown as Record<
  string,
  { designs: string[]; besides: Said | null; choices: string | null }
>;

/** Every type as its file has it, by its id. */
export const TYPES = Object.fromEntries(Object.values(files).map((type) => [type.id, type]));

/** The design that lies under all others. */
export const plainDesign = (): Said => structuredClone(plain);

const chainOf = (id: string): string[] => {
  const base = TYPES[id].basedOn;
  return id === 'plain' ? [id] : [id, ...chainOf(base && TYPES[base] ? base : 'plain')];
};

/** What a file does not say is as the type it is based on has it, but for its design; and what there is to choose of that is with it. */
function filled<K extends keyof Template>(id: string, key: K): Template[K] | undefined {
  const { choices } = laid[id];
  const chain = key === 'choices' ? (choices ? [choices] : []) : chainOf(id);
  const says = chain.find((one) => TYPES[one][key] !== undefined);
  return says === undefined ? undefined : (TYPES[says][key] as Template[K]);
}

/** A type whole, as the core gives it. */
export function typeOf(id: string): Template {
  const elements = new Map<string, ElementOfType>();
  for (const one of [...laid[id].designs].reverse().concat('plain'))
    for (const element of TYPES[one].elements ?? [])
      if (!elements.has(element.id)) elements.set(element.id, element);
  const keys = [
    ...['style', 'called', 'contents', 'kinds', 'passageKinds', 'kindKeys'],
    ...['requirements', 'outputs', 'choices'],
  ] as (keyof Template)[];
  const from = keys.flatMap((key) => {
    const said = filled(id, key);
    return said === undefined ? [] : [[key, said]];
  });
  const { name, group, design, basedOn } = TYPES[id];
  return structuredClone({
    ...Object.fromEntries(from),
    ...{ id, name, group, description: '' },
    ...(basedOn ? { basedOn } : {}),
    ...(design ? { design } : {}),
    elements: [...elements.values()],
  }) as Template;
}

/** The design of a type, whole, as a document comes to hold it. */
export function designOfType(id: string): Said {
  const type = typeOf(id);
  const said: Said[] = laid[id].designs.map((one) => TYPES[one].design as Said);
  if (laid[id].besides) said.push(laid[id].besides);
  if (type.kindKeys) said.push({ keys: type.kindKeys });
  if (type.passageKinds.length)
    said.push({ kinds: Object.fromEntries(type.passageKinds.map((id) => [id, { menu: true }])) });
  return said.reduce((under, one) => laidOver(under, one) as Said, plainDesign());
}

/** The types whose files say kinds of paragraph and of words, which are those that are offered. */
const WITH_KINDS = Object.values(TYPES)
  .filter(({ design }) => !!(design as Said | undefined)?.kinds)
  .map(({ id }) => id);

/** The kinds that each of these types brings, as the core tells them (`Templates::kinds`), but for the order of the types. */
export const kindsOfTypes = (): KindsOfType[] =>
  WITH_KINDS.map((id) => {
    const { kinds, ordinary, styles, colours, fonts } = designOfType(id);
    return { id, design: { kinds, ordinary, styles, colours, fonts }, ownKinds: [] };
  });

/** Every kind that these types bring, once: for a text that is read by itself. */
export const KINDS: readonly KindThere[] = [
  ...new Map(
    WITH_KINDS.flatMap((id) => kindsOfDesign(designOfType(id))).map((kind) => [kind.id, kind]),
  ).values(),
];

/** The same as a design says them, and of how they look the sign of a break alone. */
export const KINDS_SAID = {
  kinds: Object.fromEntries(
    KINDS.map(({ id, name, basedOn, family, printed, asWritten }) => [
      id,
      {
        name,
        ...(basedOn ? { basedOn } : {}),
        [family === 'words' ? 'wordsMenu' : 'menu']: true,
        ...(printed === undefined ? {} : { printed }),
        ...(asWritten === undefined ? {} : { asWritten }),
      },
    ]),
  ),
  styles: Object.fromEntries(
    KINDS.filter(({ hasSign }) => hasSign).map(({ id }) => [id, { sign: '* * *' }]),
  ),
};

/** Has a document say all of these kinds itself, or those with some ids. */
export function giveKinds(project: Project, at = PROJECT, ids?: readonly string[]) {
  const said: Said = {};
  for (const [of, all] of Object.entries(KINDS_SAID))
    for (const [id, one] of Object.entries(all))
      if (!ids || ids.includes(id))
        for (const [what, value] of Object.entries(one)) said[`${of}/${id}/${what}`] = value;
  project.sayDesign(at, said);
}

/** One of the choices of a type, as its file has it. */
export const choiceOfType = (id: string, choice: string): Choice =>
  typeOf(id).choices!.find((one) => one.id === choice)!;

/** A design with what a document says otherwise laid in, and what a type has not, as the core gives them (`Design::for_type`). */
export function forType(design: Said | null, changes: readonly Said[]) {
  const whole = changes.reduce<Said>(
    (under, one) => withChanges(under, one),
    design ?? plainDesign(),
  );
  const kept: Said = {};
  const uses = (whole.uses ?? {}) as Said;
  // One that is said to be none is not there.
  for (const [name, one] of Object.entries(uses)) {
    if (name.startsWith('#')) kept[`uses/${asStep(name)}`] = one;
    if (name.startsWith('#') || one === null) delete uses[name];
  }
  const pages = (whole.pages ?? {}) as Record<string, Said>;
  const has = JSON.stringify(uses);
  for (const [name, said] of Object.entries(pages)) {
    if (!said.own || has.includes(JSON.stringify(name))) continue;
    kept[`pages/${asStep(name)}`] = said;
    delete pages[name];
  }
  return { design: whole, kept };
}
