/**
 * What a document says of a kind of paragraph besides how it looks, which its design has: what a paragraph
 * that is given the kind begins with, and whether it stands in the menu of the kinds (`kinds/<id>/begins` and
 * `kinds/<id>/menu`); and which kind Ctrl+Alt with a digit gives (`keys/<digit>`). A type says the last two
 * (`passageKinds`, `kindKeys`), and the core puts them in its design (`Templates::design_of`). What a caption begins with
 * is said for images, tables and equations (`captions.ts`), and not of its kind.
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { Inline } from '$lib/api/text';
import { CAPTION_KINDS, renamed } from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { beginsOf, captionRead, type CaptionSaid } from './captions';
import { asStep } from './design-paths';
import { sayDesignIn } from './designs';
import { heldAt, holderOf, typesetAt } from './documents.svelte';
import { isRecord, valueAt } from './laid';
import { designReader } from './levels';

/** The kind that every document has on Ctrl+Alt+0 and in its menu, and that begins with nothing. */
const TEXT = 'text';
/** The digits that a kind can have a key by; 0 is always text. */
export const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/** What is said of one kind of paragraph. */
export interface KindSaid {
  begins: CaptionSaid;
  /** The digit of its key; empty where it has none. */
  key: string;
  /** Whether it stands in the menu of the kinds; nothing where nobody has said it, and it stands there where a text is of it. */
  menu: boolean | undefined;
}

/** Of a kind that is being made. */
export const NOTHING_SAID: KindSaid = {
  begins: { text: '', kind: '' },
  key: '',
  menu: undefined,
};

/** The kinds that digits give in the document of an element, by the digit. */
export function kindKeysAt(project: Project, element: string): Record<string, string> {
  const said = designReader(project, typesetAt(project, element))('keys');
  return Object.fromEntries(
    Object.entries(isRecord(said) ? said : {}).filter(
      (one): one is [string, string] => typeof one[1] === 'string' && !!one[1],
    ),
  );
}

/** Whether what a paragraph of a kind begins with is said of the kind: not of *Caption* and *Table caption*. */
export const saysBegins = (kind: string): boolean => !CAPTION_KINDS.includes(renamed(kind));

/** Which kinds are said to stand in the menu, or not to. */
export function menuSaid(project: Project, element: string): Record<string, boolean> {
  const read = designReader(project, typesetAt(project, element));
  const said = read('kinds');
  const out: Record<string, boolean> = {};
  for (const kind of Object.keys(isRecord(said) ? said : {})) {
    const menu = read(`kinds/${asStep(kind)}/menu`);
    if (typeof menu === 'boolean') out[kind] = menu;
  }
  return out;
}

/** What is said of a kind in the document of an element. */
export function kindSaid(project: Project, element: string, kind: string): KindSaid {
  const at = typesetAt(project, element);
  const read = designReader(project, at);
  const menu = read(`kinds/${asStep(kind)}/menu`);
  const keys = Object.entries(kindKeysAt(project, at));
  return {
    begins: captionRead(saysBegins(kind) ? read(`kinds/${asStep(kind)}/begins`) : null),
    key: keys.find(([, of]) => renamed(of) === renamed(kind))?.[0] ?? '',
    menu: typeof menu === 'boolean' ? menu : undefined,
  };
}

/** Says something of a kind in the document of an element. A key that it is given is taken from the kind that had it, and it has one key. */
export function sayKind(
  project: Project,
  element: string,
  kind: string,
  { begins, key, menu }: Partial<KindSaid>,
) {
  if (kind === TEXT) return;
  const { holder } = holderOf(project, element);
  const changes: Record<string, unknown> = {};
  const path = `kinds/${asStep(kind)}`;
  const typed = heldAt(project, holder)?.design;
  if (begins && saysBegins(kind))
    // What begins with nothing is said no more, but where the type has it otherwise.
    changes[`${path}/begins`] =
      begins.text.trim() || valueAt(typed, `${path}/begins`) ? begins : undefined;
  if (menu !== undefined) changes[`${path}/menu`] = menu;
  if (key !== undefined) {
    for (const [digit, of] of Object.entries(kindKeysAt(project, holder)))
      if (renamed(of) === renamed(kind) && digit !== key)
        changes[`keys/${digit}`] = valueAt(typed, `keys/${digit}`) === undefined ? undefined : null;
    if (key) changes[`keys/${key}`] = kind;
  }
  sayDesignIn(project, holder, changes);
}

/** What a paragraph in the text of an element begins with that is given a kind, with a space after it to write on from; nothing where nothing is said. */
export const kindBegins = (project: Project, element: string, kind: string): Inline[] =>
  kind === TEXT ? [] : beginsOf(project, element, kindSaid(project, element, kind).begins);
