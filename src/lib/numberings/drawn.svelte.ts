/**
 * The numbers in a text that is drawn without an editor (`figures/html.ts`), put in once the text is there, and again where the numbers
 * are others: so a line written in one text gives those of the texts after it other numbers, and none of them is made anew for it. Those
 * that are not printed are put in when the pointer first comes over the text, to be seen where one points.
 */

import type { Spot, Step } from '$lib/api/pages';
import type { Block, ParagraphBlock } from '$lib/api/text';
import type { NumberAt } from '$lib/project/model/numberings';
import { paragraphsOf } from '$lib/project/model/numberings';
import type { Project } from '$lib/project/model/project.svelte';
import { ASIDE, layAside } from './aside';
import type { NumberedText } from './counted.svelte';
import { numbersMeant, numbersOfLines, type NumberIn } from './numbers';
import { numbersPressed } from './pressing';
import { numberElement, standsAt, type Stands } from './standing';

export interface NumbersDrawn {
  /** What was put into the element: given anew, the numbers are put in anew. */
  html: string;
  /** The text that it was made of. */
  blocks: readonly Block[];
  numbered: NumberedText | undefined;
  project: Project;
  /** The element whose document it is shown as part of, and the one whose text it is. */
  at: string;
  element: string;
}

/** A paragraph as it is drawn. */
interface Drawn {
  el: HTMLElement;
  p: ParagraphBlock;
  steps: Step[];
}

/** What stands in a line as one sign, whatever is drawn of it. */
const SIGNS =
  '.citation, .math, .crossref, .doc-field, .linemark, .footnote, .hard-break, [data-numbering]';
/** What is no part of the text. */
const NO_TEXT = '.line-number, .line-margin, .review-removed';

const keyOf = (steps: readonly Step[]) => JSON.stringify(steps);

/** The paragraphs of a text, each with what is drawn of it: they stand in the same order. */
function paragraphsIn(root: HTMLElement, blocks: readonly Block[]): Drawn[] {
  const all = root.querySelectorAll('p');
  return [...paragraphsOf(blocks)].flatMap(({ p, steps }, n) =>
    all[n] ? [{ el: all[n], p, steps }] : [],
  );
}

/** Where the lines of a paragraph begin, and where numbers of its places stand, by the letters. */
function marksOf(p: ParagraphBlock): { lines: number[]; places: number[] } {
  const out = { lines: [0], places: [] as number[] };
  let at = 0;
  for (const i of p.content) {
    if (i.kind === 'place') out.places.push(at);
    at += i.kind === 'text' ? i.text.length : 1;
    if (i.kind === 'break') out.lines.push(at);
  }
  return out;
}

/** What stands directly in a paragraph and holds something: the marks of a review may be about it. */
function directly(el: HTMLElement, inside: Element): Element {
  let at = inside;
  while (at.parentElement && at.parentElement !== el) at = at.parentElement;
  return at;
}

/** A number to be put in. */
interface Put {
  number: NumberAt;
  stands: Stands;
  made: HTMLElement;
}

/** Puts the numbers of a paragraph where they stand. */
function put({ el, p }: Drawn, numbers: readonly Put[]) {
  const { lines, places } = marksOf(p);
  const ofText = (one: Element) => !one.closest('.footnote');
  const breaks = [...el.querySelectorAll('.hard-break')].filter(ofText);
  const marks = [...el.querySelectorAll('[data-numbering]')].filter(ofText);
  const byLine = new Map<number, Put[]>();
  for (const one of numbers) {
    const place = one.made.dataset.place === undefined ? -1 : places.indexOf(one.number.spot.at);
    if (place >= 0) {
      if (marks[place]) directly(el, marks[place]).after(one.made);
      continue;
    }
    const line = lines.indexOf(one.number.spot.at);
    if (line >= 0) byLine.set(line, [...(byLine.get(line) ?? []), one]);
  }
  for (const [line, here] of byLine) {
    if (line && !breaks[line - 1]) continue;
    let next = line ? directly(el, breaks[line - 1]).nextSibling : el.firstChild;
    const putThere = (is: (stands: Stands) => boolean) => {
      for (const { made, stands } of here) if (is(stands)) el.insertBefore(made, next);
    };
    // One over the line first, so that those in the margin stand at the line itself.
    putThere((stands) => stands === 'above');
    putThere((stands) => stands === 'left' || stands === 'right');
    // Those in the text stand before its words, and after how far the line is set in.
    while (next instanceof Element && next.matches('.run-label, .line-margin, .linemark'))
      next = next.nextSibling;
    putThere((stands) => stands === 'text');
  }
}

/** How far into a paragraph something in it is. */
function lettersTo(el: HTMLElement, node: Node, offset: number): number {
  let at = 0;
  const walk = (parent: Node): boolean => {
    if (parent === node && !(parent instanceof Text) && offset === 0) return true;
    for (const [n, child] of [...parent.childNodes].entries()) {
      if (parent === node && !(node instanceof Text) && n === offset) return true;
      if (child instanceof Text) {
        if (child === node) {
          at += offset;
          return true;
        }
        at += child.length;
      } else if (child instanceof Element) {
        if (child.matches(NO_TEXT)) {
          if (child.contains(node)) return true;
        } else if (child.matches(SIGNS)) {
          if (child.contains(node)) return true;
          at++;
        } else if (walk(child)) return true;
      }
    }
    return parent === node;
  };
  walk(el);
  return at;
}

