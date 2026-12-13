/**
 * Adjusting what is taken of the pages (the plan of the new typesetting, step
 * 10). What can be adjusted, and where it can hold, is in `adjusting.ts`; here
 * is what is chosen of that while something is taken, what is said there now,
 * and the changes: asking for less or more, fixing, letting go, and having it
 * hold elsewhere. Each is one step of undo of the project, and the pages are
 * made anew at once (`Pages`), while what is taken stays taken (`Taking`).
 *
 * What was said since something was taken is remembered, so that it can go
 * along where another place to hold is chosen. It is known by what stands in
 * the project and not by what was pressed: where it was undone meanwhile, or
 * another has said otherwise, nothing goes along.
 */

import type { AskedIn } from '$lib/api/pages';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import type { Project } from '$lib/project/model/project.svelte';
import {
  asked,
  canFix,
  canLess,
  dialsOf,
  firstPlace,
  fixed,
  isChosen,
  isFixed,
  isSaid,
  keepersOf,
  keyOf,
  madeOf,
  namesAt,
  placesOf,
  rounded,
  targetOf,
  within,
  type Dial,
  type DialId,
  type Place,
  type Saying,
  type Taken,
  type Target,
} from './adjusting';
import { edgesOf, type Edge } from './dragging';
import type { Pages } from './pages.svelte';
import type { Taking } from './taking.svelte';
import type { About } from './told';
import { thereOn, type There, type Way } from './ways';

/** What a line was when something was first asked of it, of which a wish for it alone is made. */
interface LineWas {
  spaces: number;
  asked: AskedIn;
  target: Target;
}

/** What was said with the bar since something was taken: so many steps more, or a value it was fixed at. */
interface SaidSince {
  by?: number;
  to?: number | string;
  line?: LineWas;
}

/** Of a dial, where something was said since, what stood there before, and what each thing that has stood there since comes to. */
interface Since {
  place: string;
  before: Saying;
  states: Map<string, SaidSince>;
}

/** A dial and what is to be said of it at a place. */
type Say = { dial: Dial; saying: Saying };

const NOTHING: Saying = { said: {} };
const sign = (saying: Saying) => JSON.stringify(saying);
const without = (said: Record<string, unknown>, names: readonly string[]) =>
  Object.fromEntries(Object.entries(said).filter(([name]) => !names.includes(name)));
const only = (said: Record<string, unknown>, names: readonly string[]) =>
  Object.fromEntries(names.flatMap((name) => (name in said ? [[name, said[name]]] : [])));

export class Adjusting {
  readonly #taking: Taking;
  readonly #pages: Pages;
  readonly #project: Project;
  readonly #at: string;

