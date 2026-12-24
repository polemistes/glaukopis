/**
 * Words selected on the pages of a document by dragging over them, and copied:
 * the selection as the view holds it, made by the pointer, drawn over the pages
 * as a selection of text is (`Selected.svelte`), and put on the clipboard by
 * Ctrl+C as a copy from the text is, from the text itself (`copied.ts`). Which
 * words a drag goes over is told by the maps of the pages alone
 * (`selecting.ts`).
 *
 * A press that is let go of where it was is a click, which does what it
 * did; one that is dragged selects from the letter it was pressed at. A
 * selection lasts until Escape, a click, or the pages are made anew.
 */

import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { Node } from 'prosemirror-model';
import type { PageMap } from '$lib/api/pages';
import { fieldsMarked } from '$lib/editor/base/field-marks';
import { copiedOf } from '$lib/editor/clipboard';
import { fieldsOf } from '$lib/figures/field-view.svelte';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { numbering, pointerText } from '$lib/figures/numbering.svelte';
import { putWritten } from '$lib/references/copying';
import { walkDocument } from '$lib/project/model/document';
import { refForm } from '$lib/project/model/text';
import type { Project } from '$lib/project/model/project.svelte';
import type { Pages } from '../pages.svelte';
import type { Point } from '../taking.svelte';
import { edgeBy } from '../moving/across';
import { under } from '../under';
import { sliceOf, type Texts } from './copied';
import {
  endAt,
  isAlone,
  letterAt,
  litOf,
  ordered,
  piecesOf,
  selectedOn,
  streamOf,
  stretchesOf,
  type End,
  type Ends,
  type Lit,
  type Order,
  type Piece,
  type Portion,
} from './selecting';

/** How far the pointer is moved before it selects, in pixels: a hand that clicks is never quite still. */
const STILL = 3;

/** An end of a selection with the piece it is at, which stays known though the map of its page is not at hand. */
interface Held extends End {
  piece: Piece;
}

/** What the view tells of itself. */
export interface Seen {
  /** The point of a page at a point of the window; nothing where there are no pages. */
  pointAt(clientX: number, clientY: number): Point | null;
  /** What the pages are scrolled in. */
  scroller(): HTMLElement | undefined;
  /** A selection begins: what is taken is let go of. */
  begins(): void;
}

export class Selecting {
  /** Where the selection began, and where it is dragged to now. */
  anchor = $state.raw<Held | null>(null);
  head = $state.raw<Held | null>(null);
  /** Whether the pointer is selecting now. */
  dragging = $state(false);

  readonly #pages: Pages;
  readonly #project: Project;
  readonly #at: string;
  readonly #seen: Seen;
  /** The stream the selection is in. */
  #stream: string | null = null;
  /** Where the elements stand in the document, while a selection lasts. */
  #order: Order = () => 0;
  /** The pieces of the streams of each map. */
  readonly #pieces = new WeakMap<PageMap, Map<string, Piece[]>>();
  /** The press that may become a selection. */
  #pressed: { x: number; y: number; point: Point } | null = null;
  /** Where the pointer was last, in the window. */
  #last = { x: 0, y: 0 };
  /** The click that comes of a drag when the button is let go of is none. */
  #swallow = false;
  #scrolling = 0;

  constructor(pages: Pages, project: Project, at: string, seen: Seen) {
    this.#pages = pages;
    this.#project = project;
    this.#at = at;
    this.#seen = seen;
  }

  /** Whether some words are selected. */
  get has(): boolean {
    return !!this.anchor && !!this.head;
  }

  /** The two ends in their order, with their pieces; nothing where nothing is selected. */
  get ends(): Ends | null {
    const [a, b] = [this.anchor, this.head];
    if (!a || !b) return null;
    const [first, last] = ordered(a, b) as [Held, Held];
    return { first, last, begins: first.piece, ends: last.piece };
  }

