/**
 * The numbers at places in a text, as they are seen where one writes: in an editor (`editor/place-numbers.ts`) and in a
 * text that is drawn without one (`figures/hydrate.svelte.ts`), alike. A place is an element with nothing in it, so that
 * what reads the text there passes over it; what it shows is said of it, and drawn by the style sheet (app.css).
 *
 * One that is printed in the text shows its number. One that is not printed, or whose number stands in a margin, is a
 * faint sign, so that it can be pressed, moved and taken away. One that no numbering reaches, since the text was moved
 * elsewhere, shows what was typed in grey, and is on no page. One of the lines of the page is seen with the marks of
 * whitespace alone: what it says is of the line that it comes to stand in there.
 */

import Trash2 from '@lucide/svelte/icons/trash-2';
import type { Node } from 'prosemirror-model';
import { placesHeld } from '$lib/editor/base/field-marks';
import { t } from '$lib/i18n';
import { placesIn, type PlaceHere } from '$lib/project/model/in-lines';
import { isOfPages, positionOf, type NumberAt } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import type { RectLike } from '$lib/ui/floating';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { numbersOfTexts } from './counted.svelte';
import { typeNumber } from './field.svelte';
import { numberMenu } from './menu';

/** The text of an element, in the document of another. */
export interface TextOf {
  project: Project;
  /** The document that it is seen as part of. */
  at: string;
  element: string;
}

/** A number at a place, as it is seen. */
export interface PlaceShown {
  here: PlaceHere;
  /** Its number; a sign for one that is not seen as such; one that nothing reaches; one of the lines of the page. */
  as: 'number' | 'sign' | 'away' | 'page';
  words: string;
  /** Something is said of it by hand. */
  set: boolean;
  /** By which it is changed; nothing of one that nothing reaches. */
  number: NumberAt | null;
}

/** What stands for a number that is not known. */
const UNKNOWN = '#';

const keyOf = ({ steps, at }: Pick<PlaceHere, 'steps' | 'at'>) => `${JSON.stringify(steps)} ${at}`;

/** The numbers at places in a text, in the order they stand in, as they are seen. */
export function placesShown({ project, at, element }: TextOf): PlaceShown[] {
  const places = placesIn(project.blocksOf(element));
  if (!places.length) return [];
  const text = numbersOfTexts(project, at).texts.get(element);
  const byPlace = new Map<string, NumberAt[]>();
  for (const number of text?.numbers ?? []) {
    const of = text!.reaching.find((one) => one.n === number.n)?.of;
    if (of?.numbers !== 'places') continue;
    const key = keyOf(number.spot);
    byPlace.set(key, [...(byPlace.get(key) ?? []), number]);
  }
  return places.map((here): PlaceShown => {
    const { numbering, said } = here.place;
    const typed = said?.number ?? '';
    const away = { here, as: 'away', words: typed || UNKNOWN, set: false, number: null } as const;
    const found = text?.reaching.find(({ of }) => of.id === numbering);
    if (!found) return away;
    const { n, of } = found;
    const all = text!.reaching.map((one) => one.of);
    const spot = { steps: here.steps, at: here.at };
    const position = said?.position ?? positionOf(of);
    const set = !!said;
    /** The number of one that only the pages count. */
    const onPages: NumberAt = {
      ...{ n, spot, position, set, joined: false },
      ...{ label: typed || null, printed: null, refers: '' },
    };
    if (of.numbers === 'page-lines')
      return { here, as: 'page', words: typed || UNKNOWN, set, number: onPages };
    if (of.numbers !== 'places') return away;
    const inText = position === 'text';
    if (isOfPages(of, all))
      return inText && said?.shown !== false && said?.counted !== false
        ? { here, as: 'number', words: typed || UNKNOWN, set, number: onPages }
        : { here, as: 'sign', words: '', set, number: onPages };
    const number = byPlace.get(keyOf(here))?.find((one) => one.n === n);
    if (!number) return away;
    return inText && number.printed !== null
      ? { here, as: 'number', words: number.printed, set, number }
      : { here, as: 'sign', words: '', set, number };
  });
}

/** The class of a place, in an editor and in a drawn text. */
export const PLACE = 'place-number';

/** What each place that is drawn was last shown as. */
const drawn = new WeakMap<Element, TextOf & { root: ParentNode; shown: PlaceShown }>();

/**
 * Shows each place in what is drawn of a text as what it is. Those in a note, which no text is to have, are none. Whether
 * the text was read with all of them in it: an editor may have been told of a change before the project is.
 */
export function showPlaces(root: ParentNode, text: TextOf): boolean {
  const all = [...root.querySelectorAll<HTMLElement>(`.${PLACE}`)].filter(
    (el) => !el.closest('.footnote'),
  );
  if (!all.length) return true;
  const places = placesShown(text);
  if (places.length !== all.length) return false;
  for (const [nth, shown] of places.entries()) {
    const el = all[nth];
    drawn.set(el, { ...text, root, shown });
    say(el, 'as', shown.as);
    say(el, 'words', shown.words);
    say(el, 'set', shown.set ? '' : null);
  }
  return true;
}

function say(el: HTMLElement, name: string, value: string | null) {
  if (value === null) delete el.dataset[name];
  else if (el.dataset[name] !== value) el.dataset[name] = value;
}

/** What a place that is drawn is now: words may have been written before it since it was shown, which changed nothing of it but where it stands. */
function heldBy(el: Element) {
  const held = drawn.get(el);
  if (held) showPlaces(held.root, held);
  return drawn.get(el);
}

/** Opens the field in which another number is typed for one that is pressed. Whether there was one to change. */
export function pressPlace(el: Element, stands: RectLike = el.getBoundingClientRect()): boolean {
  const held = heldBy(el);
  const number = held?.shown.number;
  if (!number) return false;
  const rect = new DOMRect(stands.left, stands.top, stands.width, stands.height);
  typeNumber({ project: held.project, at: held.at, element: held.element, number, rect });
  return true;
}

/** The menu of a place that is drawn; nothing where it is not known. One that nothing reaches can be taken away. */
export function menuOfPlace(el: Element): MenuItem[] | null {
  const held = heldBy(el);
  if (!held) return null;
  const { project, at, element, shown } = held;
  if (shown.number)
    return numberMenu({ project, at, numbers: [{ element, number: shown.number }] });
  const { steps, at: so, place } = shown.here;
  const take = () => {
    project.checkpoint();
    project.takePlace({ element, steps, at: so }, place.numbering);
    project.checkpoint();
  };
  return [{ label: t('common-remove'), icon: Trash2, danger: true, action: take }];
}

/** The places that stand in the text of an editor, in their order: those of a note, which is to have none, are not among them. */
export function placesOfDoc(doc: Node): { node: Node; pos: number }[] {
  const out: { node: Node; pos: number }[] = [];
  if (!placesHeld(doc)) return out;
  doc.descendants((node, pos) => {
    // What names no numbering is not in the text as it is read.
    if (node.type.name === 'place' && node.attrs.numbering) out.push({ node, pos });
    return node.type.name !== 'footnote' && placesHeld(node) > 0;
  });
  return out;
}

/** What is printed of each place in a text as an editor holds it: for what is copied of it. */
export function numbersPrinted(doc: Node, text: TextOf): Map<Node, string> {
  const places = placesOfDoc(doc);
  const shown = places.length ? placesShown(text) : [];
  return new Map(
    places.map(({ node }, n) => [node, shown[n]?.as === 'number' ? shown[n].words : '']),
  );
}
