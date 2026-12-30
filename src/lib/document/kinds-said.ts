/**
 * What a document says of a kind besides how it looks, which its design has (`kinds/<id>`): what a paragraph
 * that is given the kind begins with (`begins`), whether it is printed and whether it is kept as written (`printed`,
 * `asWritten`), and in which of the two menus of kinds it stands (`menu`, `wordsMenu`); and which kind Ctrl+Alt with a digit
 * gives (`keys/<digit>`). The ordinary kind is as any other in all of it, and which one that is the design says too
 * (`ordinary`). A type says the menu of paragraphs and the keys by themselves
 * (`passageKinds`, `kindKeys`), and the core puts them in its design (`Templates::design_of`). What a caption begins with
 * is said for images, tables and equations (`captions.ts`), and not of its kind.
 *
 * What is here writes in the project and makes no step of undo: whoever calls it does.
 */

import type { Inline } from '$lib/api/text';
import type { KindFamily } from '$lib/api/documents';
import { kindsAt, type KindThere } from '$lib/project/model/document-kinds';
import {
  CAPTION_KINDS,
  isAsWritten,
  isDraft,
  isOfWords,
  ordinaryIn,
  ordinaryKind,
  type BasedKind,
} from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { beginsOf, captionRead, type CaptionSaid } from './captions';
import { asStep } from '$lib/project/model/design-paths';
import { sayDesignIn } from './designs';
import { heldAt, holderOf, typesetAt } from './documents.svelte';
import { isRecord, valueAt, type Said } from '$lib/project/model/laid';
import { designReader } from './levels';

/** The digits that a kind can have a key by; 0 always gives the ordinary one. */
export const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/** What is said of one kind, as it is in the document. */
export interface KindSaid {
  begins: CaptionSaid;
  /** The digit of its key; empty where it has none. */
  key: string;
  /** Whether it is printed, or a note to oneself. */
  printed: boolean;
  /** Whether every space and sign of it stays as it is typed. */
  asWritten: boolean;
  /** Whether it stands in the menu of the kinds of paragraph, and in that of the kinds of words. */
  menu: boolean;
  wordsMenu: boolean;
}

/** Whether a kind is for words and for no paragraph, by the menus that it stands in. */
export const isOfWordsAlone = ({ menu, wordsMenu }: Pick<KindSaid, 'menu' | 'wordsMenu'>) =>
  wordsMenu && !menu;

/** Of a kind that is being made for paragraphs or for words, based on another, where nothing else is said. */
export const kindBegun = (
  family: KindFamily,
  basedOn: string,
  own: readonly BasedKind[],
): KindSaid => ({
  begins: { text: '', kind: '' },
  key: '',
  ...settingsOf(basedOn, own),
  menu: family === 'paragraph',
  wordsMenu: family === 'words',
});

/** Whether a kind is printed and kept as written; where it is based on nothing, it is printed, and not kept so. */
const settingsOf = (kind: string, own: readonly BasedKind[]) => ({
  printed: !kind || !isDraft(kind, own),
  asWritten: !!kind && isAsWritten(kind, own),
});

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
export const saysBegins = (kind: string): boolean => !CAPTION_KINDS.includes(kind);

/** What says in a design whether a kind stands in the menu of paragraphs, and in that of words. */
const MENUS: Readonly<Record<KindFamily, string>> = { paragraph: 'menu', words: 'wordsMenu' };

/**
 * Whether a kind stands in one of the two menus, by what a design says of it, `kinds/<id>` there: as that says, and where it
 * says nothing of either, in the menu of paragraphs, but one of words alone (`ofWords`) in that of words.
 */
export function standsInMenu(said: unknown, ofWords: boolean, menu: KindFamily): boolean {
  const is = (of: KindFamily) => (isRecord(said) ? said[MENUS[of]] : undefined);
  const now = is(menu);
  if (typeof now === 'boolean') return now;
  if ([is('paragraph'), is('words')].some((one) => typeof one === 'boolean')) return false;
  return ofWords === (menu === 'words');
}

/** Whether a kind of the document of an element stands in one of the two menus. */
export function isInMenu(
  project: Project,
  element: string,
  kind: string,
  menu: KindFamily,
): boolean {
  const at = typesetAt(project, element);
  const said = designReader(project, at)(`kinds/${asStep(kind)}`);
  return standsInMenu(said, isOfWords(kind, kindsAt(project, at)), menu);
}

/**
 * The kinds of the document of an element that stand in one of the two menus: the ordinary one, then those that its type
 * names in an order (`passageKinds`), and the others by what they are called (`named`).
 */
