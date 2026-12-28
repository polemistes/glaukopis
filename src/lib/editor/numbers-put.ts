/**
 * *Number*, *Place numbers* and *Make numbers of all like this…*: what an editor asks of the numberings of places
 * (`numberings/putting.svelte.ts`, `numberings/making.ts`), as items of a menu and as a key.
 */

import ListOrdered from '@lucide/svelte/icons/list-ordered';
import Milestone from '@lucide/svelte/icons/milestone';
import { TextSelection, type Command } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { Spot } from '$lib/api/pages';
import type { ParagraphBlock } from '$lib/api/text';
import { t } from '$lib/i18n';
import { namesAt, ownerIn } from '$lib/numberings/changing';
import { askLike } from '$lib/numberings/like.svelte';
import { makeNumbers } from '$lib/numberings/making';
import { nameOf } from '$lib/numberings/names';
import {
  asOneStep,
  nextPlace,
  placingMade,
  placingsAt,
  putting,
} from '$lib/numberings/putting.svelte';
import { foundIn, likeAt, type Like, type Typed } from '$lib/numberings/typed';
import { paragraphsOf } from '$lib/project/model/numberings';
import type { Reached } from '$lib/project/model/numberings-reach';
import { sameWay } from '$lib/project/model/spots';
import { keysFor } from '$lib/shell/keys.svelte';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import { selectedAt, spotAt } from './base/places';
import { rectAt } from './base/ui.svelte';
import { textIn } from './place-numbers.svelte';
import type { TextOf } from '$lib/numberings/places';

/** Where the cursor is in the text of an element, or what is selected in one paragraph of it; nothing where no number can stand. */
function selectedIn(view: EditorView): (TextOf & { spot: Spot; to: number }) | null {
  const text = textIn(view);
  const { $from, $to, from, to } = view.state.selection;
  if (!text || !view.editable || $from.parent.type.name !== 'paragraph') return null;
  const spot = { element: text.element, ...spotAt(view.state.doc, from, 'body') };
  if (!text.project.takesPlace(spot)) return null;
  const isIn = $from.sameParent($to) && to > from;
  return { ...text, spot, to: isIn ? spotAt(view.state.doc, to, 'body').at : spot.at };
}

/** What is typed where something is selected, where that is a number with signs about it, or a sign; and what else is like it. */
function typedIn(view: EditorView): (TextOf & { typed: Typed; like: Like }) | null {
  const selected = selectedIn(view);
  if (!selected || selected.to <= selected.spot.at) return null;
  const { project, at, element, spot, to } = selected;
  const p = paragraphAt(project.blocksOf(element), spot.steps);
  const like = p && likeAt(p.content, spot.at, to);
  const typed = like && foundIn(p.content, like).find((one) => one.at < to && one.to > spot.at);
  return typed
    ? { project, at, element, like, typed: { element, steps: spot.steps, ...typed } }
    : null;
}

function paragraphAt(blocks: Parameters<typeof paragraphsOf>[0], steps: Spot['steps']) {
  let found: ParagraphBlock | null = null;
  for (const one of paragraphsOf(blocks)) if (sameWay(one.steps, steps)) found = one.p;
  return found;
}

/**
 * Puts the next number where the cursor is, or in the place of a number that is selected, which it then says; of the
 * numbering given, or of the one of places that holds there, which is made where there is none. Whether it could be.
 */
export function insertNumber(view: EditorView, of?: Reached): boolean {
  const selected = selectedIn(view);
  if (!selected) return false;
  const { project, at, element, spot } = selected;
  const said = typedIn(view);
  let stands = spot;
  if (said) {
    const which = of ?? placingsAt(project, at, element)[0];
    const anew = { element: ownerIn(project, at, element), draft: { numbers: 'places' as const } };
    makeNumbers(project, at, [said.typed], which ?? anew);
    stands = { ...spot, at: said.typed.at };
  } else if (!nextPlace(project, at, spot, of)) return false;
  // The writing goes on after it.
  const { state } = view;
  const after = selectedAt(state.doc, stands.steps, stands.at + 1, stands.at + 1);
  if (after && !after.thing)
    view.dispatch(state.tr.setSelection(TextSelection.create(state.doc, after.from)));
  view.focus();
  return true;
}

/** The numberings of places to choose among, by their names, for something that is done with one. */
function chosenAmong(
  { project, at, element }: TextOf,
  does: (of: Reached) => void,
  isChecked: (of: Reached) => boolean = () => false,
): MenuItem[] {
  const names = namesAt(project, at, element);
  return placingsAt(project, at, element).map((one) => ({
    label: names.get(one.of.id) ?? nameOf(one.of),
    checked: isChecked(one) || undefined,
    action: () => does(one),
  }));
}

/** The key of *Number*: where several numberings can have it, their names are shown to choose among. */
export const numberKey: Command = (_state, _dispatch, view) => {
  const selected = view && selectedIn(view);
  if (!selected) return false;
  const among = chosenAmong(selected, (of) => insertNumber(view, of));
  if (among.length > 1)
    openMenu(rectAt(view, view.state.selection.from), among, { align: 'start' });
  else insertNumber(view);
  return true;
};

/** An item of a menu that is done with one numbering of places, or has their names under it where there are more. */
function withOne(
  item: { label: string; icon: typeof Milestone; shortcut?: string },
  text: TextOf | null,
  does: (of?: Reached) => void,
  isChecked: (of: Reached) => boolean = () => false,
): MenuItem {
  const { label, icon, shortcut } = item;
  const among = text ? chosenAmong(text, does, isChecked) : [];
  if (among.length > 1) return { kind: 'submenu', label, icon, items: among };
  const checked = among[0] && 'checked' in among[0] ? among[0].checked : undefined;
  return { label, icon, shortcut, checked, disabled: !text, action: () => does() };
}

/** Turns *Place numbers* on for a numbering, or off where it is on for that. */
function placeNumbers({ project, at, element }: TextOf, of?: Reached) {
  const reached = of ?? placingsAt(project, at, element)[0];
  if (reached && isPlacing(reached)) return putting.end();
  const which =
    reached ?? asOneStep(project, () => placingMade(project, ownerIn(project, at, element)));
  if (which) putting.begin(project, at, which, element);
}
const isPlacing = ({ of, at }: Reached) => putting.on?.of.id === of.id && putting.on.at === at;

/** What the menu *Insert* has of numbers at places, each as an item where the cursor is, or what is selected: *Number*. */
export const numberToInsert = (view: EditorView): MenuItem =>
  withOne(
    { label: t('editor-number'), icon: Milestone, shortcut: keysFor('writing-number') },
    selectedIn(view),
    (of) => insertNumber(view, of),
  );
/** *Place numbers*, ticked while it is on. */
export function numbersToPlace(view: EditorView): MenuItem {
  const text = textIn(view);
  return withOne(
    { label: t('editor-place-numbers'), icon: ListOrdered },
    text,
    (of) => text && placeNumbers(text, of),
    isPlacing,
  );
}
/** *Make numbers of all like this…*, grey where no number that was typed is selected. */
export function numbersLikeThis(view: EditorView): MenuItem {
  const said = typedIn(view);
  return {
    label: t('editor-numbers-like-this'),
    disabled: !said,
    action: () => said && askLike(said),
  };
}

export const numberItems = (view: EditorView): MenuItem[] => [
  numberToInsert(view),
  numbersToPlace(view),
  numbersLikeThis(view),
];

/** *Make numbers of all like this…* where a number that was typed is selected, and nothing where none is. */
export const likeThisItems = (view: EditorView): MenuItem[] =>
  typedIn(view) ? [numbersLikeThis(view)] : [];
