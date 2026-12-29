/**
 * What is told of the pages beside them: the marks beside a box that is full
 * and beside what no longer fits, whose words are shown one at a time with the
 * ways that mend them; and what was adjusted by hand on a page, listed in the
 * panel of the page, one of which is shown on the page while it is pointed
 * at. One for each view of pages, made with it (`PagesView.svelte`), and had by
 * what is in that view through `tellingOf`.
 *
 * What no longer fits is said at once where it comes of a change near
 * something adjusted by hand, and a box that is full where it is taken; the
 * least lines broken elsewhere have their mark alone. *Leave it* takes the
 * words away, and the mark stays. Nothing of it is printed, and no count of it is shown
 * elsewhere.
 */

import { getContext, setContext, tick, untrack } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import type { LookAsked, MapThing, PageMap } from '$lib/api/pages';
import { familyOf } from '$lib/fonts/said';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import { inStepIn, isInStep, letInStepGo, type InStepHere } from '../in-step/in-step';
import { isKept } from '../keeping/kept';
import type { Adjusting } from '../adjusting.svelte';
import type { Pages } from '../pages.svelte';
import { LAST, type Taking } from '../taking.svelte';
import { goesOn } from '../through/going-on';
import type { GoingOn } from '../through/going-on.svelte';
import { isHalf, tieOf, tieWith, untie } from '../ties/ties';
import { samePlace } from '../under';
import { stepOf, type Way } from '../ways';
import { linesIn, pictureSaid, shrinkFor, toTheNext } from './mending';
import { goesOnFrom, keyOf, toldOf, type Mend, type Told } from './troubles';

const KEY = Symbol('telling');

/** What the view of pages that something stands in tells of them. */
export const tellingOf = (): Telling | undefined => getContext<Telling | undefined>(KEY);

/** Why an adjustment does nothing now, where that is known. */
export type Why = 'words' | 'font' | 'size' | 'width';

export class Telling {
  readonly #pages: Pages;
  readonly #taking: Taking;
  readonly #adjusting: Adjusting;
  readonly #goingOn: GoingOn;
  readonly #project: Project;
  readonly #go: (page: number) => void;

  /** What is told, of every page. */
  readonly told = $derived.by(() => toldOf(this.#pages.trouble));
  /** Of each page, what is told of it. */
  readonly byPage = $derived.by(() => {
    const out = new Map<number, Told[]>();
    for (const one of this.told) out.set(one.page, [...(out.get(one.page) ?? []), one]);
    return out;
  });
  /** That whose words are shown, by its key; nothing where none are. */
  open = $state<string | null>(null);
  /** What was left as it is: its words are not shown again until its mark is pressed. */
  readonly left = new SvelteSet<string>();
  /** What was adjusted that is pointed at in the list, and is shown on its page. */
  pointed = $state.raw<{ page: number; one: Adjusted } | null>(null);
  /** The list is of the whole document, page by page. */
  whole = $state(false);

  /** `go` brings a page into view, and takes it. */
  constructor(
    pages: Pages,
    taking: Taking,
    adjusting: Adjusting,
    goingOn: GoingOn,
    project: Project,
    go: (page: number) => void,
  ) {
    this.#go = go;
    this.#pages = pages;
    this.#taking = taking;
    this.#adjusting = adjusting;
    this.#goingOn = goingOn;
    this.#project = project;
    setContext(KEY, this);
  }

  /** Says at once what newly no longer fits, after the first making: called as the view is made. */
  follow() {
    let before: Set<string> | null = null;
    $effect(() => {
      const now = this.told;
      // Before the first making there is nothing that what comes is new beside.
      const made = this.#pages.pages.length > 0;
      untrack(() => {
        if (!made) return;
        const keys = new Set(now.map(keyOf));
        if (before) {
          const come = now.find(
            (one) =>
              one.kind === 'broken' && !before!.has(keyOf(one)) && this.#adjustedNear(one.page),
          );
          if (come) this.open = keyOf(come);
        }
        if (this.open && !keys.has(this.open)) this.open = null;
        for (const key of [...this.left]) if (!keys.has(key)) this.left.delete(key);
        before = keys;
      });
    });
  }

  /** Something adjusted by hand acts on a page, or on the one before or after it. */
  #adjustedNear(page: number): boolean {
    const pages = this.#pages.pages;
    return [page - 1, page, page + 1].some((n) => !!pages[n - 1]?.adjusted?.length);
  }

  /** Why a half of a tie made by hand does not hold, by its id; nothing where it holds. */
  unheld(id: string): 'box' | 'ties' | null {
    return this.#pages.untied.get(id) ?? null;
  }

  /** Why two texts in step are not so on a page, by half of that; nothing where they are. */
  outOfStep(half: string, page: number): 'box' | 'ties' | null {
    const is = this.#pages.outOfStep.find(
      ({ halves, pages }) => halves.includes(half) && pages!.includes(page),
    );
    return is?.why ?? null;
  }