/** What was pressed for its menu in a text that is drawn: a line, by its paragraph and its numbers. */
export interface PressedLine {
  element: string;
  steps: Step[];
  /** The kind of the paragraph. */
  kind: string;
  numbers: NumberIn[];
}

let pressed: (PressedLine & { when: number }) | null = null;

/**
 * What was pressed for its menu in the text of an element that was drawn without an editor. The press gives the text its editor,
 * which has nothing in it yet when the menu is asked for. It is told once, and right after the press.
 */
export function takePressed(element: string): PressedLine | null {
  const was = pressed;
  pressed = null;
  return was?.element === element && performance.now() - was.when < 1000 ? was : null;
}

/** For an element that a text is drawn in, with what `blocksHtml` makes of it. */
export function numbersDrawn(root: HTMLElement, given: NumbersDrawn) {
  let now = given;
  let isAll = false;
  let stop = () => {};
  let drawn = new WeakMap<HTMLElement, NumberAt>();
  let paragraphs: Drawn[] = [];

  const paragraphsNow = () =>
    paragraphs.length ? paragraphs : (paragraphs = paragraphsIn(root, now.blocks));

  const draw = () => {
    // Also those of another time, which WebKit gives back with what it parsed before.
    for (const old of root.querySelectorAll('.line-number')) old.remove();
    drawn = new WeakMap();
    paragraphs = [];
    const { numbered } = now;
    if (numbered?.numbers.length) {
      const of = new Map(numbered.reaching.map((one) => [one.n, one.of]));
      const byWay = new Map(paragraphsNow().map((one) => [keyOf(one.steps), one]));
      const byParagraph = new Map<Drawn, Put[]>();
      for (const number of numbered.numbers) {
        // What was changed by hand is seen with the signs of formatting, also where no number is.
        if (!isAll && number.printed === null && !number.set) continue;
        const numbering = of.get(number.n);
        const stands = numbering && standsAt(number, numbering);
        const at = stands && byWay.get(keyOf(number.spot.steps));
        if (!stands || !at) continue;
        const made = numberElement(number, numbering, stands);
        drawn.set(made, number);
        const others = byParagraph.get(at);
        if (others) others.push({ number, stands, made });
        else byParagraph.set(at, [{ number, stands, made }]);
      }
      for (const [at, numbers] of byParagraph) put(at, numbers);
    }
    layAll();
  };
  const all = () => {
    if (isAll) return;
    isAll = true;
    draw();
  };

  // Those at places within the text stand beside the lines that these fall in.
  const layAll = () => {
    const any = !!root.querySelector(ASIDE);
    if (any) layAside(root);
    if (!resized) return;
    resized.disconnect();
    if (any) resized.observe(root);
  };
  let frame = 0;
  const resized =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => layAside(root));
        })
      : null;

  const begin = () => {
    stop();
    // Once what is given has been put into the page.
    stop = $effect.root(() => {
      $effect(() => draw());
    });
  };
  begin();

  // The margin is beside the text, and within what is around it.
  const around = root.closest<HTMLElement>('[data-section]') ?? root;
  const comes = () => {
    around.removeEventListener('pointermove', comes);
    all();
  };
  around.addEventListener('pointermove', comes, { passive: true });

  const letGo = numbersPressed(root, () => ({
    project: now.project,
    at: now.at,
    element: now.element,
    of: (el) => drawn.get(el),
    all,
    placeAt,
  }));

  const caretAt = (x: number, y: number) => {
    const caret = document.caretRangeFromPoint?.(x, y);
    const node = caret?.startContainer;
    const at = node && paragraphsNow().find(({ el }) => el.contains(node));
    return at && caret
      ? { at, caret, so: lettersTo(at.el, caret.startContainer, caret.startOffset) }
      : null;
  };
  function placeAt(x: number, y: number) {
    const found = caretAt(x, y);
    const rect = found?.caret.getClientRects()[0] ?? found?.caret.getBoundingClientRect();
    if (!found || !rect) return null;
    const spot: Pick<Spot, 'steps' | 'at'> = { steps: found.at.steps, at: found.so };
    return { spot, rect };
  }

  const onmousedown = (event: MouseEvent) => {
    if (event.button !== 2 && !event.ctrlKey) return;
    const on = event.target instanceof Element ? event.target : null;
    // A number has a menu of its own, and so has a table.
    if (on?.closest('.line-number, table, .footnote')) return;
    const p = on?.closest('p');
    const at = paragraphsNow().find(({ el }) => el === p);
    if (!at) return;
    const so = caretAt(event.clientX, event.clientY)?.so ?? 0;
    const { lines } = marksOf(at.p);
    const from = lines.findLast((line) => line <= so) ?? 0;
    const { project, element } = now;
    const line = { from, to: from };
    const numbers = numbersMeant(project, now.at, element, (all) =>
      numbersOfLines(all, at.steps, line),
    );
    pressed = {
      element,
      steps: at.steps,
      kind: at.p.name,
      when: performance.now(),
      numbers: numbers.map((number) => ({ element, number })),
    };
  };
  root.addEventListener('mousedown', onmousedown);

  return {
    update(next: NumbersDrawn) {
      const isSame =
        next.html === now.html && next.numbered === now.numbered && next.blocks === now.blocks;
      now = next;
      if (!isSame) begin();
    },
    destroy() {
      stop();
      letGo();
      resized?.disconnect();
      cancelAnimationFrame(frame);
      around.removeEventListener('pointermove', comes);
      root.removeEventListener('mousedown', onmousedown);
    },
  };
}
