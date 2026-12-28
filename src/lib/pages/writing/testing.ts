/**
 * A page engine for the tests of writing on the pages: it sets the names and the paragraphs of a
 * project in letters that are all as wide, on pages of a few lines, and tells of them as the real one
 * does. Each element under the document stands in the running text, but for those that a box is given.
 * Under the text of the first page stands the line that its box prints itself, where one is given. The first
 * paragraph of an element has the small signs that are given.
 */

import type {
  LettersLine,
  MapBox,
  MapLine,
  MapSign,
  MapThing,
  Nearest,
  PageMap,
  TextPlace,
} from '$lib/api/pages';
import type { Inline } from '$lib/api/text';
import type { Project } from '$lib/project/model/project.svelte';

/** So wide is a letter, so high a line, and so many of them have room. */
export const [LETTER, LINE] = [5, 14];
const [WIDE, LINES] = [20, 6];
const [LEFT, TOP] = [50, 40];

const wordsOf = (content: readonly Inline[]) =>
  content
    .map((one) => (one.kind === 'text' ? one.text : one.kind === 'break' ? '\n' : '#'))
    .join('');

/** A text in lines, each from one letter to another, those that the writer broke among them. */
function broken(text: string): [from: number, to: number][] {
  const out: [number, number][] = [];
  let from = 0;
  for (const line of text.split('\n')) {
    const end = from + line.length;
    while (end - from > WIDE) {
      const space = text.lastIndexOf(' ', from + WIDE);
      const to = space > from ? space : from + WIDE;
      out.push([from, to]);
      from = space > from ? to + 1 : to;
    }
    out.push([from, end]);
    from = end + 1;
  }
  return out;
}

export class Set {
  readonly maps: PageMap[] = [];
  readonly lines: (LettersLine & { place: TextPlace })[] = [];

  constructor(
    project: Project,
    at: string,
    boxes: readonly MapBox[] = [],
    writes?: TextPlace,
    onward?: readonly Inline[],
    signs: readonly Omit<MapSign, 'on'>[] = [],
  ) {
    const own = new globalThis.Set(boxes.map((box) => box.said));
    let y = Infinity;
    const put = (
      place: TextPlace,
      text: string,
      style: string,
      box: MapBox | null,
      x: number,
      down: number,
    ) => {
      const is = writes && JSON.stringify(writes) === JSON.stringify(place);
      if (!text && !is && place.element) return down;
      let thing: MapThing | null = null;
      for (const [from, to] of broken(text)) {
        if (!box && down >= TOP + LINES * LINE) {
          this.maps.push(this.#page(boxes));
          [down, thing] = [TOP, null];
        }
        const map = box ? this.maps[0] : this.maps[this.maps.length - 1];
        const into = box ?? map.boxes[0];
        const line = lineOf(x, down, text, from, to);
        if (!thing) {
          thing = {
            kind: 'text',
            place,
            style,
            x,
            y: down,
            width: WIDE * LETTER,
            height: 0,
            lines: [],
          };
          into.things.push(thing);
        }
        thing.lines!.push(line);
        if (JSON.stringify(place.steps) === JSON.stringify([{ block: 0 }]))
          signed(thing, signs, line);
        thing.height = down + LINE - thing.y;
        this.lines.push({
          ...{
            page: map.number,
            box: into.name,
            place,
            x,
            y: down,
            height: line.height,
            base: line.base,
          },
          ...{ width: line.width, space: LETTER },
          stops: Array.from({ length: to - from + 1 }, (_, i) => [from + i, x + i * LETTER]),
        });
        down += LINE;
      }
      return down;
    };
    const tree = project.tree(at);
    const set = (id: string, box: MapBox | null, x: number, down: number) => {
      const node = project.node(id)!;
      if (node.title && !box)
        down = put({ element: id, steps: ['name'] }, node.title, 'heading', box, x, down);
      project.blocksOf(id).forEach((block, n) => {
        if (block.kind !== 'paragraph') return;
        const place = { element: id, steps: [{ block: n }] };
        down = put(place, wordsOf(block.content), 'text', box, x, down);
      });
      return down;
    };
    this.maps.push(this.#page(boxes));
    y = TOP;
    for (const id of tree.children.get(at) ?? []) if (!own.has(id)) y = set(id, null, LEFT, y);
    for (const box of this.maps[0].boxes.slice(1)) if (box.said) set(box.said, box, box.x, box.y);
    const line = { element: null, steps: [{ onward: 0 }] };
    const [first] = this.maps[0].boxes;
    if (onward) put(line, wordsOf(onward), 'continued', first, LEFT, TOP + LINES * LINE);
  }

  #page(boxes: readonly MapBox[]): PageMap {
    const number = this.maps.length + 1;
    const text: MapBox = {
      ...{ name: 'text', carries: 'text', path: 'pages/text/boxes/text' },
      ...{ x: LEFT, y: TOP, width: WIDE * LETTER, height: (LINES + 1) * LINE, things: [] },
    };
    const mine = number === 1 ? boxes.map((box) => ({ ...box, things: [] as MapThing[] })) : [];
    return { number, stamp: 0, left: number % 2 === 0, design: 'text', boxes: [text, ...mine] };
  }

  letters = ({ element, steps }: TextPlace): LettersLine[] =>
    this.lines.filter(
      ({ place }) =>
        JSON.stringify([element, steps]) === JSON.stringify([place.element, place.steps]),
    );

  nearest(page: number, x: number, y: number): Nearest | null {
    let [best, least]: [Nearest | null, number] = [null, Infinity];
    for (const { place, ...line } of this.lines) {
      if (line.page !== page) continue;
      const down = Math.max(0, line.y - y, y - line.y - line.height);
      const across = Math.max(0, line.x - x, x - line.x - line.width);
      if (across + 8 * down >= least) continue;
      least = across + 8 * down;
      const [at] = line.stops.reduce((a, b) => (Math.abs(b[1] - x) < Math.abs(a[1] - x) ? b : a));
      best = { ...place, at, line };
    }
    return best;
  }
}

/** Puts what of the signs is on the last line of a text among those that stand there. */
function signed(thing: MapThing, signs: readonly Omit<MapSign, 'on'>[], { words }: MapLine) {
  for (const sign of signs) {
    const is = ([, , from, to]: MapLine['words'][number]) => from < sign.to && to > sign.from;
    const first = words.findIndex(is);
    if (first < 0) continue;
    const all = (thing.signs ??= []);
    let there = all.find(({ style }) => style === sign.style);
    if (!there) all.push((there = { ...sign, on: [] }));
    there.on.push([thing.lines!.length - 1, first, words.findLastIndex(is) + 1]);
  }
}

function lineOf(x: number, y: number, text: string, from: number, to: number): MapLine {
  const words: MapLine['words'] = [];
  for (const word of text.slice(from, to).matchAll(/\S+/g)) {
    const start = from + word.index;
    words.push([x + word.index * LETTER, word[0].length * LETTER, start, start + word[0].length]);
  }
  return { x, y, base: y + 9, width: (to - from) * LETTER, height: 12, words };
}
