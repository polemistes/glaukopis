/**
 * Writing on the pages themselves. What is written goes into an editor that is
 * not seen (`Pen.svelte`), which is that of the text view, with its keys and its
 * undo; what is seen is the page, with the cursor and what is marked drawn over
 * it (`Written.svelte`) by where the engine says that the letters stand.
 *
 * A place is known in two ways: in the editor, in the text as it is now, and on
 * the pages, in the text as it was when they were made. While what was just
 * written is on no page yet these are not the same, and one is found from the
 * other by what was changed since (`Track`). All that is held here is of the pages
 * that are shown; the editor has the place in the text.
 *
 * The keys that go by lines are done here, since only the pages know the lines;
 * all others are the editor's own. Past the end of a name or a text the cursor
 * goes on in the next that flows there, each in an editor of its own.
 *
 * A line that a box prints itself, *Continued on page 5*, is written in too, and is in no element: its
 * words are the design's (`printed.ts`). While the cursor is in it the box is what is taken, so that the
 * panel has the same words, with where they apply.
 */

import type { Node } from 'prosemirror-model';
import { NodeSelection, Selection, TextSelection, type Transaction } from 'prosemirror-state';
import { Mapping, StepMap } from 'prosemirror-transform';
import type { EditorView } from 'prosemirror-view';
import { ySyncPluginKey } from 'y-prosemirror';
import { flushSync } from 'svelte';
import {
  pagesBoxes,
  type LettersLine,
  type MapBox,
  type Nearest,
  type PageMap,
  type Spot,
  type TextPlace,
} from '$lib/api/pages';
import { paragraphsIn } from '$lib/editor/base/commands';
import { select, selectedAt, spotAt } from '$lib/editor/base/places';
import { quietly, type KeyAction } from '$lib/editor/base/ui.svelte';
import { putWritten } from '$lib/references/copying';
import { walkBoxed, walkDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
import { keyOf as letterOf } from '$lib/shell/keys.svelte';
import type { RectLike } from '$lib/ui/floating';
import { FROM_OUTSIDE, wordsWritten } from '../fields/fields-text';
import type { Pages, Writer } from '../pages.svelte';
import type { Follows, Point, Taking } from '../taking.svelte';
import { samePlace } from '../under';
import { holderOf, same, wayInto, wayToLine, wayToSpace, type Way } from '../ways';
import {
  firstBy,
  flowIn,
  flowOfLine,
  isLine,
  partBy,
  partOf,
  rowAt,
  rowBy,
  rowsOf,
  samePart,
  type LineOf,
  type PartOf,
  type Row,
} from './flow';
import { endsOf, heldIn, placeAt, standIn, type OnLine, type Stand } from './lines';
import { copiedFrom } from './copying';
import type { Printed } from './printed';
import {
  compareSpots,
  letterAt,
  litOf,
  markedOf,
  piecesOf,
  streamOf,
  xOf,
  type Lit,
  type Mark,
  type Order,
} from './marked';

/** What the view tells of itself. */
export interface Seen {
  /** Where a point of a page is in the window. */
  inWindow(page: number, x: number, y: number): { x: number; y: number };
  /** The point of a page at a point of the window; nothing where there are no pages. */
  pointAt(clientX: number, clientY: number): Point | null;
  /** So many pixels a point is shown as. */
  scale(): number;
  scroller(): HTMLElement | undefined;
  /** Scrolls no more than it must for a part of a page to be seen. */
  show(page: number, area: { x: number; y: number; width: number; height: number }): void;
  /** Gives the pages the keys. */
  focus(): void;
}

/** A box that has no text, in which the first letter is waited for. */
export interface Empty {
  page: number;
  box: string;
  line: LettersLine;
}

/**
 * An editor and the pages, with what was changed in the text since the pages were made: the text as
 * they have it, and by which a place in it is found in the text as it is now, and the other way.
 */
interface Track {
  view: EditorView;
  part: PartOf;
  shown: Node;
  since: Mapping;
  /** The text as it was read for the pages that are being made, with what was changed since that. */
  read: { doc: Node; since: Mapping } | null;
}

const keyOf = ({ element, steps }: TextPlace) => JSON.stringify([element, steps]);
const isNoted = ({ steps }: TextPlace) =>
  steps.some((step) => typeof step === 'object' && 'note' in step);

/** Whether a note is what is selected, which is then written in its own panel. */
const isNote = (selection: Selection) =>
  selection instanceof NodeSelection && selection.node.type.name === 'footnote';

/** Letters as HTML has them. */
const escaped = (text: string) =>
  text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** The box that prints a line itself, on a page. */
const boxOf = (page: number, { box }: LineOf): Way => ({ page, box: { name: box, nth: 0 } });

/** What was changed from one text to another, where that is told as all of it, as what undo gives back is. */
function changeOf(before: Node, after: Node): StepMap | null {
  const start = before.content.findDiffStart(after.content);
  const end = before.content.findDiffEnd(after.content);
  if (start === null || !end) return null;
  let { a, b } = end;
  // Where the same letters stand on both sides of what is new, the two ends pass each other.
  const over = start - Math.min(a, b);
  if (over > 0) [a, b] = [a + over, b + over];
  return new StepMap([start, a - start, b - start]);
}

/** The letters of a text, as many as the places in it: for what is no letter, a note with all its words, as many signs. */
function lettersOf(text: Node): string {
  let out = '';
  text.forEach((one) => (out += one.isText ? one.text : '\ufffc'.repeat(one.nodeSize)));
  return out;
}

/** The letters of a word about a place in it; nothing where the place is in none. */
export function wordAround(text: string, at: number): [from: number, to: number] | null {
  const is = (c: string | undefined) => !!c && /[\p{L}\p{N}\p{M}’'\u00ad]/u.test(c);
  let [from, to] = [at, at];
  while (from > 0 && is(text[from - 1])) from--;
  while (to < text.length && is(text[to])) to++;
  return from < to ? [from, to] : null;
}

export class Writing implements Writer, Follows {
  /** The name or the text that the editor holds; nothing where nothing is written. */
  part = $state.raw<PartOf | null>(null);
  /** Rises with every editor: that of the same text can be made anew. */
  made = $state(0);
  /** A box that has no text, in which one writes. */
  empty = $state.raw<Empty | null>(null);
  /** Where the cursor is, and where the mark began that goes to it, in the text as the pages have it. */
  head = $state.raw<Spot | null>(null);
  anchor = $state.raw<Spot | null>(null);
  /** The line that the cursor was brought to; of one that was written since only the page and the box are known. */
  #on = $state.raw<OnLine | null>(null);
  /** The letters of the text that the cursor is in. */
  #lines = $state.raw<{ of: string; lines: readonly LettersLine[] } | null>(null);
  /** Rises with every step of the cursor, so that it does not blink while it moves. */
  moves = $state(0);
  /** Whether something is being marked by the pointer. */
  dragging = $state(false);

  /** The editor that is there, given by what mounts it. */
  editor: () => EditorView | undefined = () => undefined;
  /** What puts the first letters in a box, in an element that is made of them where there is none: gives the element. */
  makes: (at: Empty, text: string) => string | null = () => null;
  /** Whether it is asked first where new texts go, before an element is made for what is to stand there: then it goes on once that is answered, with what was typed meanwhile. */
  asks: (at: Empty, then: (typed: string) => void) => boolean = () => false;
  /** What is pasted there may be for the box itself, as an image is, and no text in it: whether it was. */
  pastes: (at: Empty, data: DataTransfer) => boolean = () => false;
  /** An element that was made here is named by its first words when it is left. */
  leaves: (element: string) => void = () => {};
  /** The words of the lines that the box which is taken prints itself. */
  printed: Printed | null = null;

  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #project: Project;
  readonly #at: string;
  readonly #seen: Seen;
  #track: Track | null = null;
  /** The letters of texts near the cursor, as they were told of on these pages. */
  readonly #known = new Map<string, readonly LettersLine[]>();
  readonly #asking = new Set<string>();
  /** How far from the edge of its column the cursor is to be, while it goes up and down. */
  #goal: number | undefined;
  /** Rises with whatever puts the cursor elsewhere: what was asked for before that is then no longer waited for. */
  #turn = 0;
  /** What was told of the paragraph that nothing is written in, when the pages were asked for last. */
  #wrote = '';
  /** The other line that is taken beside the paragraph, as long as the cursor stays. */
  #line = false;
  /** The place in a note, while that is written in its own panel: the editor here has only its sign, which is selected. */
  #noted = $state.raw<Spot | null>(null);
  /** The cursor was put into a text, and the way to it is not known yet. */
  #coming = $state(false);
  #swallow = false;
  /** So many clicks after each other had been made when the cursor was put where nothing was written before. */
  #entered = 0;
  #made: string | null = null;

  constructor(pages: Pages, taking: Taking, project: Project, at: string, seen: Seen) {
    this.#pages = pages;
    this.#taking = taking;
    this.#project = project;
    this.#at = at;
    this.#seen = seen;
  }

  /** Follows what is taken, while the view is shown: called as a component is made. */
  follow() {
    $effect(() => {
      // Something else was taken: nothing is written any more.
      const { follows, taken } = this.#taking;
      const { empty } = this;
      const inBox = !!empty && taken?.page === empty.page && taken.box?.name === empty.box;
      if (!(this.part ? follows !== this && !this.#coming : empty && !inBox)) return;
      const had = !!document.activeElement?.closest('[data-pen]');
      this.#end();
      // The keys are not left with an editor that is gone.
      if (had) this.#seen.focus();
    });
    $effect(() => {
      // The element is gone, as where making it was undone.
      if (this.part?.element && !this.#project.node(this.part.element)) this.leave();
    });
    $effect(() => {
      this.#pages.writer = this;
      return () => {
        this.#stop();
        if (this.#pages.writer === this) this.#pages.writer = null;
      };
    });
  }

  /** Whether the cursor is in a text, or where the first letter is waited for. */
  get on(): boolean {
    return !!this.part || !!this.empty;
  }

  /** The line that the cursor is in, where a box prints that itself: it is in no element. */
  get inLine(): LineOf | null {
    return isLine(this.part) ? this.part : null;
  }

  /**
   * The text whose paragraphs can be given a kind, those that are marked or the one that the cursor is in, with its
   * element: another each time that may be another. Nothing in a name, a note or a line that a box prints itself, nor over several texts.
   */
  get paragraphs(): { view: EditorView; element: string } | null {
    void this.moves;
    void this.made;
    const { part } = this;
    const view = this.#track?.view;
    if (!view || view.isDestroyed || part?.part !== 'body' || this.#noted || this.across)
      return null;
    return { view, element: part.element };
  }

  /** Whether the name or the text of an element is what is written in. */
  isIn(element: string, part: 'title' | 'body'): boolean {
    return !!this.part && samePart(this.part, { element, part });
  }

  /** Whether it is a note that is written in: the cursor is then in its panel, and not on the page. */
  get inNote(): boolean {
    return !!this.#noted;
  }

  // ---- where the cursor stands, and what is marked ----

  /** Where the cursor stands on the pages; nowhere while a note is written in its panel. */
  readonly stand = $derived.by((): Stand | null => {
    if (this.#noted) return null;
    if (this.empty) return standIn([this.empty.line], 0);
    const { head } = this;
    const lines = head && this.#lines?.of === keyOf(head) ? this.#lines.lines : null;
    return head && lines ? this.#standIn(lines, head.at, this.#on) : null;
  });

  /** Where a place in a text is among its lines, and in the box that they are in. */
  #standIn(lines: readonly LettersLine[], at: number, on: OnLine | null): Stand | null {
    const stand = standIn(lines, at, on);
    if (!stand) return null;
    const boxes = this.#pages.mapNow(stand.page)?.boxes ?? [];
    const box = boxes.find(({ name }) => name === stand.box);
    return heldIn(stand, box);
  }

  /** What is marked, the first place first; nothing where the cursor stands alone. */
  readonly mark = $derived.by((): Mark | null => {
    const { head, anchor } = this;
    if (!head || !anchor || (samePlace(head, anchor) && head.at === anchor.at)) return null;
    return compareSpots(this.order, anchor, head) < 0
      ? { from: anchor, to: head }
      : { from: head, to: anchor };
  });

  /** Where elements stand in the document: worked out where more than one is marked. */
  readonly order = $derived.by((): Order => {
    const { head, anchor } = this;
    if (!head || !anchor || head.element === anchor.element)
      return (element) => (element === head?.element ? 0 : 1);
    const at = new Map<string, number>();
    void this.#project.structure;
    const put = ({ id }: { id: string }) => {
      if (!at.has(id)) at.set(id, at.size);
    };
    // What stands in a box is a text of its own, which may be in no other.
    const { stand } = this;
    const map = stand && this.#pages.mapNow(stand.page);
    const box = map?.boxes.find((one) => one.name === stand?.box);
    if (box?.carries === 'element' && box.said) walkBoxed(this.#project, box.said, put);
    else walkDocument(this.#project, this.#at, put);
    return (element) => (element === null ? Infinity : (at.get(element) ?? at.size));
  });

  /** Whether what is marked goes over more than the text that the cursor is in: the editor has then the cursor alone. */
  readonly across = $derived(
    !!this.mark && !samePart(partOf(this.mark.from), partOf(this.mark.to)),
  );

  /** The letters of a text near the cursor, where they are known. */
  letters = (place: TextPlace): readonly LettersLine[] | undefined => {
    void this.#lines;
    return this.#known.get(keyOf(place));
  };

  /** Where a place in the text of the editor is seen in the window; what is opened there stands beside it. */
  seenAt = (pos: number): RectLike | null => {
    const selection = this.#track?.view.state.selection;
    const inNote = selection?.from === pos && isNote(selection);
    // The panel of a note that was pressed stands by that, and not by its sign, which may be far from it.
    const noted = inNote ? this.#noted : null;
    const spot = noted ?? this.#shown(pos);
    const map = spot && this.#pages.mapNow(this.#on?.page ?? 0);
    const lines = !noted && spot && (this.#known.get(keyOf(spot)) ?? this.#fromMap(spot));
    let at: { page: number; x: number; y: number; width: number; height: number } | null = null;
    const stand = lines && this.#standIn(lines, spot.at, this.#on);
    if (stand) {
      const end = this.#standIn(lines, spot.at + 1, { ...this.#on!, y: stand.y });
      const wide = end && end.y === stand.y ? Math.abs(end.x - stand.x) : 0;
      at = { ...stand, width: wide };
    } else if (map && spot) {
      // A thing that has no letters, as an image; or the whole of a note.
      const thing = map.boxes
        .flatMap((box) => box.things)
        .find((one) => samePlace(one.place, spot));
      if (thing) at = { page: map.number, ...thing };
    }
    at ??= this.stand && { ...this.stand, width: 0 };
    if (!at) return null;
    const { page } = at;
    if (!inNote) return this.#inWindow(page, at);
    // Nor does it lie over any note of the page, which can be read and pressed while one is written.
    const things = this.#pages.mapNow(page)?.boxes.flatMap((box) => box.things) ?? [];
    const notes = things.filter(({ kind }) => kind === 'note');
    return { ...this.#inWindow(page, at), clear: notes.map((one) => this.#inWindow(page, one)) };
  };

  /** Where a part of a page is in the window. */
  #inWindow(page: number, of: { x: number; y: number; width: number; height: number }): RectLike {
    const { x: left, y: top } = this.#seen.inWindow(page, of.x, of.y);
    const scale = this.#seen.scale();
    const [width, height] = [of.width * scale, of.height * scale];
    return { left, top, width, height, right: left + width, bottom: top + height };
  }

  /** Where the cursor is seen in the window. */
  seen(): RectLike | null {
    const view = this.#track?.view;
    return view ? this.seenAt(view.state.selection.head) : null;
  }

  // ---- between the editor and the pages ----

  /** A place of the editor in the text as the pages have it. */
  #shown(pos: number): Spot | null {
    const track = this.#track;
    if (!track) return null;
    const then = track.since.maps.length ? track.since.invert().map(pos, -1) : pos;
    const at = Math.max(0, Math.min(then, track.shown.content.size));
    // A line that a box prints itself has nothing but its letters: a place in the editor is one in that.
    const { part } = track;
    if (isLine(part)) return { element: null, steps: [{ onward: part.onward }], at };
    return { element: part.element, ...spotAt(track.shown, at, part.part) };
  }

  /** A place on the pages as a position of the editor, in the text as it is now. */
  #now(spot: Spot): number {
    const track = this.#track!;
    if (isLine(track.part)) return track.since.map(Math.min(spot.at, track.shown.content.size));
    const at = selectedAt(track.shown, spot.steps, spot.at, spot.at);
    return at ? track.since.map(at.note ?? at.from) : 0;
  }

  /** The text is read for the pages that are being made: see `Writer`. */
  read(): TextPlace | undefined {
    const track = this.#track;
    if (track) track.read = { doc: track.view.state.doc, since: new Mapping() };
    const writes = this.#writes();
    this.#wrote = writes ? keyOf(writes) : '';
    return writes;
  }

  /** The paragraph that the cursor is in, where nothing is written in it. */
  #writes(): TextPlace | undefined {
    const track = this.#track;
    if (!track || isLine(track.part)) return undefined;
    const { doc, selection } = track.view.state;
    const { $head: head } = selection;
    if (!head.parent.isTextblock || head.parent.content.size) return undefined;
    const { steps } = spotAt(doc, head.pos, track.part.part);
    return { element: track.part.element, steps };
  }

  /** The pages of what was read last are there. */
  came() {
    const track = this.#track;
    this.#known.clear();
    this.#asking.clear();
    if (!track) return;
    if (track.read) {
      track.shown = track.read.doc;
      track.since = track.read.since;
      track.read = null;
    }
    this.#tell();
    void this.#letters().then(() => this.#follow());
  }

  page(): number | null {
    return this.on ? (this.stand?.page ?? this.#on?.page ?? null) : null;
  }

  /** The editor has another text, or its cursor is elsewhere. */
  changed(view: EditorView, transactions: readonly Transaction[]) {
    const track = this.#track;
    if (!track || track.view !== view) return;
    const written = transactions.filter((tr) => tr.docChanged);
    for (const tr of written) {
      const whole = (tr.getMeta(ySyncPluginKey) as { isChangeOrigin?: boolean } | undefined)
        ?.isChangeOrigin;
      const map = whole ? changeOf(tr.before, tr.doc) : null;
      const maps = map ? [map] : tr.mapping.maps;
      for (const one of maps) {
        track.since.appendMap(one);
        track.read?.since.appendMap(one);
      }
    }
    if (written.length) {
      const { inLine } = this;
      // What comes from the panel, or from undo, is said already.
      if (inLine && written.some((tr) => !tr.getMeta(FROM_OUTSIDE)))
        this.printed?.say(inLine.onward, wordsWritten(view.state.doc), `line ${this.made}`);
      // Which line the cursor is on is known when that is on the pages.
      if (this.#on) this.#on = { page: this.#on.page, box: this.#on.box };
      this.#goal = undefined;
    }
    this.#line = false;
    this.moves++;
    this.#tell();
    const writes = this.#writes();
    if (written.length || (writes ? keyOf(writes) : '') !== this.#wrote) this.#pages.written();
  }

  /** Says where the cursor is and what is marked, by the editor as it is. */
  #tell() {
    const track = this.#track;
    if (!track) return;
    const { selection } = track.view.state;
    if (!isNote(selection)) this.#noted = null;
    const head = this.#noted ?? this.#shown(selection.head);
    // Another place in the same text may be on another line: only the arrows say on which.
    this.head = head;
    if (!this.#begunOutside)
      this.anchor = selection.empty || this.#noted ? null : this.#shown(selection.anchor);
    if (!head) return;
    const known = this.#known.get(keyOf(head)) ?? this.#fromMap(head);
    if (known) this.#lines = { of: keyOf(head), lines: known };
    void this.#letters();
    void this.#take();
  }

  /** The mark began in another text than the editor has. */
  get #begunOutside(): boolean {
    return !!this.anchor && !!this.part && !samePart(this.#partOf(this.anchor), this.part);
  }

  /** The lines of a text by the maps that are there, with each letter as far into its word as it is among those: until the letters are told of. */
  #fromMap(place: TextPlace): LettersLine[] | null {
    const out: LettersLine[] = [];
    const page = this.#on?.page ?? 0;
    const { inLine } = this;
    for (const n of inLine ? [page] : [page - 1, page, page + 1]) {
      const map = this.#pages.mapNow(n);
      for (const box of map?.boxes.filter(({ name }) => !inLine || name === inLine.box) ?? [])
        for (const thing of box.things)
          if (thing.lines && samePlace(thing.place, place))
            for (const line of thing.lines) {
              const stops: [number, number][] = [];
              for (const word of line.words)
                for (let at = word[2]; at <= word[3]; at++)
                  if (word[3] > word[2] && stops.at(-1)?.[0] !== at)
                    stops.push([at, xOf(word, at)]);
              const { x, y, width, height, base } = line;
              const turns = [thing, box].flatMap((of): [number, number, number][] =>
                of.turn ? [[of.x + of.width / 2, of.y + of.height / 2, of.turn]] : [],
              );
              out.push({
                ...{ page: n, box: box.name, x, y, width, height, base, turns, space: height / 4 },
                stops: stops.length ? stops : [[line.words[0]?.[2] ?? 0, x]],
              });
            }
    }
    return out.length ? out : null;
  }

  /** The letters of the text that the cursor is in, and of that where the mark began, asked for where they are not known. */
  async #letters() {
    const { head, anchor } = this;
    const page = this.#on?.page ?? 1;
    const wanted = [head, anchor].filter((spot): spot is Spot => !!spot);
    await Promise.all(wanted.map((spot) => this.#ask(spot, page)));
    const now = this.head;
    const lines = now && this.#known.get(keyOf(now));
    if (!now || !lines) return;
    this.#lines = { of: keyOf(now), lines };
    const stand = standIn(lines, now.at, this.#on);
    if (stand && (stand.page !== this.#on?.page || stand.box !== this.#on.box))
      this.#on = { page: stand.page, box: stand.box };
  }

  async #ask({ element, steps }: TextPlace, page: number) {
    const place = { element, steps };
    const key = keyOf(place);
    if (this.#known.has(key) || this.#asking.has(key) || isNoted(place)) return;
    this.#asking.add(key);
    const pages = this.#pages.pages;
    const lines = await this.#pages.letters(place, page);
    // Of pages that are no more, where a letter stands is another thing.
    if (pages !== this.#pages.pages) return;
    this.#asking.delete(key);
    if (element) {
      if (lines?.length) this.#known.set(key, lines);
      return;
    }
    const { inLine } = this;
    // Every box of a page that prints such a line has its own. One whose text goes on no longer has none.
    const own = inLine && lines?.filter((line) => line.box === inLine.box);
    if (own?.length) this.#known.set(key, own);
    else if (own) this.leave();
  }

  /** The cursor is kept in view. */
  #follow() {
    const { stand } = this;
    if (stand && this.on && !this.dragging) this.#seen.show(stand.page, { ...stand, width: 1 });
  }

  // ---- what is taken with it ----

  /** The way to what is written in, by the map of its page: to the paragraph, or to the words that are marked in it. */
  async now(): Promise<Way | null> {
    const page = this.stand?.page ?? this.#on?.page;
    const map = page ? await this.#pages.map(page) : null;
    return map && this.#wayOn(map);
  }

  /** The paragraphs that what is marked goes over in the text that is written in, where they are more than one. */
  over(): readonly TextPlace[] {
    const track = this.#track;
    if (!this.mark || this.across || this.inLine || !track) return [];
    const spots = paragraphsIn(track.view.state).map(({ pos }) => this.#shown(pos + 1));
    const all = spots.flatMap((spot) =>
      spot ? [{ element: spot.element, steps: spot.steps }] : [],
    );
    return all.length > 1 ? all : [];
  }

  #wayOn(map: PageMap): Way | null {
    const { head, mark, inLine } = this;
    const track = this.#track;
    if (!head || !track) return null;
    // What is said of such a line is said of the box.
    if (inLine) return boxOf(map.number, inLine);
    const { selection } = track.view.state;
    if (selection instanceof NodeSelection && selection.node.isBlock) {
      // An image that the cursor passes is what is taken, as it is by a click.
      const spot = this.#shown(selection.from);
      const box = map.boxes.find((one) =>
        one.things.some((of) => !!spot && samePlace(of.place, spot)),
      );
      const thing = box?.things.find((of) => !!spot && samePlace(of.place, spot));
      if (box && thing && !thing.lines)
        return {
          page: map.number,
          box: { name: box.name, nth: 0 },
          thing: { kind: thing.kind, place: thing.place, style: thing.style },
        };
    }
    const way = wayInto(map, head, this.#on?.box);
    if (!way || this.across) return way;
    if (mark && samePlace(mark.from, mark.to)) {
      const word = { from: mark.from.at, to: mark.to.at };
      return wayToSpace(map, way, word) ?? { ...way, word };
    }
    return (this.#line && this.stand && wayToLine(map, way, this.stand.y)) || way;
  }

  /** Takes where the cursor is, so that the panel is of it. */
  async #take() {
    const turn = this.#turn;
    const way = await this.now();
    if (!way || turn !== this.#turn || !this.part) return;
    const { inLine } = this;
    if (same(way, this.#taking.taken) && (inLine || this.#taking.follows === this)) {
      // The box is taken already, with where what is said of it applies.
      this.#taking.follows = this;
      this.#coming = false;
      return;
    }
    void this.#taking.take(way, this);
    this.#coming = false;
  }

  /**
   * The line that the cursor is on is taken in the place of its paragraph, as long as the cursor stays there; or the
   * paragraph again. What is marked is let go of.
   */
  takeLine(line: boolean) {
    this.anchor = null;
    this.with((view) => {
      const { selection, tr } = view.state;
      if (!selection.empty) view.dispatch(tr.setSelection(Selection.near(selection.$head, -1)));
    });
    this.#line = line;
    void this.#take();
    this.focus();
  }

  // ---- the cursor put somewhere ----

  /** Puts the cursor at a place on the pages; with `anchor` what is from there to it is marked. */
  #go(spot: Spot, on: OnLine | null, anchor: Spot | null = null) {
    const to = this.#partOf(spot, on?.box);
    if (!to) return;
    // The letters that are known of such a line are those on the page where the cursor was.
    if (isLine(to) && (on?.page !== this.#on?.page || !samePart(to, this.part)))
      this.#known.delete(keyOf(spot));
    this.#turn++;
    this.#into(to);
    const track = this.#track;
    if (!track) return;
    this.empty = null;
    this.#on = on;
    this.#line = false;
    this.#noted = null;
    this.moves++;
    const { view } = track;
    if (isNoted(spot)) {
      // A note is written in its own panel, which stands beside it.
      this.#noted = spot;
      select(view, spot.steps, spot.at, spot.at);
      this.#tell();
      return;
    }
    const inside = anchor && samePart(this.#partOf(anchor), to);
    this.anchor = anchor;
    const { doc } = view.state;
    const at = (one: Spot) => doc.resolve(Math.min(this.#now(one), doc.content.size));
    const selection = TextSelection.between(at(inside ? anchor : spot), at(spot));
    if (!selection.eq(view.state.selection))
      quietly(view, () => view.dispatch(view.state.tr.setSelection(selection)));
    else this.#tell();
    view.focus();
    this.#follow();
  }

  /** The cursor at the beginning or the end of a name or a text, whether that is on the pages or not; with `anchor` what is from there to it is marked. */
  #goInto(to: PartOf, end: 'start' | 'end', on: OnLine | null, anchor: Spot | null = null) {
    this.#turn++;
    this.#into(to);
    const track = this.#track;
    if (!track) return;
    this.anchor = anchor;
    this.#on = on;
    this.moves++;
    const { view } = track;
    const { doc } = view.state;
    const edge = end === 'start' ? Selection.atStart(doc) : Selection.atEnd(doc);
    // What is marked in the text itself is so in its editor too, as in `#go`.
    const inside = anchor && samePart(this.#partOf(anchor), to);
    const selection = inside
      ? TextSelection.between(
          doc.resolve(Math.min(this.#now(anchor), doc.content.size)),
          edge.$head,
        )
      : edge;
    quietly(view, () => view.dispatch(view.state.tr.setSelection(selection)));
    view.focus();
    void this.#letters().then(() => this.#follow());
  }

  /** The cursor at a place that was not pressed, as that of something that was undone in another text. */
  goTo(spot: Spot) {
    this.#go(spot, null);
    void this.#letters().then(() => this.#follow());
  }

  /** The part that a place is in: a line that a box prints itself in the box given, or in that where the cursor is. */
  #partOf = (spot: Spot, box = this.inLine?.box): PartOf | null => partOf(spot, box);

  /** What flows where the cursor is, in a box. */
  #flow = (box: MapBox): string => {
    const { inLine } = this;
    return inLine ? flowOfLine(inLine.onward, inLine.box) : flowIn(box);
  };

  /** A line that a box prints itself is written in where the box is taken, since its words are what is said of that. Whether it is; so it is for any other text. */
  async #boxTaken(page: number, to: PartOf | null): Promise<boolean> {
    if (!isLine(to)) return true;
    const way = boxOf(page, to);
    if (same(way, this.#taking.taken) && this.#taking.known === this.#taking.takes) return true;
    // The text that the cursor is in is not left by this: the cursor comes from it.
    this.#coming = true;
    await this.#taking.take(way);
    // Something else may have been taken meanwhile.
    const is = same(way, this.#taking.taken);
    if (!is) this.#coming = false;
    return is;
  }

  /** Has the editor of a name or a text. */
  #into(to: PartOf) {
    if (this.#track && samePart(this.part, to) && !this.#track.view.isDestroyed) return;
    this.#named(to.element);
    // What is written in another text is a step of undo by itself.
    if (this.inLine) this.#project.checkpoint();
    this.#track = null;
    this.empty = null;
    this.#coming = true;
    this.part = to;
    this.made++;
    // The editor is there at once, so that what is typed next goes into it.
    flushSync();
    const view = this.editor();
    // A text that is not there, as one that was taken out meanwhile, has none.
    if (!view) return this.#end();
    this.#track = { view, part: to, shown: view.state.doc, since: new Mapping(), read: null };
  }

  /** An element that was made here is left: it gets its name. */
  #named(next: string | null) {
    const made = this.#made;
    if (!made || made === next) return;
    this.#made = null;
    this.leaves(made);
  }

  /** Nothing is written any more; what is taken stays as it is. */
  #end() {
    this.#turn++;
    this.#named(null);
    if (this.inLine) this.#project.checkpoint();
    this.part = null;
    this.empty = null;
    this.#coming = false;
    this.head = this.anchor = null;
    this.#track = null;
    this.#lines = null;
    this.#on = null;
    this.#goal = undefined;
  }

  /** Leaves the text for the box or the cell that it stands in, which is then taken. */
  leave() {
    const { empty } = this;
    const taken = this.#taking.taken;
    if (this.inLine) {
      // It is what is taken: where what is said of it applies stays as it was chosen.
      this.#end();
      this.#taking.follows = null;
      this.#seen.focus();
      return;
    }
    const holder: Way | null = empty
      ? { page: empty.page, box: { name: empty.box, nth: 0 } }
      : taken && holderOf(taken);
    this.#end();
    if (holder) void this.#taking.take(holder);
    else this.#taking.letGo();
    this.#seen.focus();
  }

  /** Gives the editor the keys, where one writes; whether one does. */
  focus(): boolean {
    if (!this.on) return false;
    this.editor()?.focus();
    return !!this.part;
  }

  /**
   * Something is done to the text where the cursor is, or to what is marked in it; whether it could be. Not while a
   * note is written in its panel: what is selected here is then its sign, and with that the whole note.
   */
  with(what: (view: EditorView) => void): boolean {
    return !this.#noted && this.#with(what);
  }

  #with(what: (view: EditorView) => void): boolean {
    const view = this.#track?.view;
    if (!view || view.isDestroyed) return false;
    what(view);
    return true;
  }

  /** The word that the cursor is in, or what is marked, as the pages know it; nothing where neither is. */
  word(): (TextPlace & { from: number; to: number }) | null {
    const { mark, head } = this;
    if (mark)
      return samePlace(mark.from, mark.to)
        ? { element: mark.from.element, steps: mark.from.steps, from: mark.from.at, to: mark.to.at }
        : null;
    const track = this.#track;
    if (!head || !track || this.#noted || this.inLine) return null;
    const { $head: at } = track.view.state.selection;
    if (!at.parent.isTextblock) return null;
    const around = wordAround(lettersOf(at.parent), at.parentOffset);
    if (!around) return null;
    const [a, b] = around.map((so) => this.#shown(at.start() + so));
    return a && b && a.at < b.at
      ? { element: head.element, steps: a.steps, from: a.at, to: b.at }
      : null;
  }

  /** The line that the cursor is on, as what is said of a line is said of it; nothing where the cursor is on none. */
  line(): { way: Way; map: PageMap } | null {
    const { stand, inLine } = this;
    const map = stand && !inLine && this.#pages.mapNow(stand.page);
    const way = map && this.head && wayInto(map, this.head, stand.box);
    const line = way && wayToLine(map, way, stand.y);
    return line ? { way: line, map } : null;
  }

  /** The way to the line that a box prints itself which the cursor is in, by which one comes to how it looks; nothing where it is in none. */
  onward(): Way | null {
    const { stand, inLine, head } = this;
    const map = stand && inLine && this.#pages.mapNow(stand.page);
    return map && head ? wayInto(map, head, inLine.box) : null;
  }

  /** Whether a point of a page is on what is marked. */
  isOnMark(map: PageMap, x: number, y: number): boolean {
    return this.litOn(map).some(
      (lit) => x >= lit.x && x <= lit.x + lit.width && y >= lit.y && y <= lit.y + lit.height,
    );
  }

  /** What is drawn of what is marked on a page. What is the same on every page is marked where one writes. */
  litOn(map: PageMap): Lit[] {
    const { mark, stand, order, inLine } = this;
    const stream = mark && this.#streamOn(map);
    if (!mark || !stream) return [];
    const box = map.boxes.find((one) => one.name === stand?.box);
    if ((box?.same || inLine) && stand?.page !== map.number) return [];
    const pieces = piecesOf(map, stream, order);
    const here = inLine ? pieces.filter((of) => of.box.name === inLine.box) : pieces;
    return litOf(markedOf(here, mark, order), map.number, this.letters);
  }

  /** What is read with the text that the cursor is in, on a page. */
  #streamOn(map: PageMap): string | null {
    const box = map.boxes.find((one) => one.name === this.stand?.box);
    return box ? streamOf(box, map.number) : 'text';
  }

  // ---- copied ----

  /** What is marked, as words and as HTML, as a copy from the text is made. */
  async copied(): Promise<{ text: string; html: string }> {
    const view = this.inLine && this.#track?.view;
    if (view) {
      const { from, to } = view.state.selection;
      const text = view.state.doc.textBetween(from, to);
      return { text, html: escaped(text) };
    }
    await this.#letters();
    const { mark, order } = this;
    const on = this.stand?.page ?? this.#on?.page;
    if (!mark || !on) return { text: '', html: '' };
    const pages = [mark.from, mark.to].flatMap(
      (spot) => standIn(this.letters(spot) ?? [], spot.at, this.#on)?.page ?? [],
    );
    const map = await this.#pages.map(on);
    const stream = (map && this.#streamOn(map)) ?? 'text';
    const [first, last] = [Math.min(on, ...pages), Math.max(on, ...pages)];
    const over = { first, last, stream, order };
    return copiedFrom(this.#project, this.#at, this.#pages, mark, over);
  }

  /** Puts what is marked on the clipboard. The clipboard is asked at once, while the key is answered. */
  copy() {
    if (!this.mark) return;
    putWritten(this.copied()).catch((error) => console.warn('the words were not copied', error));
  }

  /** Pastes what the clipboard had into the text that is written in, or that is to be, as the key does. */
  paste(data: DataTransfer | null) {
    if (!data?.types.length) return;
    if (this.empty)
      return void this.pasteFirst(new ClipboardEvent('paste', { clipboardData: data }));
    this.#with((view) => {
      const paste = { clipboardData: data, bubbles: true, cancelable: true };
      view.dom.dispatchEvent(new ClipboardEvent('paste', paste));
      view.focus();
    });
  }

  // ---- by the pointer ----

  /**
   * A text was clicked: the cursor goes there. With Shift what is from where it was to there is marked; the
   * second click after the one that put it marks the word, and the third the paragraph. Whether the cursor
   * could be there.
   */
  async press(point: Point, { count = 1, more = false } = {}): Promise<boolean> {
    if (count === 1) this.#entered = this.part ? 1 : 0;
    this.#entered ||= count;
    const times = more ? 0 : count - this.#entered;
    this.#goal = undefined;
    const turn = ++this.#turn;
    const near = await this.#pages.nearest(point.page, point.x, point.y);
    if (turn !== this.#turn) return true;
    if (!near) return false;
    const { line, ...spot } = near;
    const to = partOf(spot, line.box);
    // What is marked goes neither into a line that a box prints itself nor out of it.
    if (more && this.part && (isLine(to) || this.inLine) && !samePart(to, this.part)) return true;
    if (!(await this.#boxTaken(line.page, to)) || turn !== this.#turn) return true;
    this.#go(spot, line, more ? (this.anchor ?? this.head) : null);
    // The second click finds its own place: the answer to the first may come after it.
    if (times > 0) this.#whole(times > 1);
    return this.on;
  }

  /** Marks the word that the cursor is in, or the whole paragraph. */
  #whole(paragraph: boolean) {
    this.#with((view) => {
      const { selection } = view.state;
      const { $head: head } = selection;
      const noted = selection instanceof NodeSelection ? this.#noted : null;
      const of = noted ? (selection as NodeSelection).node : head.parent;
      if (!noted && !of.isTextblock) return;
      const { size } = of.content;
      const so = noted ? noted.at : head.parentOffset;
      const [from, to] = (paragraph ? [0, size] : wordAround(lettersOf(of), so)) ?? [0, 0];
      if (from === to) return;
      // Of a note in its panel, which has the keys.
      if (noted) return void select(view, noted.steps, from, to);
      const at = head.start();
      const { tr, doc } = view.state;
      view.dispatch(tr.setSelection(TextSelection.create(doc, at + from, at + to)));
      view.focus();
    });
  }

  /** How far the pointer is moved before it marks, in pixels: a hand that clicks is never quite still. */
  static readonly STILL = 3;
  #pressed: { x: number; y: number; point: Point } | null = null;
  #last = { x: 0, y: 0 };
  /** Whether the place under the pointer is being asked for: the next is asked for when that has come. */
  #seeking = false;
  #from: Nearest | null = null;
  #scrolling = 0;

  /** A press on the words of a page, which marks where it is dragged. */
  drag(event: PointerEvent, point: Point) {
    this.#swallow = false;
    if (event.button !== 0) return;
    this.#stop();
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
      if (Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < Writing.STILL) return;
      this.dragging = true;
    }
    event.preventDefault();
    void this.#seek();
    this.#scroll();
  };

  /** What is marked goes to where the pointer is, from where it was pressed: to the last place too, where that is let go of. */
  async #seek() {
    if (this.#seeking) return;
    this.#seeking = true;
    const pressed = this.#pressed;
    try {
      let at: { x: number; y: number } | null = null;
      while (pressed && pressed === this.#pressed && at !== this.#last) {
        at = this.#last;
        const { point } = pressed;
        this.#from ??= await this.#pages.nearest(point.page, point.x, point.y);
        const to = this.#seen.pointAt(at.x, at.y);
        const near = to && (await this.#pages.nearest(to.page, to.x, to.y));
        if (pressed !== this.#pressed || !this.#from || !near) continue;
        const { line, ...spot } = near;
        const { element, steps, at: so } = this.#from;
        const [began, goes] = [partOf(this.#from, this.#from.line.box), partOf(spot, line.box)];
        if ((isLine(began) || isLine(goes)) && !samePart(began, goes)) continue;
        if (!(await this.#boxTaken(line.page, goes)) || pressed !== this.#pressed) continue;
        this.#go(spot, line, { element, steps, at: so });
      }
    } finally {
      this.#seeking = false;
      if (pressed === this.#pressed && !this.dragging) this.#pressed = this.#from = null;
      // Another drag was begun meanwhile.
      else if (pressed !== this.#pressed && this.dragging) void this.#seek();
    }
  }

  /** Near the top or the foot of the view, the pages are scrolled while the pointer stays there. */
  #scroll() {
    if (this.#scrolling) return;
    const step = () => {
      this.#scrolling = 0;
      const el = this.#seen.scroller();
      if (!el || !this.dragging) return;
      const { top, bottom } = el.getBoundingClientRect();
      const [over, under] = [top + 24 - this.#last.y, this.#last.y - (bottom - 24)];
      const by = over > 0 ? -Math.min(24, over) : under > 0 ? Math.min(24, under) : 0;
      if (!by) return;
      const was = el.scrollTop;
      el.scrollTop += by;
      if (el.scrollTop === was) return;
      this.#last = { ...this.#last };
      void this.#seek();
      this.#scrolling = requestAnimationFrame(step);
    };
    this.#scrolling = requestAnimationFrame(step);
  }

  #up = (event: PointerEvent) => {
    const marked = this.dragging;
    if (marked) {
      // The click that the press and the letting go make is not one on the page.
      this.#swallow = true;
      setTimeout(() => (this.#swallow = false), 0);
      if (event.type === 'pointerup') this.#last = { x: event.clientX, y: event.clientY };
    }
    this.#release();
    if (marked) void this.#seek();
    else this.#pressed = this.#from = null;
  };

  /** The pointer is held no more. */
  #release() {
    this.dragging = false;
    cancelAnimationFrame(this.#scrolling);
    this.#scrolling = 0;
    window.removeEventListener('pointermove', this.#move, true);
    window.removeEventListener('pointerup', this.#up, true);
    window.removeEventListener('pointercancel', this.#up, true);
  }

  #stop() {
    this.#release();
    this.#pressed = this.#from = null;
  }

  /** Whether a click is the end of a drag that marked, and is none. */
  swallowed(): boolean {
    const was = this.#swallow;
    this.#swallow = false;
    return was;
  }

  // ---- a box that has no text ----

  /**
   * The cursor in a box that shows no text: at the end of what flows there, where that ends before it; else
   * before the first letter, which is waited for. Whether it can be there.
   */
  async into(page: number, name: string): Promise<boolean> {
    const turn = ++this.#turn;
    const map = await this.#pages.map(page);
    const box = map?.boxes.find((one) => one.name === name);
    if (!map || !box) return false;
    const last = (rows: readonly Row[]) => rows.at(-1) ?? null;
    const here = last(rowsOf(map, flowIn(box)));
    const there = here ? { page, row: here } : await this.#beyond(page, box, -1, last);
    if (turn !== this.#turn) return false;
    const to = there && partOf(there.row.thing.place);
    if (!there || !to) {
      const has = box.carries === 'element' ? this.#project.node(box.said) : undefined;
      // Something is written in it, which is printed nowhere: there is no place to show the cursor.
      return has && !has.empty ? false : this.begin(page, name);
    }
    const { box: of, line } = there.row;
    this.#goInto(to, 'end', { page: there.page, box: of.name, y: line.y });
    return true;
  }

  /** The cursor in a box where nothing is written yet: the first letter is waited for. Whether it can be there. */
  async begin(page: number, box: string): Promise<boolean> {
    const turn = ++this.#turn;
    const line = await this.#pages.firstIn(page, box);
    if (!line || turn !== this.#turn) return false;
    this.#end();
    this.empty = { page, box, line };
    this.moves++;
    flushSync();
    this.editor();
    return true;
  }

  /**
   * The first letters in it, or none where something else is to stand there: an element is made of them, and the cursor goes on after
   * them; then something can be done there. It may be asked first where new texts go: what was typed meanwhile comes after them.
   */
  first(text: string, then: () => void = () => {}) {
    const { empty } = this;
    if (!empty) return;
    const goOn = (typed: string) => {
      this.empty = empty;
      this.first(text + typed, then);
    };
    if (this.asks(empty, goOn)) return;
    const element = this.makes(empty, text);
    if (!element) return;
    this.#goInto({ element, part: 'body' }, 'end', { page: empty.page, box: empty.box });
    // Until it is on the page, the cursor stands where the first letter does.
    if (this.head) this.#lines = { of: keyOf(this.head), lines: [empty.line] };
    this.#made = element;
    this.#pages.written();
    then();
  }

  /** Something is pasted there before anything is written: an element is made for it, and takes it as any text does, with its paragraphs. Whether it could be. */
  pasteFirst(event: ClipboardEvent): boolean {
    const data = event.clipboardData;
    if (!data?.types.length || !this.empty) return false;
    if (this.pastes(this.empty, data)) return true;
    const [html, text] = ['text/html', 'text/plain'].map((of) => data.getData(of));
    const put = (view: EditorView) =>
      html ? view.pasteHTML(html, event) : view.pasteText(text, event);
    this.first('', () => void this.with(put));
    return true;
  }

  // ---- by the keys that go by lines ----

  /** A key that the editor cannot do, since it does not know the lines or what is outside its text. Whether it was one. */
  key(event: KeyboardEvent): boolean {
    const { key, shiftKey: more, ctrlKey, metaKey, altKey } = event;
    if (event.isComposing || altKey || !this.part) return false;
    const command = ctrlKey || metaKey;
    // What goes over several texts is in no editor, which would copy its own part alone.
    if (command && !more && letterOf(event) === 'c' && this.across) {
      this.copy();
      return true;
    }
    const way = {
      ArrowUp: -1,
      ArrowDown: 1,
      PageUp: -1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowRight: 1,
    }[key] as 1 | -1 | undefined;
    if (!command && (key === 'ArrowUp' || key === 'ArrowDown')) void this.#upright(way!, more);
    else if (!command && (key === 'Home' || key === 'End')) this.#toEnd(key === 'End', more);
    else if (key === 'PageUp' || key === 'PageDown') void this.#byView(way!, more);
    else if (!command && way) return this.#sideways(way, more);
    else return false;
    return true;
  }

  /** From where a mark goes on that is made longer: where it began, or the cursor. */
  #begins = (more: boolean) => (more ? (this.anchor ?? this.head) : null);

  /** To the line under or over, as far across as the cursor was. */
  async #upright(way: 1 | -1, more: boolean) {
    const { stand } = this;
    const map = stand && this.#pages.mapNow(stand.page);
    const box = map?.boxes.find((one) => one.name === stand?.box);
    if (!stand || !map || !box) return;
    const rows = rowsOf(map, this.#flow(box));
    const here = rowAt(rows, stand);
    if (!here) return;
    const goal = (this.#goal ??= stand.x - here.column);
    const anchor = this.#begins(more);
    const next = rowBy(rows, here, way, goal);
    if (next) return this.#toRow(stand.page, next, goal, anchor);
    const turn = this.#turn;
    const beyond = this.inLine
      ? null
      : await this.#beyond(stand.page, box, way, (all) => firstBy(all, way, goal));
    if (turn !== this.#turn) return;
    if (beyond) return this.#toRow(beyond.page, beyond.row, goal, anchor);
    // There is no line there: to the beginning of the first, or the end of the last.
    this.#toEnd(way > 0, more);
  }

  #toRow(page: number, row: Row, goal: number, anchor: Spot | null) {
    const { place } = row.thing;
    const x = row.column + goal;
    const exact = this.#known
      .get(keyOf(place))
      ?.find((line) => line.page === page && Math.abs(line.y - row.line.y) < 0.5);
    const words = row.line.words.filter((word) => word[3] > word[2]);
    const off = (word: (typeof words)[number]) => Math.max(0, word[0] - x, x - word[0] - word[1]);
    const nearest = words.reduce<(typeof words)[number] | null>(
      (best, word) => (!best || off(word) < off(best) ? word : best),
      null,
    );
    const at = exact
      ? placeAt(exact, x)
      : nearest
        ? letterAt(nearest, x)
        : (row.line.words[0]?.[2] ?? 0);
    this.#go({ ...place, at }, { page, box: row.box.name, y: row.line.y }, anchor);
    this.#goal = goal;
    this.#ahead(page, row);
  }

  /** The letters of the texts over and under a line are asked for, so that they are there when the cursor comes. */
  #ahead(page: number, row: Row) {
    const map = this.#pages.mapNow(page);
    const rows = map ? rowsOf(map, this.#flow(row.box)) : [];
    for (const way of [1, -1] as const) {
      const next = rowBy(rows, row, way, this.#goal ?? 0);
      if (next) void this.#ask(next.thing.place, page);
      else void this.#pages.maps([page + way].filter((n) => n >= 1));
    }
  }

  /** The first line on the pages after one, or before it, that what flows through a box goes on on, as `which` chooses it. */
  async #beyond(
    page: number,
    from: MapBox,
    way: 1 | -1,
    which: (rows: readonly Row[]) => Row | null,
  ): Promise<{ page: number; row: Row } | null> {
    // What is the same on every page goes on on none.
    if (from.same) return null;
    const flow = flowIn(from);
    const count = this.#pages.pages.length;
    let on: number[] = [];
    if (flow === 'text') for (let n = page + way; n >= 1 && n <= count; n += way) on.push(n);
    else if (from.carries === 'element' && from.said) {
      const all = await pagesBoxes(this.#pages.key, from.said).catch(() => []);
      on = [...new Set(all.map((one) => one.page))].filter((n) => way * (n - page) > 0);
      on.sort((a, b) => way * (a - b));
    }
    for (const n of on.slice(0, 40)) {
      const map = await this.#pages.map(n);
      const rows = map ? rowsOf(map, flow) : [];
      const row = which(rows);
      if (!row) continue;
      return { page: n, row };
    }
    return null;
  }

  /** To the beginning or the end of the line. */
  #toEnd(end: boolean, more: boolean) {
    const { stand, head } = this;
    if (!stand || !head) return;
    this.#goal = undefined;
    const [first, last] = endsOf(stand.line);
    this.#go({ ...head, at: end ? last : first }, stand, this.#begins(more));
  }

  /** So far up or down as is seen at once, with the pages. */
  async #byView(way: 1 | -1, more: boolean) {
    const { stand } = this;
    const el = this.#seen.scroller();
    if (!stand || !el) return;
    const at = this.#seen.inWindow(stand.page, stand.x, stand.y + stand.height / 2);
    const was = el.scrollTop;
    el.scrollTop += way * 0.9 * el.clientHeight;
    const point = this.#seen.pointAt(
      at.x,
      at.y + way * (0.9 * el.clientHeight) - (el.scrollTop - was),
    );
    const turn = ++this.#turn;
    const near = point && (await this.#pages.nearest(point.page, point.x, point.y));
    if (!near || turn !== this.#turn) return;
    const { line, ...spot } = near;
    this.#go(spot, line, this.#begins(more));
  }

  /** Past the end of its text the cursor goes on in the next that flows there; else the editor does it. */
  #sideways(way: 1 | -1, more: boolean): boolean {
    this.#goal = undefined;
    const track = this.#track;
    if (!track) return false;
    const { doc, selection } = track.view.state;
    const aside = this.#begunOutside;
    if (aside && !more) {
      // What is marked is let go of, and the cursor is at the end of it that is gone towards.
      const { mark } = this;
      const spot = way > 0 ? mark!.to : mark!.from;
      this.#go(spot, null);
      return true;
    }
    if (!selection.empty && !more) return false;
    const edge = way > 0 ? Selection.atEnd(doc) : Selection.atStart(doc);
    if (selection.head !== edge.head) {
      if (!aside) return false;
      const { $head: head } = selection;
      const next = Selection.near(doc.resolve(head.pos + way), way);
      track.view.dispatch(track.view.state.tr.setSelection(next));
      return true;
    }
    void this.#toNext(way, more);
    return true;
  }

  /** To the text after this one, or before it. */
  async #toNext(way: 1 | -1, more: boolean) {
    const { part: from, stand } = this;
    if (isLine(from)) return;
    const map = stand && this.#pages.mapNow(stand.page);
    const box = map?.boxes.find((one) => one.name === stand?.box);
    if (!from || !stand || !map || !box) return;
    const rows = rowsOf(map, flowIn(box));
    const here = rowAt(rows, stand);
    const anchor = this.#begins(more);
    const turn = this.#turn;
    const { next } = partBy(rows, from, way);
    const other = (all: readonly Row[]) => {
      const of = way > 0 ? all : [...all].reverse();
      return of.find((row) => !samePart(partOf(row.thing.place), from)) ?? null;
    };
    const to = next
      ? { page: stand.page, row: next }
      : here && (await this.#beyond(stand.page, box, way, other));
    if (!to || turn !== this.#turn) return;
    const place = partOf(to.row.thing.place)!;
    const on = { page: to.page, box: to.row.box.name, y: to.row.line.y };
    this.#goInto(place, way > 0 ? 'start' : 'end', on, anchor);
  }

  /** What a key means that the editor leaves to what is about it (`RichText`). */
  action = (action: KeyAction): boolean => {
    const { part: at } = this;
    if (!at) return false;
    switch (action) {
      case 'escape':
        this.leave();
        return true;
      case 'enter':
        // In a name: on to the text.
        if (at.part !== 'title') return false;
        this.#goInto({ element: at.element, part: 'body' }, 'start', this.#on);
        return true;
      case 'backspace-at-start':
        void this.#toNext(-1, false);
        return true;
      case 'delete-at-end':
        return false;
      default:
        return true;
    }
  };
}
