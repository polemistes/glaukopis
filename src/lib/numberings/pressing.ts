/**
 * The numbers of a text pressed, whether an editor holds it or it is drawn without one: a press opens the field over a number, a
 * drag takes it to another line, and the other button opens its menu. The text keeps its cursor meanwhile, as a number is no
 * place in it. Who has the text tells which number something drawn is of (`NumbersShown`); all that is done is done with the project.
 */

import type { Spot } from '$lib/api/pages';
import type { NumberAt } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import { openContextMenu } from '$lib/ui/menu.svelte';
import { dragNumber, type Landing } from './dragging.svelte';
import { typeNumber } from './field.svelte';
import { numberMenu } from './menu';
import { dropNumber, mayDrop } from './moving';
import { isFixed, isSameNumber, numberingOf, type NumberIn } from './numbers';
import { wordsOf } from './standing';

/** A text whose numbers are shown in an element of the window. */
export interface NumbersShown {
  project: Project;
  /** The element whose document it is shown as part of. */
  at: string;
  /** The element whose text it is. */
  element: string;
  /** The number that something drawn is of, as it is now; nothing where that can not be told, or nothing can be done with it. */
  of: (drawn: HTMLElement) => NumberAt | null | undefined;
  /** The numbers of all that is selected in the text. */
  selected?: () => readonly NumberAt[];
  /** Has the numbers that are not printed be drawn too, so that they are there to be pointed at. */
  all?: () => void;
  /** The place in the text at a point of the window, and where it is seen: where a number of *Places* is dropped. */
  placeAt?: (x: number, y: number) => { spot: Pick<Spot, 'steps' | 'at'>; rect: DOMRect } | null;
}

const NUMBER = '.line-number';

/** The texts that are shown now, by the elements they are shown in: a number is dragged from one to another. */
const texts = new Map<HTMLElement, () => NumbersShown>();

/** What a number would land on. */
interface On extends Landing {
  to: NumberIn;
}

/** The text of the same document that a point of the window is beside: the nearest of those as high. */
function textAt(x: number, y: number, project: Project, at: string) {
  let found: { root: HTMLElement; shown: NumbersShown; far: number } | null = null;
  for (const [root, of] of texts) {
    const shown = of();
    if (shown.project !== project || shown.at !== at) continue;
    const { left, right, top, bottom } = root.getBoundingClientRect();
    if (y < top || y > bottom) continue;
    const far = Math.max(left - x, x - right, 0);
    if (!found || far < found.far) found = { root, shown, far };
  }
  return found;
}

/** Where a number would come to stand at a point of the window: at the line of its numbering that begins last before it, of those it may come to. */
function landingAt(x: number, y: number, from: NumberIn, { project, at }: NumbersShown): On | null {
  const text = textAt(x, y, project, at);
  if (!text) return null;
  const { root, shown } = text;
  if (numberingOf(project, at, from.number)?.of.numbers === 'places')
    return placeUnder(x, y, from, text);
  shown.all?.();
  /** The last that begins over the point, or the first; nothing to land on where that is the number itself. */
  let found: { on: On | null } | null = null;
  for (const el of root.querySelectorAll<HTMLElement>(NUMBER)) {
    const number = shown.of(el);
    if (!number || number.n !== from.number.n) continue;
    const to = { element: shown.element, number };
    const isItself = isSameNumber(from, to);
    if (!isItself && !mayDrop(from, to)) continue;
    const rect = el.getBoundingClientRect();
    const line = (el.closest('p') ?? root).getBoundingClientRect();
    // Of two texts side by side, only the one under the pointer.
    if (x > line.right + 200 || x < line.left - 200) continue;
    if (found && rect.top > y) break;
    const { left, right } = line;
    const at = { left, right, top: rect.top, bottom: rect.bottom };
    found = { on: isItself ? null : { to, rect, line: at } };
  }
  return found?.on ?? null;
}

/** The same of a number that stands at a place: under the pointer, or where the line begins that the pointer is beside. */
function placeUnder(
  x: number,
  y: number,
  from: NumberIn,
  { root, shown }: { root: HTMLElement; shown: NumbersShown },
): On | null {
  const { left, right } = root.getBoundingClientRect();
  const found = shown.placeAt?.(Math.max(left + 2, Math.min(right - 2, x)), y);
  if (!found) return null;
  const { spot, rect } = found;
  const number = { ...from.number, spot };
  return {
    to: { element: shown.element, number },
    rect: new DOMRect(rect.left, rect.top - rect.height / 2, 0, 0),
    line: { left: rect.left - 1, right: rect.left + 1, top: rect.top, bottom: rect.bottom },
  };
}

/** The numbers that the menu of one is about: those of all that is selected, where it is among them. */
function menuOf(shown: NumbersShown, pressed: NumberIn): NumberIn[] {
  const selected = (shown.selected?.() ?? []).map((number) => ({ element: shown.element, number }));
  const alike = selected.filter((one) => one.number.n === pressed.number.n);
  return alike.some((one) => isSameNumber(one, pressed)) ? alike : [pressed];
}

/** Has the numbers that are drawn within an element be pressed, dragged and asked for their menu. The function returned ends it. */
export function numbersPressed(root: HTMLElement, shown: () => NumbersShown): () => void {
  const numberOf = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>(NUMBER) : null;
    const number = el && root.contains(el) ? shown().of(el) : null;
    const can = el && number && !isFixed(number);
    return can ? { el, pressed: { element: shown().element, number } } : null;
  };
  const ondown = (event: PointerEvent) => {
    const found = numberOf(event.target);
    if (!found || found.pressed.number.label === null) return;
    const now = shown();
    dragNumber<On>(event, {
      label: wordsOf(found.pressed.number),
      over: (x, y) => landingAt(x, y, found.pressed, now),
      drop: ({ to }) => dropNumber(now.project, now.at, found.pressed, to),
    });
  };
  // The text keeps its cursor, and gets no editor by it: the number is not a place in it.
  const onmouse = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || !event.target.closest(NUMBER)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const onclick = (event: MouseEvent) => {
    const found = numberOf(event.target);
    if (!found) return;
    onmouse(event);
    const { project, at } = shown();
    typeNumber({ project, at, ...found.pressed, rect: found.el.getBoundingClientRect() });
  };
  const oncontextmenu = (event: MouseEvent) => {
    const found = numberOf(event.target);
    if (!found) return;
    const { project, at } = shown();
    openContextMenu(event, numberMenu({ project, at, numbers: menuOf(shown(), found.pressed) }));
  };
  texts.set(root, shown);
  root.addEventListener('pointerdown', ondown);
  root.addEventListener('mousedown', onmouse);
  root.addEventListener('click', onclick);
  root.addEventListener('contextmenu', oncontextmenu);
  return () => {
    texts.delete(root);
    root.removeEventListener('pointerdown', ondown);
    root.removeEventListener('mousedown', onmouse);
    root.removeEventListener('click', onclick);
    root.removeEventListener('contextmenu', oncontextmenu);
  };
}