export function kindsInMenu(
  project: Project,
  element: string,
  menu: KindFamily,
  named: (id: string) => string,
): KindThere[] {
  const at = typesetAt(project, element);
  const order = [
    ordinaryIn(kindsAt(project, at)),
    ...(heldAt(project, at)?.type.passageKinds ?? []),
  ];
  const place = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
  return kindsAt(project, at)
    .filter(({ id }) => isInMenu(project, at, id, menu))
    .sort((a, b) => place(a.id) - place(b.id) || named(a.id).localeCompare(named(b.id)));
}

/** What is said of a kind in the document of an element. */
export function kindSaid(project: Project, element: string, kind: string): KindSaid {
  const at = typesetAt(project, element);
  const read = designReader(project, at);
  const keys = Object.entries(kindKeysAt(project, at));
  return {
    begins: captionRead(saysBegins(kind) ? read(`kinds/${asStep(kind)}/begins`) : null),
    key: keys.find(([, of]) => of === kind)?.[0] ?? '',
    ...settingsOf(kind, kindsAt(project, at)),
    menu: isInMenu(project, at, kind, 'paragraph'),
    wordsMenu: isInMenu(project, at, kind, 'words'),
  };
}

/** What a kind would be where the document said nothing of it: as its type says, or what it is based on, or what it was made for. */
function unsaid(project: Project, at: string, kind: string, typed: Said) {
  const own = kindsAt(project, at);
  const mine = own.find(({ id }) => id === kind);
  const basis = settingsOf(mine?.basedOn?.trim() ?? '', own);
  const { printed, asWritten } = typed;
  const ofWords = (project.passageKind(kind)?.family ?? 'paragraph') === 'words';
  return {
    printed: typeof printed === 'boolean' ? printed : basis.printed,
    asWritten: typeof asWritten === 'boolean' ? asWritten : basis.asWritten,
    menu: standsInMenu(typed, ofWords, 'paragraph'),
    wordsMenu: standsInMenu(typed, ofWords, 'words'),
  };
}

/**
 * Says something of a kind in the document of an element, and nothing where it is so already without that. A key that it is
 * given is taken from the kind that had it, and it has one key. The two menus are said together, since a design that says
 * one alone says by that what the kind is of.
 */
export function sayKind(
  project: Project,
  element: string,
  kind: string,
  { begins, key, ...now }: Partial<KindSaid>,
) {
  const { holder } = holderOf(project, element);
  const changes: Record<string, unknown> = {};
  const path = `kinds/${asStep(kind)}`;
  const typed = heldAt(project, holder)?.design;
  const ofType = valueAt(typed, path);
  if (begins && saysBegins(kind))
    // What begins with nothing is said no more, but where the type has it otherwise.
    changes[`${path}/begins`] =
      begins.text.trim() || valueAt(typed, `${path}/begins`) ? begins : undefined;
  const without = unsaid(project, holder, kind, isRecord(ofType) ? ofType : {});
  for (const what of ['printed', 'asWritten'] as const)
    if (now[what] !== undefined)
      changes[`${path}/${what}`] = now[what] === without[what] ? undefined : now[what];
  if (now.menu !== undefined || now.wordsMenu !== undefined) {
    const { menu, wordsMenu } = { ...kindSaid(project, holder, kind), ...now };
    const isAsWithout = menu === without.menu && wordsMenu === without.wordsMenu;
    changes[`${path}/menu`] = isAsWithout ? undefined : menu;
    changes[`${path}/wordsMenu`] = isAsWithout ? undefined : wordsMenu;
  }
  if (key !== undefined) {
    for (const [digit, of] of Object.entries(kindKeysAt(project, holder)))
      if (of === kind && digit !== key)
        changes[`keys/${digit}`] = valueAt(typed, `keys/${digit}`) === undefined ? undefined : null;
    if (key) changes[`keys/${key}`] = kind;
  }
  sayDesignIn(project, holder, changes);
}

/** Says which kind is the ordinary one of the document of an element; nothing where its type says the same. */
export function sayOrdinary(project: Project, element: string, kind: string) {
  const { holder } = holderOf(project, element);
  const typed = valueAt(heldAt(project, holder)?.design, 'ordinary');
  const ofType = typeof typed === 'string' && typed.trim() ? typed : ordinaryKind();
  sayDesignIn(project, holder, { ordinary: kind === ofType ? undefined : kind });
}

/** What a paragraph in the text of an element begins with that is given a kind, with a space after it to write on from; nothing where nothing is said. */
export const kindBegins = (project: Project, element: string, kind: string): Inline[] =>
  beginsOf(project, element, kindSaid(project, element, kind).begins);