  /** What was chosen since something was taken, which holds as long as that is. */
  #chosen = $state.raw<{ takes: number; dial?: DialId; place?: string; said?: number }>({
    takes: -1,
  });
  /** What a dial comes to that was just turned, until the pages have been made with it: pressed again and again, it goes on from there. */
  #ahead = $state.raw<{ dial: DialId; value: number | string; said: number } | null>(null);
  /** What a dial is dragged to. */
  #dragged = $state.raw<{ dial: DialId; value: number } | null>(null);
  #since: { takes: number; dials: Map<DialId, Since> } = { takes: -1, dials: new Map() };

  constructor(taking: Taking, pages: Pages, project: Project, at: string) {
    this.#taking = taking;
    this.#pages = pages;
    this.#project = project;
    this.#at = at;
  }

  // ---- what is taken ----

  /** What is read to say what something is. */
  readonly about = $derived.by((): About => ({
    project: this.#project,
    at: this.#at,
    pages: this.#pages.pages,
    single: this.#pages.single,
    called: this.#pages.called,
  }));
  readonly #now = $derived.by((): Taken | null => {
    const way = this.#taking.taken;
    if (!way) return null;
    const page = this.#pages.pages[way.page - 1];
    const map = this.#taking.maps.get(way.page);
    const there = map && page ? thereOn(way, map, page)[0] : undefined;
    return { way, page, map, there, told: this.#taking.look };
  });
  /** Where one of the ways to it stands on its page. */
  on(way: Way): There | undefined {
    const { page, map } = this.#now ?? {};
    return map && page ? thereOn(way, map, page)[0] : undefined;
  }
  /** Where it stands on its page. */
  get there(): There | undefined {
    return this.#now?.there;
  }
  readonly #target = $derived(this.#now && targetOf(this.#now));
  /** The adjustments that were made of it and hold, the surest last. */
  readonly #made = $derived.by((): Adjusted[] => {
    const [now, target] = [this.#now, this.#target];
    if (!now || !target) return [];
    const all = keepersOf(target, now.map).flatMap((id) => [...this.#project.adjustedIn(id)]);
    return madeOf(
      target,
      all.filter((one) => !this.#pages.asleep.has(one.id)),
      now.map,
    );
  });

  // ---- what is chosen ----

  readonly #mine = $derived.by(() =>
    this.#chosen.takes === this.#taking.takes ? this.#chosen : null,
  );
  #choose(what: { dial?: DialId; place?: string }) {
    const { dial, place, said } = this.#mine ?? {};
    const now = what.place === undefined ? said : this.#project.pagesChanged;
    this.#chosen = { dial, place, ...what, said: now, takes: this.#taking.takes };
  }

  /** What can be adjusted of it, each with its value as it is, or as it was just asked to be. */
  readonly dials = $derived.by((): Dial[] => {
    const [now, dragged, ahead] = [this.#now, this.#dragged, this.#ahead];
    if (!now) return [];
    const waits =
      ahead &&
      ahead.said === this.#project.pagesChanged &&
      (this.#pages.madeWith < ahead.said || this.#taking.seen !== this.#pages.pages);
    return dialsOf(now, this.about).map((dial) => {
      if (dragged?.dial === dial.id) return { ...dial, value: dragged.value };
      return waits && ahead.dial === dial.id ? { ...dial, value: ahead.value } : dial;
    });
  });
  /** The one that less and more are of: of a text at first its size. */
  readonly dial = $derived.by((): Dial | undefined => {
    const id = this.#mine?.dial ?? 'size';
    return this.dials.find((dial) => dial.id === id) ?? this.dials[0];
  });
  readonly places = $derived.by((): Place[] =>
    this.#now && this.dials.length ? placesOf(this.#now, this.about) : [],
  );
  /** The place that what is said holds at. */
  readonly place = $derived.by((): Place | undefined => {
    const { place: chosen, said } = this.#mine ?? {};
    const found = chosen && this.places.find((place) => keyOf(place) === chosen);
    if (!this.#now) return found || undefined;
    const says = (place: Place) => this.dials.some((dial) => isSaid(this.#saying(place, dial)));
    // Where something was chosen and nothing is said of it there after something was undone, it is
    // shown where something is said, if anywhere.
    if (found && (said === this.#project.pagesChanged || says(found) || !this.places.some(says)))
      return found;
    return firstPlace(this.#now, this.places, says);
  });

  chooseDial(id: DialId) {
    this.#choose({ dial: id });
  }

  // ---- what is said ----

  /** What is said of a dial at a place, and nowhere else. */
  #saying(place: Place, dial: Dial): Saying {
    const names = namesAt(dial, place);
    if (place.at !== 'here') return { said: only(this.#project.designSaid(place.element), names) };
    const one = this.#made.findLast((a) => names.some((name) => name in a.said));
    if (!one) return NOTHING;
    const { on, from, to } = one;
    return {
      said: only(one.said, names),
      ...(one.asked ? { asked: one.asked } : {}),
      // A wish of a line stands at the words that it was made of.
      ...(on === 'line' ? { from, to } : {}),
    };
  }
  readonly #here = $derived.by((): Saying => {
    const [place, dial] = [this.place, this.dial];
    return place && dial ? this.#saying(place, dial) : NOTHING;
  });

  /** Whether something is said of the dial at the place shown, so that it can be let go. */
  readonly said = $derived(isSaid(this.#here));
  /** Whether it is fixed there. */
  readonly fixed = $derived(!!this.dial && !isChosen(this.dial) && isFixed(this.#here));
  /** Whether it can be fixed there. */
  readonly canFix = $derived(!!this.dial && !!this.place && canFix(this.dial, this.place));
  readonly canLess = $derived(
    !!this.dial && !!this.place && canLess(this.dial, this.place, this.#now?.told),
  );

  // ---- changing it ----

  /** Asks for less, or for more; of what is fixed, for another number. */
  ask(way: -1 | 1) {
    const [dial, place] = [this.dial, this.place];
    if (!dial || !place || isChosen(dial) || (way < 0 && !this.canLess)) return;
    const before = this.#here;
    const around = this.#askedIn();
    const line = this.#lineNow(around);
    // Asked of a line or a space alone, it holds in its surroundings, which are not known at once.
    const on = this.#target?.on;
    if (place.at === 'here' && (on === 'line' || on === 'space') && !around) return;
    const next = asked(dial, place, before, way, line ?? { spaces: 0, asked: around });
    const was = this.#sinceOf(dial, place, before).states.get(sign(before));
    const value = typeof dial.value === 'number' ? rounded(dial.value + way * dial.step) : 0;
    let since: SaidSince;
    if (isFixed(next)) since = { to: value };
    else {
      const by = was?.by ?? 0;
      // A line alone is asked one thing or the other, and the last of them holds.
      const turned = dial.of === 'spaces' && place.at === 'here' && by * way < 0;
      since = { by: turned ? way : by + way, line: was?.line ?? line };
    }
    this.#say(dial, place, next, since, dial.of === 'length' ? value : undefined);
  }

  /** Fixes it, at a value or as it is now; whether it could be. */
  fix(value?: number | string): boolean {
    const [dial, place] = [this.dial, this.place];
    if (!dial || !place) return false;
    const to = value ?? dial.value;
    if (dial.of === 'length' && !(typeof to === 'number' && within(dial, to))) return false;
    if (dial.of === 'font' && !to) return false;
    if (isChosen(dial) ? typeof to !== 'string' : !canFix(dial, place)) return false;
    // The words of a line are kept where they stand, and nowhere else.
    const since = dial.of === 'spaces' ? null : { to };
    this.#say(dial, place, fixed(dial, place, to), since, dial.of === 'spaces' ? undefined : to);
    return true;
  }

  /** The pin: fixes it as it is, or lets go of it where it is fixed. */
  pin() {
    if (this.fixed) this.letGo();
    else this.fix();
  }

  /** Takes away what is said of it at the place shown: it is then as it would be without. */
  letGo() {
    const [dial, place] = [this.dial, this.place];
    if (!dial || !place || !this.said) return;
    this.#say(dial, place, NOTHING, null);
  }

  /**
   * Has it hold elsewhere: what was said since it was taken goes along, and
   * where it was said stands what stood there before. What was said earlier
   * stays where it is.
   */
  choose(to: Place) {
    const from = this.place;
    if (!from || keyOf(from) === keyOf(to)) return;
    const goes = this.dials.flatMap((dial) => {
      const since = this.#sinceNow().get(dial.id);
      if (since?.place !== keyOf(from)) return [];
      const said = since.states.get(sign(this.#saying(from, dial)));
      const before = this.#saying(to, dial);
      const next = said && this.#elsewhere(dial, to, before, said);
      return next ? [{ dial, said, before, next, back: since.before }] : [];
    });
    if (goes.length)
      this.#change(() => {
        this.#write(
          from,
          goes.map(({ dial, back }) => ({ dial, saying: back })),
        );
        this.#write(
          to,
          goes.map(({ dial, next }) => ({ dial, saying: next })),
        );
      });
    this.#choose({ dial: this.dial?.id, place: keyOf(to) });
    for (const { dial, said, before } of goes)
      this.#sinceNow().set(dial.id, {
        place: keyOf(to),
        before,
        states: new Map([[sign(this.#saying(to, dial)), said]]),
      });
  }

  /** What was said of a dial, as it is said at another place; nothing where it cannot be said there. */
  #elsewhere(dial: Dial, to: Place, before: Saying, { by, to: value, line }: SaidSince) {
    if (!namesAt(dial, to).length) return null;
    if (value !== undefined)
      return isChosen(dial) || canFix(dial, to) ? fixed(dial, to, value) : null;
    if (!by) return null;
    if (dial.of !== 'spaces' || to.at !== 'here') return asked(dial, to, before, by);
    // Asked of the line as it was before anything was said.
    return line
      ? { ...asked(dial, to, before, by, line), from: line.target.from, to: line.target.to }
      : null;
  }

  // ---- dragging ----

  /** The edges that it can be dragged by. */
  readonly edges = $derived.by((): Edge[] => (this.#now ? edgesOf(this.#now, this.dials) : []));
  readonly dragging = $derived(this.#dragged !== null);

  /** A dial is dragged to a value, which is shown and not yet said. */
  drag(id: DialId, value: number) {
    if (this.dial?.id !== id) this.chooseDial(id);
    this.#dragged = { dial: id, value };
  }

  /** Let go of: it is fixed at what it was dragged to; or as it was, where it was given up. */
  drop(given = true) {
    const dragged = this.#dragged;
    this.#dragged = null;
    if (dragged && given) this.fix(dragged.value);
  }

  // ---- writing it ----

  #sinceNow(): Map<DialId, Since> {
    const { takes } = this.#taking;
    if (this.#since.takes !== takes) this.#since = { takes, dials: new Map() };
    return this.#since.dials;
  }

  /** What was said of a dial at a place since something was taken; begun anew where what stands there is none of it. */
  #sinceOf(dial: Dial, place: Place, now: Saying): Since {
    const all = this.#sinceNow();
    const before = all.get(dial.id);
    const known = before?.place === keyOf(place);
    if (known && (before.states.has(sign(now)) || sign(before.before) === sign(now))) return before;
    const since: Since = { place: keyOf(place), before: now, states: new Map() };
    all.set(dial.id, since);
    return since;
  }

  #say(dial: Dial, place: Place, next: Saying, since: SaidSince | null, value?: number | string) {
    const of = this.#sinceOf(dial, place, this.#here);
    this.#change(() => this.#write(place, [{ dial, saying: next }]));
    // The place stays, also where what is said makes another the nearest with something in it.
    this.#choose({ dial: dial.id, place: keyOf(place) });
    if (since) of.states.set(sign(this.#saying(place, dial)), since);
    else this.#sinceNow().delete(dial.id);
    const said = this.#project.pagesChanged;
    this.#ahead = value === undefined ? null : { dial: dial.id, value, said };
  }

  /** A change that is one step of undo, whatever was done just before it. */
  #change(change: () => void) {
    this.#project.checkpoint();
    this.#project.transact(change);
    this.#project.checkpoint();
  }

  /** Says of some dials at a place what is given, and nothing else of them. */
  #write(place: Place, all: readonly Say[]) {
    const project = this.#project;
    if (place.at !== 'here') {
      const changes: Record<string, unknown> = {};
      for (const { dial, saying } of all)
        for (const name of namesAt(dial, place)) changes[name] = saying.said[name];
      project.sayDesign(place.element, changes);
      return;
    }
    const target = this.#target;
    if (!target) return;
    const names = all.flatMap(({ dial }) => dial.here);
    const says = (one: Adjusted) => names.some((name) => name in one.said);
    const made = this.#made;
    const last = made.findLast(says) ?? made.at(-1);
    // Of several made of the same, as where two paragraphs became one, one is left that says it.
    for (const one of made.filter((one) => one !== last && says(one)))
      this.#keep(one, without(one.said, names), one);
    const said = Object.assign(
      last ? without(last.said, names) : {},
      ...all.map((a) => a.saying.said),
    );
    const [{ saying }] = all;
    const asked = saying.asked;
    const at = saying.from
      ? { ...target, from: saying.from, to: saying.to }
      : this.#stretch(target, last);
    this.#keep(at, said, last, asked);
  }

  /** Where it is kept: at what is taken, and at all that was adjusted with it before, as both halves of a word or of a paragraph that was divided since. */
  #stretch(target: Target, before: Adjusted | undefined): Target {
    const [from, to] = [before?.from, before?.to];
    if (!before || !from || target.on === 'line')
      return target.on === 'paragraph' ? { ...target, ...this.#wholeOf(target) } : target;
    if (target.on !== 'words' || !to || !target.from || !target.to) return before;
    const at = (so: number) => ({ steps: target.from!.steps, at: so });
    return {
      ...target,
      from: at(Math.min(from.at, target.from.at)),
      to: at(Math.max(to.at, target.to.at)),
    };
  }

  /** Keeps an adjustment with what it is to say, in the place of one that there was; or lets that go where it says nothing. */
  #keep(at: Target, said: Record<string, unknown>, before?: Adjusted, asked?: AskedIn) {
    const { on, element, from, to, box } = at;
    if (!Object.keys(said).length) {
      if (before) this.#project.letAdjustmentGo(before.element, before.id);
      return;
    }
    const adjustment: Adjustment = {
      on,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      ...(box === undefined ? {} : { box }),
      said,
      ...(asked ? { asked } : {}),
    };
    this.#project.adjust(element, adjustment, before?.id);
  }

  /** The place after the last letter of a paragraph. */
  #wholeOf({ element, from }: Target): Pick<Adjustment, 'to'> {
    const at = this.#project.lengthOfText(element, from!.steps);
    return at === null ? {} : { to: { steps: from!.steps, at } };
  }

  /** What a wish of a line or a space is asked in: the words, as they are printed, how wide the room of their line is, and their font and size. */
  #askedIn(): AskedIn | undefined {
    const { told, there } = this.#now ?? {};
    const on = this.#target?.on;
    if (told?.words === undefined || !there?.line || (on !== 'line' && on !== 'space')) return;
    const { font, size } = told.look;
    return { words: told.words, width: there.line.room ?? there.line.width, font, size };
  }

  /** The line that is taken, as it is now. */
  #lineNow(asked: AskedIn | undefined): LineWas | undefined {
    const [target, line] = [this.#target, this.there?.line];
    if (target?.on !== 'line' || !line || !asked) return undefined;
    return { spaces: line.spaces ?? 0, asked, target };
  }
}
