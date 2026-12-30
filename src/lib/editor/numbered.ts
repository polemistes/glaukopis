/**
 * The numbers along a text in an editor: in the margins, before the words and over them, each a widget at the start of what it is of, or
 * at its place in a line. What numbers there are is counted for the whole document as one writes (`numberings/counted.svelte.ts`), and
 * the editor is told when they are others (`followNumbers`), which is before anything is seen of the change that made them so.
 *
 * Meanwhile what was drawn moves with the text. A change that writes only words in lines gives no line another number, and what was
 * drawn is not even looked at again where the numbers say the same.
 */

import { Fragment, Slice, type Node } from 'prosemirror-model';
import { Plugin, PluginKey, type EditorState } from 'prosemirror-state';
import { Decoration, DecorationSet, type EditorView } from 'prosemirror-view';
import { ySyncPluginKey } from 'y-prosemirror';
import type { Step } from '$lib/api/pages';
import { ASIDE, layAside } from '$lib/numberings/aside';
import { numbersOfLines } from '$lib/numberings/numbers';
import { lookOf, numberElement, standsAt, type Stands } from '$lib/numberings/standing';
import type { NumberAt } from '$lib/project/model/numberings';
import { sameWay } from '$lib/project/model/spots';
import { withinLines } from './base/changes';
import { paragraphsIn } from './base/commands';
import { isOfSign } from './base/dragged';
import { lineAtPos } from './base/keys';
import { farInto, paragraphsHere, placesIn, spotAt, type ParagraphHere } from './base/places';
import { linesOfNode, marksAnything } from './base/shape';
import type { NumbersAlong } from './base/ui.svelte';

interface Drawn {
  /** The numbers that were drawn. */
  from: NumbersAlong | undefined;
  set: DecorationSet;
  /** Something was changed since that may have taken some of them away, or put a line between them. */
  isMoved: boolean;
}

const key = new PluginKey<Drawn>('numbers');

/** What a number that is drawn is of, and where it stands now. */
const placed = new WeakMap<
  HTMLElement,
  { n: number; isPlace: boolean; pos: () => number | undefined }
>();

/** In which order what stands at the start of a line comes: over it, in the margin after the words there, and before its words. */
const ORDER: Record<Stands, number> = { above: -4, left: -1, right: -1, text: -0.5 };

const keyOf = (steps: readonly Step[]) => JSON.stringify(steps);

function drawnOf(doc: Node, along: NumbersAlong | undefined): Drawn {
  const list: Decoration[] = [];
  if (along?.numbers.length) {
    const of = new Map(along.reaching.map((one) => [one.n, one.of]));
    const byWay = new Map([...paragraphsHere(doc)].map((one) => [keyOf(one.steps), one]));
    // Those of one paragraph stand after each other.
    let way = '';
    let places = new Map<number, number>();
    for (const number of along.numbers) {
      const numbering = of.get(number.n);
      const stands = numbering && standsAt(number, numbering);
      if (!stands) continue;
      const at = keyOf(number.spot.steps);
      const paragraph = byWay.get(at);
      if (!paragraph) continue;
      if (at !== way) [way, places] = [at, placesIn(paragraph)];
      let pos = places.get(number.spot.at);
      if (pos === undefined) continue;
      const isPlace = numbering.numbers === 'places';
      // Right after its place, and in the text after the mark of the line, which sets it in.
      if (isPlace || (stands === 'text' && doc.nodeAt(pos)?.type.name === 'linemark')) pos++;
      list.push(
        Decoration.widget(
          pos,
          (_view, getPos) => {
            const el = numberElement(number, numbering, stands);
            placed.set(el, { n: number.n, isPlace, pos: getPos });
            return el;
          },
          {
            side: ORDER[stands],
            key: `number:${lookOf(number, stands)}`,
            ignoreSelection: true,
            stopEvent: isOfSign,
          },
        ),
      );
    }
  }
  return { from: along, set: DecorationSet.create(doc, list), isMoved: false };
}

/** Whether two counts of a text are drawn the same: the letters between the lines may be more or fewer. */
function looksSame(a: NumbersAlong | undefined, b: NumbersAlong | undefined): boolean {
  if (a === b) return true;
  const [x, y] = [a?.numbers ?? [], b?.numbers ?? []];
  return (
    x.length === y.length &&
    (a?.reaching ?? []).every((one, n) => b?.reaching[n]?.of === one.of) &&
    x.every((one, n) => {
      const other = y[n];
      return (
        one.n === other.n &&
        one.printed === other.printed &&
        one.label === other.label &&
        one.position === other.position &&
        one.set === other.set &&
        sameWay(one.spot.steps, other.spot.steps)
      );
    })
  );
}

/** Draws the numbers. `along` tells what they are now. */
export function numbersAlong(
  along: () => NumbersAlong | undefined = () => undefined,
): Plugin<Drawn> {
  return new Plugin<Drawn>({
    key,
    state: {
      init: (_, state) => drawnOf(state.doc, along()),
      apply: (tr, before) => {
        if (tr.getMeta(key)) return drawnOf(tr.doc, along());
        if (!tr.docChanged) return before;
        // What comes from the shared document comes as the whole text, in which each number is found again by its way.
        if (tr.getMeta(ySyncPluginKey)) return { ...drawnOf(tr.doc, along()), isMoved: true };
        return {
          from: before.from,
          set: before.set.map(tr.mapping, tr.doc),
          isMoved: before.isMoved || !withinLines(tr)?.onlyText,
        };
      },
    },
    props: { decorations: (state) => key.getState(state)?.set },
    view: (view) => besideLines(view),
  });
}