  /** The pieces of the stream of the selection on a page. */
  #piecesOn(map: PageMap, stream = this.#stream): Piece[] {
    if (!stream) return [];
    let streams = this.#pieces.get(map);
    if (!streams) this.#pieces.set(map, (streams = new Map()));
    let pieces = streams.get(stream);
    if (!pieces) streams.set(stream, (pieces = piecesOf(map, stream, this.#order)));
    return pieces;
  }

  /** What is drawn of the selection on a page, by its map. */
  litOn(map: PageMap): Lit[] {
    const ends = this.ends;
    if (!ends) return [];
    return litOf(selectedOn(map.number, this.#piecesOn(map), ends));
  }

  /** Lets go of what is selected. */
  clear() {
    this.anchor = this.head = null;
    this.#stream = null;
  }

  // ---- by the pointer ----

  /** Where elements stand in the document now. */
  #orderNow(): Order {
    const at = new Map<string, number>();
    walkDocument(this.#project, this.#at, ({ id }) => {
      if (!at.has(id)) at.set(id, at.size);
    });
    return (element) => (element === null ? Infinity : (at.get(element) ?? at.size));
  }

  /** Begins a selection at a point of a page: where there is a word of a text, or near one. */
  #begin(point: Point): boolean {
    const map = this.#pages.mapNow(point.page);
    const way = map && under(map, point.x, point.y);
    const stream = way?.thing?.lines?.length ? streamOf(way.box, point.page) : null;
    if (!map || !way || !stream) return false;
    this.#order = this.#orderNow();
    this.#stream = stream;
    const pieces = this.#piecesOn(map);
    // The word under the point where there is one, else the nearest letter of the stream.
    const index = way.word ? pieces.findIndex((piece) => piece.word === way.word) : -1;
    const end =
      index >= 0
        ? { page: point.page, index, at: letterAt(way.word!, way.x ?? point.x) }
        : endAt(pieces, point.page, point.x, point.y);
    if (!end) return false;
    const held = { ...end, piece: pieces[end.index] };
    this.anchor = held;
    this.head = held;
    return true;
  }

  /** The end of the selection is dragged to a point of a page. */
  #extend(point: Point) {
    const anchor = this.anchor;
    let map = this.#pages.mapNow(point.page);
    if (!anchor || !this.#stream) return;
    let { page, x, y } = point;
    // What a page says of itself alone is selected on that page alone.
    if (isAlone(this.#stream) && page !== anchor.page) {
      [x, y] = [0, page > anchor.page ? Infinity : -Infinity];
      page = anchor.page;
      map = this.#pages.mapNow(page);
    }
    if (!map) {
      // The map is asked for, and the end follows when the pointer moves again.
      void this.#pages.maps([page]);
      return;
    }
    const pieces = this.#piecesOn(map);
    const end = endAt(pieces, page, x, y);
    if (end) this.head = { ...end, piece: pieces[end.index] };
  }

  /** A press on a page, which becomes a selection where it is dragged. */
  press(event: PointerEvent, point: Point) {
    this.#swallow = false;
    if (event.button !== 0) return;
    this.#pressed = { x: event.clientX, y: event.clientY, point };
    window.addEventListener('pointermove', this.#move, true);
    window.addEventListener('pointerup', this.#up, true);
    window.addEventListener('pointercancel', this.#up, true);
  }

  #move = (event: PointerEvent) => {
    const pressed = this.#pressed;
    if (!pressed) return;
    this.#last = { x: event.clientX, y: event.clientY };
    if (!this.dragging) {
      if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < STILL) return;
      if (!this.#begin(pressed.point)) {
        this.#stop();
        return;
      }
      this.dragging = true;
      this.#seen.begins();
    }
    event.preventDefault();
    this.#follow();
    this.#scroll();
  };

  /** The end follows the pointer. */
  #follow() {
    const point = this.#seen.pointAt(this.#last.x, this.#last.y);
    if (point) this.#extend(point);
  }

  /** Near the top or the foot of the view, the pages are scrolled while the pointer stays there. */
  #scroll() {
    if (this.#scrolling) return;
    const step = () => {
      this.#scrolling = 0;
      const el = this.#seen.scroller();
      if (!el || !this.dragging) return;
      const by = edgeBy(this.#last.y, el.getBoundingClientRect());
      if (!by) return;
      const was = el.scrollTop;
      el.scrollTop += by;
      if (el.scrollTop === was) return;
      this.#follow();
      this.#scrolling = requestAnimationFrame(step);
    };
    this.#scrolling = requestAnimationFrame(step);
  }

  #up = () => {
    if (this.dragging) {
      // The click that the press and the letting go make is not one on the page.
      this.#swallow = true;
      setTimeout(() => (this.#swallow = false), 0);
    }
    this.#stop();
  };

  #stop() {
    this.#pressed = null;
    this.dragging = false;
    cancelAnimationFrame(this.#scrolling);
    this.#scrolling = 0;
    window.removeEventListener('pointermove', this.#move, true);
    window.removeEventListener('pointerup', this.#up, true);
    window.removeEventListener('pointercancel', this.#up, true);
  }

  /** Whether a click is the end of a drag that selected, and is none. */
  swallowed(): boolean {
    const was = this.#swallow;
    this.#swallow = false;
    return was;
  }

  /** Stops what the pointer does, as the view goes. */
  destroy() {
    this.#stop();
  }

  // ---- copied ----

  /** The letters selected on all the pages it goes over, in the order they are read. */
  async #portions(): Promise<Portion[]> {
    const ends = this.ends;
    if (!ends) return [];
    const numbers: number[] = [];
    for (let n = ends.first.page; n <= ends.last.page; n++) numbers.push(n);
    await this.#pages.maps(numbers);
    const out: Portion[] = [];
    for (const n of numbers) {
      const map = this.#pages.mapNow(n);
      // A page whose map cannot be had is one that the pages no longer have: what was selected is gone.
      if (!map) return [];
      out.push(...selectedOn(n, this.#piecesOn(map), ends));
    }
    return out;
  }

  /** The texts of the project, each read once for a copy; `fields` is given what the fields in them say. */
  #texts(fields: Map<Node, string>): Texts {
    const project = this.#project;
    const read = new Map<string, Node | null>();
    const once = (key: string, make: () => Node | null) => {
      if (!read.has(key)) read.set(key, make());
      return read.get(key)!;
    };
    const of = (element: string, which: 'title' | 'body') =>
      once(`${which} ${element}`, () => {
        const fragment = project.fragment(element, which);
        if (!fragment) return null;
        try {
          const schema = which === 'title' ? titleSchema : bodySchema;
          const text = fieldsMarked(yXmlFragmentToProseMirrorRootNode(fragment, schema));
          if (which === 'body')
            for (const [field, says] of fieldsOf(project, this.#at, element, text))
              fields.set(field, says);
          return text;
        } catch (error) {
          console.warn('a text could not be read to be copied', error);
          return null;
        }
      });
    return {
      schema: bodySchema,
      body: (element) => of(element, 'body'),
      title: (element) => of(element, 'title'),
      made: async ({ place, kind, style, from, to }) =>
        // With the numbers of pages that it shows, as a contents does.
        ((told) => told?.printed ?? told?.words ?? '')(
          await this.#pages.setting({ ...place, kind, style, at: from, to }),
        ),
    };
  }

  /** What is selected, as words and as HTML, as a copy from the text is made. */
  async copied(): Promise<{ text: string; html: string }> {
    const fields = new Map<Node, string>();
    const slice = await sliceOf(this.#texts(fields), stretchesOf(await this.#portions()));
    if (!slice) return { text: '', html: '' };
    const { settings } = this.#project.documentOf(this.#at);
    // What points elsewhere reads as it does in the text of the document.
    const numbers = numbering.of(this.#project, this.#at);
    const pointed = (target: string, form: string) =>
      pointerText(numbers.byId.get(target), refForm(form));
    const field = (one: Node) => fields.get(one) ?? '';
    return copiedOf(slice, settings.language, this.#project.passageKinds, pointed, field);
  }

  /** Puts what is selected on the clipboard. The clipboard is asked at once, while the key is answered. */
  copy() {
    if (!this.has) return;
    putWritten(this.copied()).catch((error) => console.warn('the words were not copied', error));
  }
}