  /** What has its words shown: that which was opened, or the box that is full where it is taken. */
  readonly shown = $derived.by((): Told | null => {
    if (this.open) return this.told.find((one) => keyOf(one) === this.open) ?? null;
    const taken = this.#taking.taken;
    if (!taken || stepOf(taken) !== 'box' || !taken.box) return null;
    const full = this.byPage
      .get(taken.page)
      ?.find((one) => one.kind === 'over' && one.box === taken.box!.name);
    // What can go on in another box has its sign alone, and the panel says how much is left over.
    const says = full && !(goesOnFrom(full) && goesOn(this.#adjusting.there?.box));
    return says && !this.left.has(keyOf(full)) ? full : null;
  });

  /** The sign of a box that is full is pressed: another box is asked for that its text goes on in. */
  async goOn(one: Told) {
    if (one.kind !== 'over') return;
    const map = await this.#pages.map(one.page);
    const box = map?.boxes.find((of) => of.name === one.box);
    if (box) this.#goingOn.start(one.page, box);
  }

  /** The mark of something is pressed: its words are shown, or taken away where they were. */
  press(one: Told) {
    const key = keyOf(one);
    if (this.shown && keyOf(this.shown) === key) this.leave(one);
    else {
      this.left.delete(key);
      this.open = key;
    }
  }

  /** The words of something go, and its mark stays. */
  leave(one: Told) {
    this.left.add(keyOf(one));
    if (this.open === keyOf(one)) this.open = null;
  }

  // ---- what was adjusted ----

  /**
   * Every adjustment of the document made by hand, by its id: not where pages began when they were kept (`keeping/`), nor
   * where a page of the writer's own stands in the text (`row/`).
   */
  readonly #all = $derived.by(() => {
    const out = new Map<string, Adjusted>();
    for (const id of this.#project.elementsOfPages())
      for (const one of this.#project.adjustedIn(id))
        if (!isKept(one) && one.on !== 'after') out.set(one.id, one);
    return out;
  });

  /** What was adjusted by hand and acts on a page: of a tie whose two words stand there, one half. */
  on(page: number): Adjusted[] {
    const ids = this.#pages.pages[page - 1]?.adjusted ?? [];
    // Two texts kept in step all through are told by their boxes, each pair once (`in-step/`); a tie by hand once.
    const ties = new Set<string>();
    return ids.flatMap((id) => {
      const one = this.#all.get(id);
      if (!one || isInStep(one) || (isHalf(one) && ties.has(tieOf(one)))) return [];
      if (isHalf(one)) ties.add(tieOf(one));
      return [one];
    });
  }

  /** What does nothing now, of the elements that stand on a page. */
  asleepOn(map: PageMap | undefined): Adjusted[] {
    if (!map) return [];
    const elements = new Set(map.within ?? []);
    for (const box of map.boxes)
      for (const thing of box.things) if (thing.place.element) elements.add(thing.place.element);
    const asleep = this.#pages.asleep;
    return [...this.#all.values()].filter(
      (one) => asleep.has(one.id) && elements.has(one.element) && !isInStep(one),
    );
  }

  /** The texts in step all through, each pair at the first page on which it is not so, or else where a box first has one of them. */
  readonly #inStep = $derived.by(() => {
    const out = new Map<number, InStepHere[]>();
    for (const one of inStepIn(this.#project, this.#adjusting.about.at)) {
      const not = this.#pages.outOfStep.filter(({ halves }) => halves.includes(one.halves[0]));
      const boxes = [one.element, one.with].flatMap((id) => this.#pages.boxed[id]?.[0] ?? []);
      const at = not.length ? not.flatMap(({ pages }) => pages!) : boxes;
      if (!at.length) continue;
      const page = Math.min(...at);
      out.set(page, [...(out.get(page) ?? []), one]);
    }
    return out;
  });

  /** Of the whole document: each page that something adjusted by hand acts on, with that and the texts in step told of there; and how many there are. */
  readonly everywhere = $derived.by(() => {
    const pages = this.#pages.pages.flatMap((page, i) => {
      const inStep = this.#inStep.get(i + 1) ?? [];
      const all = page.adjusted?.length ? this.on(i + 1) : [];
      return page.adjusted?.length || inStep.length ? [{ page: i + 1, all, inStep }] : [];
    });
    // A tie is one, though its words stand on two pages.
    const count = new Set(
      pages.flatMap(({ all, inStep }) => [
        ...all.map((one) => (isHalf(one) ? tieOf(one) : one.id)),
        ...inStep.map((one) => one.tie),
      ]),
    ).size;
    return { pages, count };
  });