/** Keeps the numbers of places in the margins beside the lines that these fall in, as the text is laid out. */
function besideLines(view: EditorView) {
  let frame = 0;
  /** What is laid out: all, or what one writes in. */
  let within: ParentNode | null = null;
  const later = (what: ParentNode) => {
    within = !within || within === what ? what : view.dom;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (within && !view.isDestroyed) layAside(within);
      within = null;
    });
  };
  const resized =
    typeof ResizeObserver === 'function' ? new ResizeObserver(() => later(view.dom)) : null;
  let isAny = false;
  const follow = () => {
    const now = !!view.dom.querySelector(ASIDE);
    if (now && !isAny) resized?.observe(view.dom);
    if (!now && isAny) resized?.disconnect();
    isAny = now;
    if (now) later(view.dom);
  };
  follow();
  return {
    update(_: EditorView, before: EditorState) {
      const [now, was] = [key.getState(view.state), key.getState(before)];
      if (now?.from !== was?.from || now?.isMoved !== was?.isMoved) follow();
      else if (isAny && view.state.doc !== before.doc) {
        const { node } = view.domAtPos(view.state.selection.from);
        const p = (node instanceof Element ? node : node.parentElement)?.closest('p');
        later(p ?? view.dom);
      }
    },
    destroy() {
      cancelAnimationFrame(frame);
      resized?.disconnect();
    },
  };
}

/** Whether something was changed that may have moved the numbers of an editor otherwise than its words. */
export const areMoved = (view: EditorView): boolean => !!key.getState(view.state)?.isMoved;

/** Tells an editor that the numbers of its text have been counted anew: they are drawn anew where they look otherwise. */
export function followNumbers(view: EditorView, now: NumbersAlong | undefined) {
  const drawn = key.getState(view.state);
  if (!drawn || (!drawn.isMoved && looksSame(drawn.from, now))) return;
  view.dispatch(view.state.tr.setMeta(key, true).setMeta('addToHistory', false));
}

/** The number that one that is drawn in an editor is of, as it is now. */
export function numberUnder(
  view: EditorView,
  along: NumbersAlong | undefined,
  el: HTMLElement,
): NumberAt | null {
  const at = placed.get(el);
  const pos = at?.pos();
  if (!at || pos === undefined || view.isDestroyed || !view.editable) return null;
  const { doc } = view.state;
  const begins = at.isPlace ? pos - 1 : lineAtPos(doc, pos)?.line.start;
  if (begins === undefined) return null;
  const spot = spotAt(doc, begins, 'body');
  return (
    along?.numbers.find(
      (one) => one.n === at.n && one.spot.at === spot.at && sameWay(one.spot.steps, spot.steps),
    ) ?? null
  );
}

/**
 * What is copied, with nothing said by hand of the numbers of its lines: a copy of a line is counted as any other. The numbers at
 * places stay. A paragraph with nothing said in it is the very node that it was, by which it may be known as the name of an element.
 */
export function countedAnew(slice: Slice): Slice {
  const { content, openStart, openEnd } = slice;
  const without = (inside: Fragment): Fragment => {
    const out = inside.content.flatMap((node) => {
      if (node.type.name !== 'linemark' || !node.attrs.numbers)
        return node.isLeaf ? node : node.copy(without(node.content));
      const attrs = { ...node.attrs, numbers: null };
      return marksAnything(attrs) ? node.type.create(attrs) : [];
    });
    const isSame =
      out.length === inside.childCount && out.every((node, n) => node === inside.child(n));
    return isSame ? inside : Fragment.from(out);
  };
  const made = without(content);
  return made === content ? slice : new Slice(made, openStart, openEnd);
}

/** The paragraphs that are selected, or the one the cursor is in, with the way to each. */
function selectedHere(state: EditorState): ParagraphHere[] {
  const selected = new Set(paragraphsIn(state).map(({ pos }) => pos));
  return [...paragraphsHere(state.doc)].filter(({ pos }) => selected.has(pos));
}

/** The numbers of all that is selected, or of the line the cursor is in: of its lines and paragraphs, and those that stand among the words. */
export function numbersSelected(state: EditorState, along: NumbersAlong | undefined): NumberAt[] {
  if (!along?.numbers.length) return [];
  const { from, to, empty } = state.selection;
  return selectedHere(state).flatMap((paragraph) => {
    const lines = linesOfNode(paragraph.node, paragraph.pos);
    const first = lines.find((line) => line.end >= from) ?? lines[0];
    const last = lines.findLast((line) => line.start <= to) ?? first;
    const [a, b] = [first.start, last.start].map((pos) => farInto(paragraph, pos));
    const among = empty ? null : { from: farInto(paragraph, from), to: farInto(paragraph, to) };
    return numbersOfLines(along, paragraph.steps, { from: a, to: b }, among);
  });
}

/** The paragraphs that are selected, or the one the cursor is in, by the way to each; and whether there is the cursor `alone`. */
export function paragraphsSelected(state: EditorState): {
  paragraphs: { steps: Step[] }[];
  alone: boolean;
} {
  const paragraphs = selectedHere(state).map(({ steps }) => ({ steps }));
  return { paragraphs, alone: state.selection.empty };
}