  /** The map of a page, as far as it can be had. */
  mapOf(page: number): Promise<PageMap | null> {
    return this.#pages.map(page);
  }

  /** Goes to a page of the whole document's list, which is then the page the list is of. */
  goTo(page: number) {
    this.pointed = null;
    this.whole = false;
    this.#go(page);
    this.#taking.take({ page });
  }

  /** Adjusts something by hand, one step of undo, as the panel does: for the scripts, which cannot point at a space. */
  adjust(element: string, adjustment: Adjustment): string | null {
    let id: string | null = null;
    this.#adjusting.change(() => (id = this.#project.adjust(element, adjustment)));
    return id;
  }

  /** Lets an adjustment go: one step of undo, as the arrow at it does. Of a tie, both halves. */
  letGo(one: Adjusted) {
    if (this.pointed?.one.id === one.id) this.pointed = null;
    // Of a tie, by hand or of two texts in step, both halves go together.
    this.#adjusting.change(() =>
      isInStep(one)
        ? letInStepGo(this.#project, one)
        : isHalf(one)
          ? untie(this.#project, tieWith(this.#project, one))
          : this.#project.letAdjustmentGo(one.element, one.id),
    );
  }

  /** Why one that sleeps does nothing, where it was asked of a line, a space or a paragraph on a page whose map is had. */
  async why(one: Adjusted, map: PageMap | undefined): Promise<Why | null> {
    const asked = one.asked;
    if (!asked || !one.from || !map) return null;
    const thing = map.boxes
      .flatMap((box) => box.things)
      .find((one_: MapThing) =>
        samePlace(one_.place, { element: one.element, steps: one.from!.steps }),
      );
    if (!thing) return null;
    // Of a paragraph, all that is written in it now.
    const [at, to] =
      one.on === 'paragraph' ? [0, LAST] : [one.from.at, one.to?.at ?? one.from.at + 1];
    const ask: LookAsked = {
      element: one.element,
      steps: one.from.steps,
      at,
      to,
      kind: thing.kind,
      style: thing.style,
    };
    const now = await this.#pages.setting(ask);
    if (!now) return null;
    if (now.words !== undefined && now.words !== asked.words) return 'words';
    if (familyOf(now.look.font) !== asked.font) return 'font';
    if (Math.abs(now.look.size - asked.size) > 0.01) return 'size';
    return one.on === 'paragraph' ? null : 'width';
  }

  // ---- the ways that mend ----

  /** Mends what is told in one of its ways. */
  async mend(one: Told, way: Mend) {
    // Its words go; Leave it keeps them away while it is still to be told, and so does a box that is dragged larger, whose
    // edges they would lie over. After another way they are said again where it is still to be told.
    if (way === 'leave' || way === 'larger') this.leave(one);
    else if (this.open === keyOf(one)) this.open = null;
    if (way === 'leave') return;
    const map = await this.#pages.map(one.page);
    if (!map) return;
    if (one.kind === 'over') {
      const box = map.boxes.find((of) => of.name === one.box);
      if (!box) return;
      const taken: Way = { page: one.page, box: { name: box.name, nth: 0 } };
      if (way === 'larger') this.#taking.take(taken);
      else if (way === 'smaller-text')
        await this.#sayOfBox(taken, { shrink: shrinkFor(linesIn(box), one.lines ?? 0) });
      return;
    }
    // What stands past its page, or reaches over the fold, is only told of, and left as it is.
    if (one.kind !== 'broken') return;
    if (way === 'picture-lower' || way === 'picture-smaller') {
      const said = one.room ? pictureSaid(map, one.room, way) : null;
      if (said)
        await this.#sayOfBox({ page: one.page, box: { name: said.box, nth: 0 } }, said.said);
      return;
    }
    const next = toTheNext(one.place);
    if (next) this.#adjusting.change(() => this.#project.adjust(next.element, next.adjustment));
  }

  /** Takes a box and says something of it, as its panel would. */
  async #sayOfBox(way: Way, said: Record<string, unknown>) {
    this.#taking.take(way);
    for (let turn = 0; turn < 80; turn++) {
      const now = this.#adjusting.now;
      if (
        now &&
        stepOf(now.way) === 'box' &&
        now.way.box?.name === way.box?.name &&
        now.there?.box
      ) {
        this.#adjusting.sayOfBox(said);
        return;
      }
      await tick();
      await new Promise((done) => setTimeout(done, 25));
    }
  }
}
