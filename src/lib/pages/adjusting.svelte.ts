/**
 * Adjusting what is taken of the pages. What can be adjusted, and where it can
 * hold, is in `adjusting.ts`; here is what is chosen of that while something is
 * taken, what is said there now, and the changes: asking for less or more,
 * fixing, letting go, and having it hold elsewhere. Each is one step of undo of
 * the project, and the pages are made anew at once (`Pages`), while what is
 * taken stays taken (`Taking`).
 *
 * What was said since something was taken is remembered, so that it can go
 * along where a wider place to hold is chosen. It is known by what stands in
 * the project and not by what was pressed: where it was undone meanwhile, or
 * another has said otherwise, nothing goes along.
 *
 * All that can be said of what is taken is in groups (`everything/`), of which the
 * panel beside the pages has a row for each dial. While that is shown and nothing
 * is taken, it is of the document.
 */

import {
  pagesFind,
  pagesLay,
  type AskedIn,
  type BoxSaid,
  type FontSaid,
  type Laid,
  type MapBox,
  type MapThing,
  type Margin,
  type PageMap,
  type Scripts,
} from '$lib/api/pages';
import { asStep, fromStep } from '$lib/project/model/design-paths';
import { designSaidIn, sayDesignIn } from '$lib/document/designs';
import { heldAt } from '$lib/document/documents.svelte';
import { carriedFonts } from '$lib/document/fonts';
import { sayFontFor } from '$lib/document/fonts-said';
import { familyKey } from '$lib/fonts/fonts.svelte';
import { familyOf } from '$lib/fonts/said';
import type { Adjusted, Adjustment } from '$lib/project/model/changing/designs';
import { bringAlong } from '$lib/project/model/changing/kinds-moved';
import { kindsLacked } from '$lib/project/model/document-kinds';
import { designReader } from '$lib/document/levels';
import type { Project } from '$lib/project/model/project.svelte';
import { sameWay } from '$lib/project/model/spots';
import {
  asked,
  canFix,
  canLess,
  firstPlace,
  fixed,
  inBoxes,
  isChosen,
  isFixed,
  isOfDesign,
  isOfLines,
  isSaid,
  isWider,
  keepersOf,
  keyOf,
  lookOf,
  madeOf,
  namesAt,
  placeFor,
  partOf,
  placesOf,
  rounded,
  targetOf,
  withParts,
  within,
  withNames,
  writtenNames,
  type Dial,
  type DialId,
  type Place,
  type Saying,
  type Taken,
  type Target,
} from './adjusting';
import { withSame } from './boxes/contained';
import { addPages, adding, type Adds } from './boxes/add-pages';
import { hasPages } from './through/text-of';
import { comesNoMore, goingHere } from './boxes/going';
import {
  aloneOf,
  carriedOf,
  carryBox,
  drawnOf,
  holdElsewhere,
  isHigh,
  isOnSide,
  letBoxGo,
  letDrawnGo,
  pathFor,
  roomOf,
  sayOfDrawn,
  type Carried,
  type Rect,
} from './drawn-boxes';
import { edgesOf, type Edge } from './dragging';
import { endsThePage } from './ending/ending';
import { groupsOf, type Group } from './everything/groups';
import { sharedBy, withPart } from './everything/shared';
import type { Edge as Line } from './fields/sides';
import { writeLaid } from './laying';
import {
  backFrom,
  designOfPath,
  nameOf,
  numberOf,
  placedApart,
  madeNumber,
  sayTogether,
  togetherSaid,
  writeTogether,
} from './moving/apart';
import { numbering } from '$lib/figures/numbering.svelte';
import type { Block } from '$lib/api/text';
import { newForBox } from '$lib/document/boxes';
import { NewTexts } from '$lib/document/new-texts.svelte';
import { newId } from '$lib/util/id';
import { placedFrom, placeOf } from './moving/sizing';
import type { Pages } from './pages.svelte';
import { LAST, type Taking } from './taking.svelte';
import {
  eachOnce,
  keptOf,
  saidForAll,
  saidOf,
  sayOfAll,
  type BoxesOfText,
  type Kept,
} from './through/all-boxes';
import { kindTaken, type About } from './told';
import { optionChanged } from './choosing/changing.svelte';
import { facedBy } from './sides';
import { comesAgain, holdOnAll } from './boxes/again';
import { canFollow, followText, laidByHand, pageToDrawOn, stayOnPage } from './boxes/following';
import { isOnly } from './boxes/here';
import { boxSaidBy, boxSaidIn, inEveryDesign, settingsSaid } from './boxes/in-design';
import { goesOnWhereFull, sameFromOne, sameOnMany } from './boxes/same';
import { stayingOnFirst, takenOut } from './boxes/staying';
import {
  aloneFromHereOn,
  fromHereOn,
  fromTheStart,
  goWithText,
  canGoWithText,
  letCopyGo,
  onPages,
  saidHere,
} from './boxes/on-pages';
import { same, stepOf as fromWay, thereOn, type There, type Way } from './ways';

/** What a line was when something was first asked of it, of which a wish for it alone is made. */
interface LineWas {
  spaces: number;
  asked: AskedIn;
  target: Target;
}

/** One thing that something is said of: what is known of it, and the adjustments that were made of it and hold, the surest last. */
interface One {
  now: Taken;
  target: Target | null;
  made: readonly Adjusted[];
}
/** One of several boxes: where what is said of it holds, and its settings. */
interface OneOfAll extends One {
  place: Place | undefined;
  dials: readonly Dial[];
}

/** The name of an element where it stands on the pages. */
interface NameOnPage {
  element: string;
  page: number;
  map: PageMap;
  size: { width: number; height: number };
  thing: MapThing;
}

/** What was said since something was taken: so many steps more, or a value it was fixed at. */
interface SaidSince {
  by?: number;
  to?: unknown;
  line?: LineWas;
}

/** Of a dial, where something was said since, what stood there before, and what each thing that has stood there since comes to. */
interface Since {
  place: string;
  before: Saying;
  states: Map<string, SaidSince>;
}

/** The way to the document, where nothing is taken. */
const DOCUMENT: Way = { over: 'document', page: 1 };

/** The colours and the fonts that every document has (`crates/pages/src/read/plain.json`). */
const ALWAYS = { colours: ['text'], fonts: ['text', 'heading', 'code', 'formula'] } as const;

/** A dial and what is to be said of it at a place; and the value that is, where another dial has it go along (`to`). */
type Say = { dial: Dial; saying: Saying };
type Goes = Say & { to: number | null };

/**
 * How far a box is from the outer side, or from the foot, is nothing to one that stands from the other side and is said
 * to be so wide, or so high: where the one is written, the last is let go of. By the dial of the first, those of the two.
 */
const GIVES_WAY: Readonly<Record<DialId, readonly [near: string, size: string, dial: DialId]>> = {
  fromOuter: ['inner', 'width', 'boxWidth'],
  fromFoot: ['top', 'height', 'boxHeight'],
};

/** The dials of how far a box is from each side. */
const FROM_SIDES = {
  ...{ inner: 'fromInner', outer: 'fromOuter', top: 'fromTop', foot: 'fromFoot' },
} as const;

/**
 * What is said of each of all boxes that a text runs through by how it is itself, also as it is written or chosen: another
 * edge that they are placed from leaves each where it is, each is turned about its own middle, one that is no longer as high
 * as its text is as high as it is now, and of the line at one side each keeps what is not given. Anything else that is
 * written or chosen goes for all as it is.
 */
const isOfItself = ({ id, of }: Dial) =>
  ['from', 'turn', 'asContent'].includes(id) || of === 'edge';

const NOTHING: Saying = { said: {} };
/** Whether it is said to be so much more than it would be, and not how much it is. */
const isMore = (value: unknown) => typeof value === 'object' && value !== null;
/** What a dial comes to with a step more or less: what is said of it then, which the pages may not have come with yet, or else what they tell. */
const stepped = (dial: Dial, place: Place, way: -1 | 1, { said }: Saying): number => {
  const is = said[namesAt(dial, place)[0]];
  return typeof is === 'number'
    ? rounded(is * (dial.per ?? 1))
    : rounded(((dial.value as number | null) ?? dial.from ?? 0) + way * dial.step);
};
const sign = (saying: Saying) => JSON.stringify(saying);
/** By what the place of a paragraph is told from that of another. */
const placeKey = ({ element, from }: Target) => JSON.stringify([element, from?.steps]);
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
  #chosen = $state.raw<{ takes: number; place?: string; said?: number }>({ takes: -1 });
  /** What a dial comes to that was just turned, until the pages have been made with it: pressed again and again, it goes on from there. */
  #ahead = $state.raw<{ dial: DialId; value: unknown; said: number } | null>(null);
  /** What a dial is dragged to. */
  #dragged = $state.raw<{ dial: DialId; value: number } | null>(null);
  #since: { takes: number; dials: Map<DialId, Since> } = { takes: -1, dials: new Map() };
  /** Whether the panel beside the pages is shown: with nothing taken it is of the document. */
  whole = $state(false);
  /** Which time something was taken it is that a colour is to be picked in, by a press on it (`images/picking.ts`). */
  #picks = $state.raw(-1);
  /** The boxes that the text of the box that is taken runs through, as `through/` has them. */
  through = $state.raw<BoxesOfText | null>(null);
  /** Where what is made for a box of these pages goes, and the question about that. */
  readonly newTexts: NewTexts;

  constructor(taking: Taking, pages: Pages, project: Project, at: string) {
    this.#taking = taking;
    this.#pages = pages;
    this.#project = project;
    this.#at = at;
    this.newTexts = new NewTexts(project, at);
  }

  // ---- what is taken ----

  /** What is read to say what something is. */
  readonly about = $derived.by((): About => ({
    project: this.#project,
    at: this.#at,
    pages: this.#pages.pages,
    single: this.#pages.sides.single,
    called: this.#pages.called,
    boxed: this.#pages.boxed,
  }));
  readonly #now = $derived.by((): Taken | null => {
    const whole = this.#taking.document;
    const way = this.#taking.taken;
    if (!way) return this.whole ? { way: DOCUMENT, told: whole, whole } : null;
    return this.#asTaken(way, this.#taking.look);
  });
  /** What is known of something by the way to it, with how it is. */
  #asTaken(way: Way, told: Taken['told'], map = this.#taking.maps.get(way.page)): Taken {
    const page = this.#pages.pages[way.page - 1];
    const there = map && page ? thereOn(way, map, page)[0] : undefined;
    const box = fromWay(way) === 'box' ? there?.box : undefined;
    const drawn = drawnOf(this.#project, box);
    return {
      ...{ way, page, map, there, told, whole: this.#taking.document },
      ...(drawn ? { drawn } : {}),
      ...(map && (box || fromWay(way) === 'page') ? { only: this.#isOnly(map) } : {}),
      ...(map && box ? this.#ofPages(map, box) : {}),
    };
  }
  /** Whether a page is the only one of its design yet, or what is said is of all pages of that: while an option of a choice is changed it is of all that this is of. */
  #isOnly(map: PageMap): boolean {
    return isOnly(this.#pages.pages, map) || (!map.own && optionChanged(this.#project, this.#at));
  }
  /** On which of its pages a box is that a design has, or that its page alone has it. */
  #ofPages(map: PageMap, box: MapBox): Pick<Taken, 'on' | 'alone'> {
    const [project, at] = [this.#project, this.#at];
    if (aloneOf(project, at, map, box)) return { alone: true };
    return { on: onPages(project, at, this.#pages.pages, map, box, this.#pages.sides) };
  }
  /** What is adjusted: what is taken, or the document where everything is shown and nothing is. */
  get now(): Taken | null {
    return this.#now;
  }
  /** Whether a colour of the image that is taken is waited for; and it is asked for, or no more. */
  get picking(): boolean {
    return this.#picks === this.#taking.takes;
  }
  pick(on: boolean) {
    this.#picks = on ? this.#taking.takes : -1;
  }
  /** Where one of the ways to it stands on its page. */
  on(way: Way): There | undefined {
    const { page, map } = this.#now ?? {};
    return map && page ? thereOn(way, map, page)[0] : undefined;
  }
  /** Where it stands on its page. */
  get there(): There | undefined {
    return this.#now?.there;
  }
  readonly #one = $derived(this.#now && this.#oneOf(this.#now));
  #oneOf(now: Taken): One {
    const target = targetOf(now);
    if (!target) return { now, target, made: [] };
    return { now, target, made: now.drawn ? [now.drawn] : this.#madeAt(target, now.map) };
  }
  get #target(): Target | null {
    return this.#one?.target ?? null;
  }
  #madeAt(target: Target, map: PageMap | undefined): Adjusted[] {
    const all = keepersOf(target, map, this.#at).flatMap((id) => [...this.#project.adjustedIn(id)]);
    return madeOf(
      target,
      // Where a page ends is said by a button of its own, apart from what else is said of its line.
      all.filter((one) => !this.#pages.asleep.has(one.id) && !endsThePage(one)),
      map,
    );
  }

  // ---- several boxes together ----

  /** Those that are taken together, each as one that is taken alone; none before it is told how all of them are. */
  readonly together = $derived.by((): Taken[] => {
    const { several, looks } = this.#taking;
    if (looks.length !== several.length) return [];
    return several.map((way, i) => this.#asTaken(way, looks[i]));
  });
  readonly #all = $derived.by((): OneOfAll[] =>
    this.together.map((now) => {
      const one = this.#oneOf(now);
      const groups = groupsOf(withNames(now, one.made), this.about);
      const dials = groups.flatMap((group) => group.dials);
      return { ...one, dials, place: this.#alone(one) };
    }),
  );
  /** Of one of several what is said holds for its page alone; and for all like it where that is the only one yet, or nothing can be said of it alone (`sayOfBoxHere`). */
  #alone({ now, made }: One): Place | undefined {
    const places = placesOf(now, this.about);
    const here = places.find((place) => place.at === 'here' || place.alone);
    const all = places.find((place) => place.at === 'everywhere' && !place.alone);
    return here && (!now.only || here.alone || made.length) ? here : (all ?? here);
  }
  /** Each of them with a setting that all of them have. */
  #each(id: DialId): { one: OneOfAll; dial: Dial; place: Place }[] {
    return this.#all.flatMap((one) => {
      const dial = one.dials.find((dial) => dial.id === id);
      return dial && one.place ? [{ one, dial, place: one.place }] : [];
    });
  }
  /** What the settings that are shown are of: what is taken, or the first of several boxes. */
  get shownOf(): Taken | null {
    return this.together[0] ?? this.#now;
  }

  // ---- what is chosen ----

  readonly #mine = $derived.by(() =>
    this.#chosen.takes === this.#taking.takes ? this.#chosen : null,
  );
  #choose(place: string) {
    this.#chosen = { place, said: this.#project.pagesChanged, takes: this.#taking.takes };
  }

  /** A dial with its value as it is, or as it was just asked to be. */
  readonly #shown = $derived.by(() => {
    const [dragged, ahead] = [this.#dragged, this.#ahead];
    const waits =
      ahead &&
      ahead.said === this.#project.pagesChanged &&
      (this.#pages.madeWith < ahead.said || this.#taking.seen !== this.#pages.pages);
    return (dial: Dial): Dial => {
      if (dragged?.dial === dial.id) return { ...dial, value: dragged.value };
      // As it was said, whatever name it was said by.
      return waits && ahead.dial === dial.id
        ? { ...dial, value: ahead.value, named: undefined }
        : dial;
    };
  });
  /** All that can be adjusted of it, in groups, what is asked for most first. */
  readonly groups = $derived.by((): Group[] => {
    const isOne = this.#one && !this.#taking.several.length;
    const of = (one: One) => groupsOf(withNames(one.now, one.made), this.about);
    const groups = isOne
      ? of(this.#one)
      : sharedBy(this.together.map((now) => of(this.#oneOf(now))));
    return groups.map((group) => ({ ...group, dials: group.dials.map(this.#shown) }));
  });
  /** The same without the groups, each once. */
  readonly dials = $derived.by((): Dial[] => {
    const all = this.groups.flatMap((group) => group.dials);
    return all.filter((dial, i) => all.findIndex((other) => other.id === dial.id) === i);
  });
  /** One of them by its name; nothing where what is taken has none such. */
  dialOf(id: DialId): Dial | undefined {
    return this.dials.find((dial) => dial.id === id);
  }
  readonly places = $derived.by((): Place[] => {
    const isOne = this.#now && !this.#taking.several.length;
    const places = isOne ? placesOf(this.#now, this.about) : [];
    const box = this.#now?.there?.box;
    if (!box || !places.some((place) => place.at === 'within')) return places;
    // What a box contains is said where it is made: in an element, where it was drawn on a page of that and is to be on all of those.
    const carries = `/boxes/${asStep(box.name)}/carries`;
    const makes = (element: string) =>
      Object.keys(designSaidIn(this.#project, this.#at, element)).some((path) =>
        path.endsWith(carries),
      );
    const design = this.#now?.map?.design ?? 'text';
    if (makes(this.#at) || boxSaidIn(this.#project, this.#at, design, box.name)?.carries)
      return places;
    return places.map((place) =>
      place.at === 'within' && makes(place.element) ? { ...place, has: true } : place,
    );
  });
  /** The place that what is said holds at. */
  readonly place = $derived.by((): Place | undefined => {
    const { place: chosen, said } = this.#mine ?? {};
    const found = chosen && this.places.find((place) => keyOf(place) === chosen);
    if (!this.#now || !this.places.length) return undefined;
    // What is said of the design of the whole, as of all notes, is not said of this.
    const own = this.dials.filter(
      (dial) => dial.own || !dial.here.some((name) => name.includes('/')),
    );
    const says = (place: Place) => own.some((dial) => isSaid(this.#saying(place, dial)));
    // Where something was chosen and nothing is said of it there after something was undone, it is
    // shown where something is said, if anywhere.
    if (found && (said === this.#project.pagesChanged || says(found) || !this.places.some(says)))
      return found;
    return firstPlace(this.#now, this.places, says);
  });

  // ---- what is said ----

  /**
   * The element that keeps what is said of the design at a place. Which pages an element has is said for it alone by its
   * id, `uses/#<id>/…`, in the design of the document, as its *Pages of its own* are (`row/`): said within the element
   * it would make a design of pages that holds there alone, and no page of that can be laid by hand.
   */
  readonly #keeps = (place: Place) => (place.at === 'here' ? this.#at : place.element);

  /** What is said of a dial at a place, and nowhere else. */
  #saying(place: Place, dial: Dial, of: One | null = this.#one): Saying {
    // A length said as a part of what it would be is said of it too.
    const names = withParts(namesAt(dial, place));
    if (place.at === 'through') {
      const taken = this.#takenBox();
      return { said: taken ? saidOf(this.#project, this.#at, taken, names) : {} };
    }
    if (isOfDesign(dial, place)) {
      // What the boxes of such texts said, and are to say no more, is said of them all with it.
      const all = [...names, ...inBoxes(dial, place, names).map(({ path }) => path)];
      return { said: only(designSaidIn(this.#project, this.#at, this.#keeps(place)), all) };
    }
    if (dial.printed) {
      const printed = this.#project.node(dial.printed)?.printed ?? null;
      return printed === null ? NOTHING : { said: { [names[0]]: printed } };
    }
    const one = of?.made.findLast((a) => names.some((name) => name in a.said));
    if (!one) return NOTHING;
    const { on, from, to } = one;
    return {
      said: only(one.said, names),
      ...(one.asked ? { asked: one.asked } : {}),
      // A wish of a line stands at the words that it was made of.
      ...(on === 'line' ? { from, to } : {}),
    };
  }
  /**
   * How a dial stands: where what is asked of it holds, which is another place
   * than that shown where it cannot be said there; whether something is said of
   * it there, so that it can be let go, and whether that is fixed; whether
   * it can be fixed there, and asked to be less; and whether what is said there
   * goes for all boxes of a text, and less and more are asked of each of them.
   */
  stands(dial: Dial) {
    if (this.#all.length) return this.#standsOfAll(dial);
    const place = placeFor(dial, this.places, this.place);
    const saying = place ? this.#saying(place, dial) : NOTHING;
    return {
      place,
      said: isSaid(saying),
      fixed: !isChosen(dial) && !dial.steps && isFixed(saying),
      canFix: !!place && canFix(dial, place),
      canLess: !!place && canLess(dial, place, this.#now?.told),
      forAll: place?.at === 'through',
      each: !!place && this.#isOfEach(dial, place),
    };
  }

  /** The same of what several boxes have: what holds of all of them. */
  #standsOfAll({ id }: Dial) {
    const each = this.#each(id).map(({ one, dial, place }) => {
      const saying = this.#saying(place, dial, one);
      return {
        said: isSaid(saying),
        fixed: !isChosen(dial) && !dial.steps && isFixed(saying),
        canFix: canFix(dial, place),
        canLess: canLess(dial, place, one.now.told),
      };
    });
    const all = (what: 'said' | 'fixed' | 'canFix' | 'canLess') => each.every((one) => one[what]);
    return {
      place: undefined,
      forAll: false,
      each: false,
      ...{ said: all('said'), fixed: all('fixed'), canFix: all('canFix'), canLess: all('canLess') },
    };
  }

  // ---- changing it ----

  /** Where a dial is said, and what is said of it there. */
  #where(dial: Dial) {
    const place = placeFor(dial, this.places, this.place);
    return { dial, place, before: place ? this.#saying(place, dial) : NOTHING };
  }

  /** Asks for less, or for more; of what is fixed, for another number. */
  ask(way: -1 | 1, of: Dial) {
    if (this.#all.length) return this.#askAll(way, of);
    const { dial, place, before } = this.#where(of);
    if (place && this.#isOfEach(dial, place)) return this.#askEach(way, dial, place);
    if (!place || isChosen(dial)) return;
    if (way < 0 && !canLess(dial, place, this.#now?.told)) return;
    const around = this.#askedIn(dial);
    const line = this.#lineNow(around);
    // Asked of a line or a space alone, or of how the lines of a paragraph fall, it holds in its surroundings, which are
    // not known at once.
    if (place.at === 'here' && this.#hasSurroundings(dial) && !around) return;
    if (this.#asksFirst(dial, place, () => this.ask(way, of))) return;
    const next = asked(dial, place, before, way, line ?? { spaces: 0, asked: around });
    const was = this.#sinceOf(dial, place, before).states.get(sign(before));
    const value = rounded(((dial.value as number | null) ?? dial.from ?? 0) + way * dial.step);
    if (this.#turnOver(dial, value)) return;
    if (way > 0 && dial.of !== 'spaces' && !within(dial, value)) return;
    let since: SaidSince;
    if (isFixed(next)) since = { to: value };
    else {
      const by = was?.by ?? 0;
      // A line alone is asked one thing or the other, and the last of them holds.
      const turned = dial.of === 'spaces' && place.at === 'here' && by * way < 0;
      since = { by: turned ? way : by + way, line: was?.line ?? line };
    }
    this.#say(dial, place, next, since, dial.of === 'spaces' ? undefined : value);
  }

  /** Fixes it, at a value or as it is now, or chooses it; whether it could be. */
  fix(value: unknown, of: Dial): boolean {
    if (this.#all.length) return this.#fixAll(value, of);
    const { dial, place } = this.#where(of);
    if (!place) return false;
    const to = value === undefined ? dial.value : value;
    if (dial.id === 'setTogether' && to === 'apart' && this.#setApart(dial, place)) return true;
    // Where it may be nothing, that is said as any other.
    if (to === null ? dial.none === undefined : !this.#can(dial, place, to)) return false;
    if (place.at === 'through' && isOfItself(dial)) {
      const isGiven = (_: string, i: number) =>
        dial.of !== 'edge' || ['width', 'colour'][i] in (to as Partial<Line>);
      this.#sayOfEach(dial, place, (one, _, before) => {
        // One that is as high as it is said to be stays so.
        if (one.id === 'asContent' && one.value === to) return { to, saying: before };
        const so = withPart(one, to);
        const said = only(fixed(one, place, so).said, namesAt(one, place).filter(isGiven));
        return { to: so, saying: { said: { ...before.said, ...said } } };
      });
      return true;
    }
    if (this.#turnOver(dial, to)) return true;
    if (this.#isOfLines(dial) && !this.#askedIn(dial)) return false;
    if (this.#asksFirst(dial, place, () => this.fix(value, of))) return true;
    // The words of a line are kept where they stand, and nowhere else.
    const since = dial.of === 'spaces' ? null : { to };
    this.#say(dial, place, fixed(dial, place, to), since, dial.of === 'spaces' ? undefined : to);
    return true;
  }

  /**
   * What is said of a box that is turned so that it stands on its side, or no longer does: it stands where it would if it
   * were turned by any other angle, about its middle, and says the room that it has there (`roomOf`). Nothing of any other.
   */
  #turned({ id, value }: Dial, to: unknown, now: Taken | null): BoxSaid | null {
    const box = now?.there?.box;
    if (id !== 'turn' || !now?.map || !now.page || !box || fromWay(now.way) !== 'box') return null;
    const byNow = this.#saidByNow(now);
    const [was, turn] = [Number((byNow ? byNow.turn : value) ?? 0), Number(to ?? 0)];
    if (isOnSide(was) === isOnSide(turn)) return null;
    const { x, y, width, height } = box;
    const rect = { x, y, width, height };
    const said = now.drawn?.said ?? byNow ?? now.told?.look ?? {};
    const room = roomOf(rect, was, isHigh(said));
    const on = { ...now.map, panel: box.panel };
    return { turn, ...placeOf(on, now.page, roomOf(rect, turn, true), said, room) };
  }
  /**
   * What a box says as the project has it, where the pages have not come with that yet: how it is turned, how large it is and
   * where it stands, and all else as they tell it. Nothing where they have come.
   */
  #saidByNow(now: Taken): Readonly<Record<string, unknown>> | null {
    const { madeWith, pages } = this.#pages;
    const [project, at, { map, there, drawn }] = [this.#project, this.#at, now];
    if (madeWith >= project.pagesChanged && this.#taking.seen === pages) return null;
    if (drawn || !map || !there?.box) return drawn?.said ?? null;
    const within = (map.within ?? []).filter((id) => id !== at).reverse();
    const design = map.design ?? 'text';
    const elements = [at, ...within];
    const typed = boxSaidBy(project, at, design, there.box.name, map.left, elements, {});
    const said = Object.assign(typed, ...this.#oneOf(now).made.map((one) => one.said));
    const look = (now.told?.look ?? {}) as Record<string, unknown>;
    // So much more than it would be is told as what that comes to.
    const is = (name: string) => (isMore(said[name]) ? look[name] : said[name]) ?? null;
    const names = ['turn', 'width', 'height', ...Object.keys(FROM_SIDES)];
    return { ...look, ...Object.fromEntries(names.map((name) => [name, is(name)])) };
  }
  /**
   * The same where how a box is turned is let go of at a place: it is turned as what lies under that has it (`#under`),
   * with the room that it takes so, and that is not said of it. One that was drawn is then turned by nothing.
   */
  #turnedBack(dial: Dial, place: Place, now: Taken | null): BoxSaid | null {
    if (dial.id !== 'turn') return null;
    const said = this.#turned(dial, this.#under(dial, place, now).turn, now);
    return said && { ...said, turn: undefined };
  }
  /** Turns the box that is taken so. Whether it was such. */
  #turnOver(dial: Dial, to: unknown): boolean {
    const said = this.#turned(dial, to, this.#now);
    if (!said) return false;
    this.sayOfBox(said);
    this.#ahead = { dial: dial.id, value: to, said: this.#project.pagesChanged };
    return true;
  }

  // ---- all boxes that a text runs through, each by how it is ----

  /** Whether less and more of a dial are asked of each of the boxes of a text, from what that has itself: of every number of a box. */
  readonly #isOfEach = (dial: Dial, { at }: Place) =>
    at === 'through' && (!isChosen(dial) || dial.of === 'edge');

  /** Asks for less, or for more, of each box of a text than it has itself. Where one of them cannot have that, nothing is asked. */
  #askEach(way: -1 | 1, of: Dial, place: Place) {
    this.#sayOfEach(of, place, (dial, { now }, before) => {
      if (dial.of === 'edge') {
        const line = dial.value as Line;
        const [name] = namesAt(dial, place);
        const was = Number(before.said[name] ?? line.width);
        const width = Math.max(dial.least ?? 0, rounded(was + way * dial.step));
        const saying = { said: { ...before.said, [name]: width } };
        return width === was ? null : { to: { ...line, width }, saying };
      }
      const saying = asked(dial, place, before, way);
      const to = stepped(dial, place, way, saying);
      const can = way < 0 ? canLess(dial, place, now.told) : within(dial, to);
      return can ? { to, saying } : null;
    });
  }

  /**
   * Says something of each box that the text of the box that is taken runs through: what `say` makes of its dial, of how it is
   * and of what is said of it already, all in one step of undo; where that comes `to` nothing, it is let go of. Those that it
   * does nothing to stay as they are, unless that are all. How each is, is asked first: one time after another.
   */
  #sayOfEach(
    of: Dial,
    place: Place,
    say: (dial: Dial, one: One, before: Saying) => { to: unknown; saying: Saying } | null,
  ) {
    const { takes } = this.#taking;
    this.#line = this.#line
      .then(async () => {
        const taken = this.#takenBox();
        const have = (await this.#eachThrough()).flatMap(({ box, one }) => {
          const dial = one.dials.find((dial) => dial.id === of.id);
          return dial ? [{ box, one, dial }] : [];
        });
        const does = have.filter(({ dial }) => !dial.off);
        const all = (does.length ? does : have).map(({ box, one, dial }) => {
          const names = withParts(namesAt(dial, place));
          const said = say(dial, one, { said: saidOf(this.#project, this.#at, box, names) });
          return { box, one, dial, said };
        });
        if (takes !== this.#taking.takes || !all.every(({ said }) => said)) return;
        this.change(() => {
          for (const { box, one, dial, said } of all) {
            const { to, saying } = said!;
            const turned =
              to === undefined
                ? this.#turnedBack(dial, place, one.now)
                : this.#turned(dial, to, one.now);
            const says = [{ dial, saying }, ...this.#goesWith(dial, place, to, one)];
            if (turned) sayOfAll(this.#project, this.#at, [box], turned);
            else this.#writeThrough([box], place, says);
          }
        });
        this.#choose(keyOf(place));
        this.#sinceNow().delete(of.id);
        const own = all.find(({ box }) => box.page === taken?.page && box.name === taken.name);
        const value = own?.said?.to;
        const { pagesChanged } = this.#project;
        this.#ahead = value === undefined ? null : { dial: of.id, value, said: pagesChanged };
      })
      .catch((error) => console.warn('the boxes of a text were not changed', error));
  }
  #line: Promise<void> = Promise.resolve();

  /** The boxes that the text of the box that is taken runs through, each as if it were taken by itself. */
  async #eachThrough(): Promise<{ box: Kept; one: OneOfAll }[]> {
    const boxes = eachOnce(this.#allThrough());
    await this.#pages.maps(boxes.map(({ page }) => page));
    const all = await Promise.all(
      boxes.map(async (box) => {
        const { page, name } = box;
        const told = await this.#pages.all({ page, box: name });
        const way: Way = { page, box: { name, nth: 0 } };
        const one = this.#oneOf(this.#asTaken(way, told, this.#pages.mapNow(page)));
        const dials = groupsOf(withNames(one.now, one.made), this.about);
        return { box, one: { ...one, dials: dials.flatMap((of) => of.dials), place: undefined } };
      }),
    );
    return all.filter(({ one }) => one.now.there?.box);
  }

  /** Asks for less, or for more, of each of several boxes than it has itself. Where one of them cannot have that, nothing is asked. */
  #askAll(way: -1 | 1, of: Dial) {
    const each = this.#each(of.id).map(({ one, dial, place }) => {
      const saying = asked(dial, place, this.#saying(place, dial, one), way);
      const now = stepped(dial, place, way, saying);
      const can = way < 0 ? canLess(dial, place, one.now.told) : within(dial, now);
      return { one, dial, place, can, now, saying };
    });
    if (!isChosen(of) && each.every(({ can }) => can))
      this.#sayOfAll(of, each, of.mixed ? undefined : each[0]?.now);
  }

  /** Fixes it for each of several boxes, at one value, or each as it is now; whether it could be. */
  #fixAll(value: unknown, of: Dial): boolean {
    const each = this.#each(of.id).map(({ one, dial, place }) => {
      const now = value === undefined ? dial.value : withPart(dial, value);
      const can = now === null ? dial.none !== undefined : this.#can(dial, place, now);
      return { one, dial, place, can, now, saying: fixed(dial, place, now) };
    });
    if (!each.length || !each.every(({ can }) => can)) return false;
    this.#sayOfAll(of, each, value === undefined ? undefined : each[0].now);
    return true;
  }

  /** Says something of each of several boxes, all in one step of undo. */
  #sayOfAll(
    of: Dial,
    each: readonly { one: OneOfAll; dial: Dial; place: Place; now: unknown; saying: Saying }[],
    value: unknown,
  ) {
    this.change(() => {
      for (const { one, dial, place, now, saying } of each) {
        const turned =
          now === undefined
            ? this.#turnedBack(dial, place, one.now)
            : this.#turned(dial, now, one.now);
        if (turned) this.#sayOfBox(turned, one, place);
        else this.#write(place, [{ dial, saying }, ...this.#goesWith(dial, place, now, one)], one);
      }
    });
    const said = this.#project.pagesChanged;
    this.#ahead = value === undefined ? null : { dial: of.id, value, said };
  }

  /** Says something of each of several boxes, by what is known of it, as how text goes about it. One step of undo. */
  sayOfEach(more: (now: Taken) => BoxSaid) {
    this.change(() => {
      for (const one of this.#all) this.#sayOfBox(more(one.now), one, one.place);
    });
  }

  #can(dial: Dial, place: Place, to: unknown): boolean {
    if (dial.of === 'spaces') return canFix(dial, place);
    if (!isChosen(dial)) return typeof to === 'number' && within(dial, to);
    return dial.of !== 'font' || !!to;
  }

  /**
   * Says a size, or the room from line to line, as a part of what it would be
   * there, `1.2` for 120 %: so it follows what it is laid over, as the text
   * is made larger (`scale` and `lineScale`). The length itself is let go of.
   */
  part(share: number, of: Dial): boolean {
    const { dial, place } = this.#where(of);
    if (!place || !(share > 0) || dial.of !== 'length') return false;
    const parts = namesAt(dial, place).flatMap((name) => partOf(name) ?? []);
    if (!parts.length) return false;
    const said = Object.fromEntries(parts.map((name) => [name, rounded(share)]));
    this.#say(dial, place, { said }, null);
    return true;
  }

  /** The pin: fixes it as it is, or lets go of it where it is fixed. */
  pin(of: Dial) {
    if (this.stands(of).fixed) this.letGo(of);
    else this.fix(undefined, of);
  }

  /** Takes away what is said of it at the place shown: it is then as it would be without. */
  letGo(of: Dial) {
    if (this.#all.length) {
      const each = this.#each(of.id).map((one) => ({ ...one, now: undefined, saying: NOTHING }));
      return this.#sayOfAll(of, each, undefined);
    }
    const { dial, place, before } = this.#where(of);
    if (!place || !isSaid(before)) return;
    if ((dial.id === 'from' || dial.id === 'turn') && place.at === 'through')
      return this.#sayOfEach(dial, place, () => ({ to: undefined, saying: NOTHING }));
    const said = this.#turnedBack(dial, place, this.#now);
    if (said) return this.sayOfBox(said);
    this.#say(dial, place, NOTHING, null);
  }

  /**
   * Has it hold elsewhere. To a wider place (`isWider`) what was said since it
   * was taken goes along, and where it was said stands what stood there
   * before; to any other nothing goes, and what is said next holds there. What
   * was said earlier stays where it is.
   */
  choose(to: Place) {
    const from = this.place;
    if (!from || to.off || keyOf(from) === keyOf(to)) return;
    if (to.at === 'again') return void this.#onAllLikeIt();
    if (this.#chooseOfBox(from, to)) return this.#choose(keyOf(to));
    const isIn = (one: string, over: string) => this.#project.pathTo(one).includes(over);
    const goes = (isWider(to, from, isIn) ? this.dials : []).flatMap((dial) => {
      const since = this.#sinceNow().get(dial.id);
      if (since?.place !== keyOf(from)) return [];
      const said = since.states.get(sign(this.#saying(from, dial)));
      const before = this.#saying(to, dial);
      const next = said && this.#elsewhere(dial, to, before, said);
      return next ? [{ dial, said, before, next, back: since.before }] : [];
    });
    if (goes.length)
      this.change(() => {
        this.#write(
          from,
          goes.map(({ dial, back }) => ({ dial, saying: back })),
        );
        this.#write(
          to,
          goes.map(({ dial, next }) => ({ dial, saying: next })),
        );
      });
    this.#choose(keyOf(to));
    for (const { dial, said, before } of goes)
      this.#sinceNow().set(dial.id, {
        place: keyOf(to),
        before,
        states: new Map([[sign(this.#saying(to, dial)), said]]),
      });
  }

  /** Has pages added for the text of the box that is taken, or none (`boxes/add-pages.ts`). One step of undo. */
  async addPages(repeats: Adds) {
    const [project, at, takes] = [this.#project, this.#at, this.#taking.takes];
    const { map, there } = this.#now ?? {};
    if (!map || !there?.box) return;
    const { key, pages, sides } = this.#pages;
    const other = repeats === 'two' ? facedBy(map.number, sides, pages.length) : null;
    const faces = other ? await this.#pages.map(other) : null;
    const does = await addPages(project, at, key, pages, map, there.box, repeats, faces);
    if (does && takes === this.#taking.takes) this.change(does);
  }

  /** Has the box that its page alone has be on every page like that, which comes again from then on. */
  async #onAllLikeIt() {
    const [project, at, takes] = [this.#project, this.#at, this.#taking.takes];
    const { map, there } = this.#now ?? {};
    const carried = map && there?.box && aloneOf(project, at, map, there.box);
    const again = carried && (await comesAgain(this.#pages.key, map.number));
    if (!carried || !again || takes !== this.#taking.takes) return;
    this.change(() => holdOnAll(project, at, again, adding(carried)));
    this.#choose(again.design);
  }

  /**
   * Of a box, what comes of its holding elsewhere as a whole: one that its page alone has is a box of the
   * design from then on; from this page on another comes in the place of one of the design; and that is there
   * from the first of the pages again. Whether it was such.
   */
  #chooseOfBox(from: Place, to: Place): boolean {
    const [now, project, at] = [this.#now, this.#project, this.#at];
    const [map, box] = [now?.map, now?.there?.box];
    if (!now || !map || !box?.path || fromWay(now.way) !== 'box') return false;
    const { path } = box;
    const was = aloneOf(project, at, map, box);
    if (was && !to.alone && to.at !== 'here' && to.at !== 'through') {
      const said = (of: BoxSaid) => sameFromOne(withSame(project, of), this.canBeSame);
      const same: Carried =
        'drawn' in was
          ? { drawn: { ...was.drawn, said: { ...said(was.drawn.said) } } }
          : { ...was, said: said(was.said) };
      const there = pathFor(path, to.at === 'within' ? map.design : to.of);
      // On those that follow it is on the pages that are there. Else, where its page comes again for another already, it
      // does for this too.
      const adds = to.at !== 'on' && now.page?.laid?.repeats && hasPages(box);
      this.change(() =>
        to.at === 'on'
          ? aloneFromHereOn(project, at, map, box, same, there)
          : holdElsewhere(project, at, adds ? adding(same) : same, to.element, there),
      );
      return true;
    }
    if (to.at === 'on' && !to.begun) {
      let name = box.name;
      this.change(() => (name = fromHereOn(project, at, this.#pages.pages, map, box)));
      this.#taking.becomes(name);
      this.#since = { takes: -1, dials: new Map() };
      return true;
    }
    // On the first of its pages it is from there on as it is on all, and what was said goes along as any other.
    if (from.at !== 'on' || to.at !== 'everywhere' || !now.on?.begins) return false;
    // It stays where it begins where those chosen are of a design that is not all that it is of.
    if (to.of !== undefined && to.of !== from.of) return false;
    this.change(() => fromTheStart(project, at, box.name));
    return true;
  }

  /** What was said of a dial, as it is said at another place; nothing where it cannot be said there. */
  #elsewhere(dial: Dial, to: Place, before: Saying, { by, to: value, line }: SaidSince) {
    if (!namesAt(dial, to).length) return null;
    if (value !== undefined) return fixed(dial, to, value);
    if (!by) return null;
    // Seen as it was asked for already, and let go of in the box that had it otherwise.
    if (dial.byBox && dial.of !== 'spaces' && to.at === 'everywhere')
      return fixed(dial, to, dial.value);
    if (dial.of !== 'spaces' || to.at !== 'here') return asked(dial, to, before, by);
    // Asked of the line as it was before anything was said.
    return line
      ? { ...asked(dial, to, before, by, line), from: line.target.from, to: line.target.to }
      : null;
  }

  // ---- the colours and the fonts of the document ----

  /** How many columns there are in what is taken. */
  get columns(): number {
    return (this.dialOf('columns')?.value as number | undefined) ?? 1;
  }

  /** The files of fonts that the document carries. */
  readonly carried = $derived.by(() => carriedFonts(this.#project));
  /** What the pages have in the place of a font that is not there, by the name of that (`familyKey`). */
  readonly instead = $derived.by(() =>
    Object.fromEntries(
      this.#pages.trouble.flatMap((one) =>
        one.kind === 'font' ? [[familyKey(one.family), one.instead]] : [],
      ),
    ),
  );

  /** The scripts that a font can be had for: those that the document has letters of, and all there are. */
  scripts(): Promise<Scripts | null> {
    return this.#pages.scripts();
  }

  /** The fonts that have every letter of a script that the document has; nothing where that cannot be had. */
  fontsFor(script: string): Promise<string[] | null> {
    return this.#pages.fontsFor(script, [...new Set(this.carried.map(({ hash }) => hash))]);
  }

  /**
   * Has a font set the letters of a script wherever one is said that lacks some of them: of the fonts by their names, and
   * of the looks that have one of their own (`document/fonts-said.ts`).
   */
  sayFontFor(lacks: string, script: string, font: string) {
    const [project, at] = [this.#project, this.#at];
    const boxed = Object.keys(this.#pages.boxed);
    this.change(() => sayFontFor(project, at, boxed, { lacks, script, font }));
  }

  /** Those of the colours or the fonts of the document that the writer has put there, by their names, and those that were changed. */
  namedBy(kind: 'colours' | 'fonts'): { own: string[]; changed: string[] } {
    const typed = heldAt(this.#project, this.#at)?.design?.[kind] as object | undefined;
    const held = new Set([...ALWAYS[kind], ...Object.keys(typed ?? {})]);
    const said = Object.keys(designSaidIn(this.#project, this.#at)).flatMap((path) =>
      path.startsWith(`${kind}/`) ? [fromStep(path.slice(kind.length + 1))] : [],
    );
    return {
      own: said.filter((name) => !held.has(name)),
      changed: said.filter((name) => held.has(name)),
    };
  }

  /** Says what a colour or a font of the document is, by its name; or takes it away. */
  sayNamed(kind: 'colours' | 'fonts', name: string, value: FontSaid | null) {
    const path = `${kind}/${asStep(name)}`;
    this.change(() => sayDesignIn(this.#project, this.#at, { [path]: value ?? undefined }));
  }

  // ---- dragging ----

  /** The edges that it can be dragged by. */
  readonly edges = $derived.by((): Edge[] => (this.#now ? edgesOf(this.#now, this.dials) : []));

  /** A dial is dragged to a value, which is shown and not yet said. */
  drag(id: DialId, value: number) {
    this.#dragged = { dial: id, value };
  }

  /** Let go of: it is fixed at what it was dragged to; or as it was, where it was given up. */
  drop(given = true) {
    const dragged = this.#dragged;
    this.#dragged = null;
    const dial = dragged && this.dialOf(dragged.dial);
    if (dial && given) this.fix(dragged.value, dial);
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

  #say(dial: Dial, place: Place, next: Saying, since: SaidSince | null, value?: unknown) {
    const goes = this.#goesWith(dial, place, value);
    const [of, ofThem] = [
      this.#sinceOf(dial, place, this.#saying(place, dial)),
      goes.map((one) => this.#sinceOf(one.dial, place, this.#saying(place, one.dial))),
    ];
    const shown = this.place;
    const back = dial.id === 'setTogether' ? this.#apartAt(dial, place, next) : null;
    this.change(() => {
      this.#write(place, [{ dial, saying: next }, ...goes]);
      if (back) backFrom(this.#project, this.#at, back.design, back.element);
    });
    // The place stays, also where what is said makes another the nearest with something in it.
    this.#choose(keyOf(shown ?? place));
    if (since) of.states.set(sign(this.#saying(place, dial)), since);
    else this.#sinceNow().delete(dial.id);
    goes.forEach((one, i) =>
      ofThem[i].states.set(sign(this.#saying(place, one.dial)), { to: one.to }),
    );
    const said = this.#project.pagesChanged;
    this.#ahead = value === undefined ? null : { dial: dial.id, value, said };
  }

  /** What goes along with what is said of a dial of a box: where it stands as it is placed from other edges, and what is let go of as a number is written that would else say nothing (`GIVES_WAY`). */
  #goesWith(dial: Dial, place: Place, to: unknown, one?: OneOfAll): Goes[] {
    const now = one?.now ?? this.#now;
    const dials = one?.dials ?? this.dials;
    return dial.id === 'from'
      ? this.#staysAt(place, to === undefined ? this.#under(dial, place, now).from : to, now, dials)
      : this.#givesWay(dial, place, to, now, dials);
  }

  /**
   * What a box is said to be once a dial of it is let go of at a place: as all that this is laid over has it, the document
   * type, the document and what is said within the elements further out. Nothing lies under one that was drawn.
   */
  #under(dial: Dial, place: Place, now: Taken | null): Readonly<Record<string, unknown>> {
    const [project, at, map, box] = [this.#project, this.#at, now?.map, now?.there?.box];
    if (!map || !box || now?.drawn) return {};
    const names = Object.fromEntries(namesAt(dial, place).map((name) => [name, undefined]));
    const goes =
      place.at === 'here'
        ? {}
        : place.at === 'through'
          ? saidForAll(project, at, keptOf(map, box), names)
          : this.#fromHere(place, names);
    const design = designOfPath(Object.keys(goes)[0] ?? '') ?? map.design ?? 'text';
    const all = (map.within ?? []).filter((id) => id !== at).reverse();
    const last = place.at === 'within' ? all.indexOf(place.element) + 1 : 0;
    const within = place.at === 'here' ? all : all.slice(0, last);
    return boxSaidBy(project, at, design, box.name, map.left, [at, ...within], goes);
  }

  /** Placed from other edges a box stays where it is, and how far it is from each side is another number. */
  #staysAt(place: Place, to: unknown, now: Taken | null, dials: readonly Dial[]): Goes[] {
    const box = now?.there?.box;
    if (!now?.map || !now.page || !box) return [];
    const look = now.drawn?.said ?? (now.told?.look as Record<string, unknown> | undefined) ?? {};
    const on = { ...now.map, panel: box.panel };
    const rect = roomOf(box, look.turn, isHigh(look));
    const sides = placedFrom(on, now.page, rect, look, to, box.carries === 'text');
    return Object.entries(FROM_SIDES).flatMap(([side, id]) => {
      const [dial, so] = [dials.find((one) => one.id === id), sides[side as Margin]];
      return dial && so !== undefined ? [{ dial, saying: fixed(dial, place, so), to: so }] : [];
    });
  }

  #givesWay(
    { id }: Dial,
    place: Place,
    to: unknown,
    now: Taken | null,
    dials: readonly Dial[],
  ): Goes[] {
    const [near, size, other] = GIVES_WAY[id] ?? [];
    if (!near || !size || typeof to !== 'number') return [];
    const look = (now?.told?.look ?? {}) as Record<string, unknown>;
    if (typeof look[near] !== 'number' || typeof look[size] !== 'number') return [];
    const dial = dials.find((dial) => dial.id === other);
    if (!dial) return [];
    // One that was drawn says all of it itself; of any other it may be said further out too.
    return [{ dial, saying: now?.drawn ? NOTHING : fixed(dial, place, null), to: null }];
  }

  /** Every place where something is said of the numbers of pages (`numbers/`). */
  get numbering() {
    return this.#pages.numbering;
  }

  /** What each way of keeping two elements in step all through finds in them (`in-step/`). */
  inStepFound(a: string, b: string) {
    return this.#pages.inStep(a, b);
  }

  /** A change that is one step of undo, whatever was done just before it. */
  change(change: () => void) {
    const project = this.#project;
    const joins = this.#joins;
    const goesOn =
      joins && this.#joined?.by === joins && this.#joined.said === project.pagesChanged;
    if (!goesOn) project.checkpoint();
    project.transact(change);
    if (joins) this.#joined = { by: joins, said: project.pagesChanged };
    else project.checkpoint();
  }
  #joins: string | null = null;
  #joined: { by: string; said: number } | null = null;

  /** Something done again and again, as by a key that is held: what is changed by it, by its name, is one step of undo with what it changed right before. */
  joining(by: string, does: () => void) {
    this.#joins = by;
    try {
      does();
    } finally {
      this.#joins = null;
    }
  }

  // ---- a box as a whole ----

  /**
   * Says something of the box that is taken, whatever it is, at the place
   * that is shown: what it carries, where it comes among the boxes of its
   * text, anything that a box can say (`BoxSaid`). What is given as undefined
   * is said no more. One step of undo.
   */
  sayOfBox(more: BoxSaid) {
    const now = this.#now;
    if (now?.there?.box && fromWay(now.way) === 'box') this.change(() => this.isSaidOfBox(more));
  }
  /** The same as part of a change that is made for it. */
  isSaidOfBox(more: BoxSaid) {
    const one = this.#one;
    if (one && fromWay(one.now.way) === 'box') this.#sayOfBox(more, one, this.place);
  }

  /** The same of a box at a place, as part of a change. */
  #sayOfBox(more: BoxSaid, { now, target, made }: One, place: Place | undefined) {
    const box = now.there?.box;
    if (!box) return;
    if (place?.at === 'through') return sayOfAll(this.#project, this.#at, this.#allThrough(), more);
    if (now.drawn) return sayOfDrawn(this.#project, this.#at, now.drawn, more, now.map);
    if (!place || !box.path) return;
    if (place.at === 'here') {
      if (!target) return;
      const said = Object.fromEntries(
        Object.entries(more).filter(([, value]) => value !== undefined),
      );
      return this.#writeAt(target, made, [{ saying: { said } }], Object.keys(more));
    }
    const path = pathFor(box.path, place.at === 'within' ? now.map?.design : place.of);
    const said = withSame(this.#project, more, box) as Record<string, unknown>;
    const changes = this.#fromHere(
      place,
      settingsSaid(this.#project, this.#at, path, said, place.alone),
    );
    sayDesignIn(this.#project, this.#at, changes, place.element);
  }

  /** What is said of a box from its page on, so that it holds on all that follow and have it. */
  #fromHere(place: Place, changes: Record<string, unknown>) {
    return place.at === 'on' ? inEveryDesign(this.#project, this.#at, changes) : changes;
  }

  /**
   * Has the box that is taken contain an element of the document, which that takes out of the text it stood in. What was
   * drawn beside it there stays on its page (`boxes/staying.ts`). One step of undo.
   */
  async contain(element: string): Promise<void> {
    const now = this.#now;
    const name = now?.there?.box?.name;
    const others = await takenOut(this.#project, this.#at, this.#pages, element, name);
    // Another thing may be taken since it was asked for.
    if (!now || !name || !this.#now || !same(this.#now.way, now.way)) return;
    // The second time too it is given to this box, whatever is taken while the pages are made.
    const [one, place] = [this.#one, this.place];
    const give = (more: BoxSaid) =>
      this.change(() => {
        others();
        if (one && fromWay(one.now.way) === 'box')
          this.#sayOfBox({ carries: { element }, ...more }, one, place);
      });
    const begins = this.#sameOnMany();
    give(begins);
    if (begins.same) await goesOnWhereFull(this.#project, this.#pages, name, () => give({}));
  }

  /** What the box that is taken says with a text that it is given, at the place that is shown (`boxes/same.ts`). */
  #sameOnMany(): BoxSaid {
    const [now, place] = [this.#now, this.place];
    const box = now?.there?.box;
    if (!box || !place || place.alone || place.at === 'here' || place.at === 'through') return {};
    return sameOnMany(this.#project, this.#at, box, place.of ?? now?.map?.design);
  }

  /**
   * Has the box that is taken contain a new element, which goes where new texts
   * of the document do (`document/boxes.ts`), at the place that is shown. One
   * step of undo. Gives its id; nothing where no box is taken, or where it is asked first where new texts go: `then` is
   * called with it in any case, once it is made.
   */
  containNew(
    of: { name?: string; blocks?: readonly Block[] } = {},
    more: BoxSaid = {},
    then: (made: string) => void = () => {},
  ): string | null {
    const box = this.#now?.there?.box;
    if (!box || fromWay(this.#now!.way) !== 'box') return null;
    if (this.newTexts.asksFirst(() => void this.containNew(of, more, then))) return null;
    // What is new has room in any box, as far as it has come.
    const same = this.#sameOnMany();
    let made = '';
    this.change(() => {
      made = newForBox(this.#project, this.#at, of, this.newTexts.under());
      this.sayOfBox({ ...same, ...more, carries: { element: made } });
    });
    then(made);
    return made;
  }

  /**
   * What of the box that is taken can be carried to another page: one that
   * was drawn on its page, or that a page laid by hand says whole; nothing
   * of a box of a design that holds for more pages (`carriedOf`).
   */
  get boxCarried(): Carried | null {
    const now = this.#now;
    const box = now?.there?.box;
    if (!now?.map || !box || fromWay(now.way) !== 'box') return null;
    return carriedOf(this.#project, this.#at, now.map, box);
  }

  /**
   * Carries the box that is taken to another page, counted from 1, to stand
   * there at `rect`, in points of that page (`carryBox`). One step of undo.
   * Gives its name there; nothing where it could not be carried.
   */
  async carryBox(n: number, rect: Rect): Promise<string | null> {
    const carried = this.boxCarried;
    if (!carried) return null;
    const map = await this.#pages.map(n);
    const page = this.#pages.pages[n - 1];
    if (!map || !page) return null;
    const [project, at] = [this.#project, this.#at];
    const { carries } = 'drawn' in carried ? (carried.drawn.said as BoxSaid) : carried.said;
    const on = await pageToDrawOn(project, at, this.#pages.key, map, carries);
    let name: string | null = null;
    this.change(() => {
      on.lay();
      name = carryBox(project, at, carried, { map: on.map, page }, rect);
    });
    return name;
  }

  /**
   * Takes the box that is taken away (*Delete the box*): one that was drawn on
   * this page, from it; one of the design, from all pages that have it by what
   * is said at the place that is shown, or from this page alone (`goingHere` in
   * `boxes/going.ts`), where *Layers* has it to be put back. That of the running text
   * makes of this page one that is laid by hand. What it named stands in the text again,
   * where no other box names it; the running text goes on where a page has a box for it.
   * One step of undo, with what is done `besides` as part of it.
   */
  async letBoxGo(besides: () => void = () => {}) {
    const [now, place] = [this.#now, this.place];
    const box = now?.there?.box;
    if (!now || !box || fromWay(now.way) !== 'box') return;
    if (now.drawn) {
      const drawn = now.drawn;
      this.change(() => {
        letDrawnGo(this.#project, drawn);
        besides();
      });
    } else if (place?.at === 'here' && now.map) {
      const [project, at, { key }] = [this.#project, this.#at, this.#pages];
      const goes = await goingHere(project, at, key, now.page, now.map, [box], {
        lays: !!now.page?.laid,
        only: false,
      });
      this.change(() => {
        goes();
        besides();
      });
    } else if (place?.at === 'on') {
      this.change(() => {
        letCopyGo(this.#project, this.#at, box.name);
        besides();
      });
    } else if (box.path && place) {
      // Of all boxes of a text, this one, as the document says it.
      const [design, element] =
        place.at === 'through' ? [now.map?.design, this.#at] : [place.of, place.element];
      const path = pathFor(box.path, place.at === 'within' ? now.map?.design : design);
      // Of a page that has a design of its own, or within one element, the others have it still.
      const isOfAll = place.at !== 'within' && element === this.#at && !!now.map && !now.map.own;
      const left = isOfAll ? await comesNoMore(this.#pages.key, now.page, now.map!, [box]) : null;
      const isOfText = isOfAll && box.carries === 'text';
      const stay = isOfText
        ? await stayingOnFirst(this.#project, this.#at, this.#pages, box.name)
        : null;
      this.change(() => {
        stay?.();
        if (left) writeLaid(this.#project, this.#at, left);
        letBoxGo(this.#project, this.#at, path, element);
        besides();
      });
    }
  }

  /**
   * Of a box that its page alone has, whether it follows the text there, and whether it can; or is always on that page,
   * and whether it can be. The same of what is said of one that comes on many pages, on this one alone; nothing where
   * nothing is.
   */
  get follows(): { is: boolean; can: boolean } | null {
    const [now, box] = [this.#now, this.#now?.there?.box];
    // Where an image of a text stands is said by its Position (`moving/PlacedRows.svelte`).
    if (!now?.map || !box || box.carries === 'figure') return null;
    const { map, page, drawn } = now;
    if (!now.alone) {
      const said = now.on ? saidHere(this.#project, page, box.name) : [];
      if (!said.length) return null;
      const is = said.some(({ from }) => !!from);
      return { is, can: is || canGoWithText(this.#project, this.#at, map, box) };
    }
    const carried = aloneOf(this.#project, this.#at, map, box);
    if (!carried) return null;
    // One that was drawn where there is no text to follow is on the page that has no other.
    if (drawn && !drawn.from && drawn.element === this.#at) return { is: false, can: false };
    return drawn
      ? { is: true, can: !!page?.laid }
      : { is: false, can: canFollow(this.#project, this.#at, map, carried) };
  }

  /** Has the box that is taken, which its page alone has, or what is said of it on this page alone, follow the text there, or always be on that page. One step of undo. */
  async follow(text: boolean) {
    const [map, box] = [this.#now?.map, this.#now?.there?.box];
    const [project, at] = [this.#project, this.#at];
    if (map && box && !this.#now?.alone) {
      const { page } = this.#now!;
      return this.change(() => goWithText(project, at, page, map, box, text));
    }
    const carried = map && box && aloneOf(project, at, map, box);
    if (!map || !carried || 'drawn' in carried === text) return;
    if (!('drawn' in carried)) return this.change(() => followText(project, at, map, carried));
    const page = await laidByHand(this.#pages.key, map);
    if (page) this.change(() => stayOnPage(project, at, carried, page));
  }

  /** Whether the text of the box that is taken can be the same on each of its pages: where it is whole in the first of its boxes. */
  get canBeSame(): boolean {
    const [way, box] = [this.#now?.way, this.#now?.there?.box];
    if (!way || !box || box.same) return true;
    const boxes = this.through?.boxes ?? [];
    const full = this.#pages.trouble.some(
      (one) => one.kind === 'over' && one.page === way.page && one.box === box.name,
    );
    return !full && boxes.filter((one) => !one.empty).length < 2;
  }

  // ---- the number and the name each by itself ----

  /** Of the name that is taken, where its number stands on the page: it can be dragged off the name from there. */
  get numberOfName(): Rect | null {
    const now = this.#now;
    const thing = now?.there?.thing;
    if (!now || fromWay(now.way) !== 'thing' || !thing?.place.element) return null;
    const { steps } = thing.place;
    if (steps.length !== 1 || steps[0] !== 'name' || now.there?.area.turns?.length) return null;
    return numberOf(thing);
  }

  /**
   * The number of the name that is taken stands by itself from now on, in a box
   * of its own where it was let go of, and the name in one where it stood: of
   * every element like it, or of it alone where the writer chose that what is
   * said of the name holds there. One step of undo. Gives what the box of the
   * number is called; nothing where it was not done.
   */
  async apart(
    number: Rect,
    // Of every element like it, unless what is said of the name was chosen to hold here alone.
    every = !(this.#mine?.place && this.place?.at === 'here'),
  ): Promise<string | null> {
    const now = this.#now;
    const thing = now?.there?.thing;
    const element = thing?.place.element;
    if (!now?.map || !now.page || !thing || !element || !this.numberOfName) return null;
    const { map, page: size } = now;
    return this.#setByItself({ element, page: now.way.page, map, size, thing }, number, every);
  }
  /** The same of a name that is on the pages, whatever is taken. */
  async #setByItself(
    { element, page, map, size, thing }: NameOnPage,
    number: Rect,
    every: boolean,
  ): Promise<string | null> {
    const id = newId().replace(/[^A-Za-z0-9_-]/g, '');
    const laid = await pagesLay(this.#pages.key, page, { do: 'apart', element, every, id });
    if (!laid) return null;
    // The name where its own words stood, under its number where that stood over it.
    const placed = placedApart(laid, id, map, size, { number, name: nameOf(thing) });
    this.change(() => {
      writeLaid(this.#project, this.#at, placed);
      if (!every) sayTogether(this.#project, element, 'apart');
    });
    const had = () => map.boxes.find((box) => box.carries === 'number')?.name;
    return madeNumber(laid, id) ?? had() ?? 'number';
  }

  /** The element whose number stands by itself in what is taken: its box, or the number in that. */
  get numberApart(): string | null {
    const now = this.#now;
    const there = now?.there;
    if (!now || !there?.box) return null;
    const step = fromWay(now.way);
    const ofNumber = (place: { element: string | null; steps: unknown[] } | undefined) =>
      place?.steps.length === 1 && place.steps[0] === 'number' ? place.element : null;
    if (step === 'thing') return ofNumber(there.thing?.place);
    if (step !== 'box' || there.box.carries !== 'number') return null;
    return ofNumber(there.box.things[0]?.place);
  }

  /**
   * *Back to the name*: the number of the element whose number is taken
   * stands with its name again, as it did before it was dragged off it. Where
   * that was said of it alone, it is said no more; where of its level, the
   * document says nothing more of it, or, where the type itself has them each
   * by itself, that the number stands over the name. The box of the number
   * goes. One step of undo.
   */
  backToTheName() {
    const element = this.numberApart;
    const now = this.#now;
    if (!element || !now) return;
    const [project, at] = [this.#project, this.#at];
    const box = now.there?.box;
    this.change(() => {
      if (togetherSaid(project, element) === 'apart') sayTogether(project, element, null);
      else {
        const id = numbering.of(project, at).is[element];
        if (id) {
          const path = `parts/${asStep(id)}/together`;
          const said = designSaidIn(project, at)[path] !== undefined;
          const parts = heldAt(project, at)?.design?.parts as Record<string, unknown> | undefined;
          const typed = (parts?.[id] as { together?: unknown } | undefined)?.together;
          sayDesignIn(project, at, { [path]: said && typed !== 'apart' ? undefined : 'over' });
        }
      }
      // The design that was made for the number to stand by itself goes, and the pages are as they were before it.
      const design = box?.path && !box.drawn ? designOfPath(box.path) : null;
      if (design) backFrom(project, at, design);
    });
  }

  /**
   * *Set together* of a level or an other part, by its id, in the panel of
   * levels: *No, each by itself* gives it the box of the number as dragging
   * the number off a name does, made on the first page of the first element
   * of it on the pages, with the number and the name where they stand now;
   * another choice takes that box away again, as *Back to the name* does.
   * One step of undo with the line. Gives false where no element of it is on
   * the pages, and the box was put where such a one is to begin. Said of those
   * in one element alone, where that is given.
   */
  async sayTogetherOf(id: string, value: string, element = this.#at): Promise<boolean> {
    const project = this.#project;
    const made = newId().replace(/[^A-Za-z0-9_-]/g, '');
    const first = value === 'apart' ? await this.#firstOf(id) : null;
    let laid: Laid | null = null;
    if (value === 'apart') {
      const laying = first
        ? { do: 'apart' as const, element: first.element, every: true, id: made }
        : { do: 'apart' as const, element: '', every: true, id: made, level: id };
      laid = await pagesLay(this.#pages.key, first?.page ?? 1, laying);
      if (laid && first) {
        const { map, size, thing } = first;
        laid = placedApart(laid, made, map, size, { number: numberOf(thing), name: nameOf(thing) });
      }
    }
    this.change(() => writeTogether(project, this.#at, id, value, laid, element));
    return value !== 'apart' || !!first;
  }

  /**
   * *No, each by itself* chosen at the name, or at the look of a level: of
   * every one, as the panel of levels says it; of this one alone, as dragging
   * its number off it does. Not where it has no number on the page to have a
   * box: then the choice is said as any.
   */
  #setApart(dial: Dial, place: Place): boolean {
    if (place.at !== 'here') {
      const id = fromStep(namesAt(dial, place)[0].split('/')[1]);
      void this.sayTogetherOf(id, 'apart', place.element);
      return true;
    }
    const { over, element } = this.#now?.way ?? {};
    if (over === 'element' && element) {
      void this.#setElementApart(element);
      return true;
    }
    const number = this.numberOfName;
    if (number) void this.apart(number, false);
    return !!number;
  }
  /** The same of an element that is taken itself, and not by its name. */
  async #setElementApart(element: string) {
    const on = await this.#nameOnPages(element);
    const number = on && numberOf(on.thing);
    if (number) await this.#setByItself(on, number, false);
    else this.change(() => sayTogether(this.#project, element, 'apart'));
  }

  /**
   * The design of pages that was made for the number to stand by itself at a
   * place, where it is to do so no more: it goes as another way for the two to
   * stand is said there, or nothing is.
   */
  #apartAt(dial: Dial, place: Place, next: Saying): { element: string; design: string } | null {
    const [name] = namesAt(dial, place);
    const here = place.at === 'here' ? this.#target?.element : undefined;
    const element = here ? this.#at : place.element;
    const read = designReader(this.#project, this.#at, element);
    const was = here ? togetherSaid(this.#project, here) : read(name);
    const key = here ? asStep(`#${here}`) : name.split('/')[1];
    const design = read(`uses/${key}/page`);
    if (was !== 'apart' || next.said[name] === 'apart' || typeof design !== 'string') return null;
    return { element, design };
  }

  /** The first element of a level or an other part that is on the pages, with the page its name is on and that name. */
  async #firstOf(id: string) {
    const [project, at] = [this.#project, this.#at];
    const is = numbering.of(project, at).is;
    const tree = project.tree(at);
    const order: string[] = [];
    const walk = (of: string) => {
      for (const child of tree.children.get(of) ?? []) {
        if (is[child] === id) order.push(child);
        walk(child);
      }
    };
    walk(at);
    for (const element of order) {
      const on = await this.#nameOnPages(element);
      if (on) return on;
    }
    return null;
  }
  /** Where the name of an element is on the pages; nothing where it is on none. */
  async #nameOnPages(element: string): Promise<NameOnPage | null> {
    const found = await pagesFind(this.#pages.key, { element, steps: ['name'], at: 0 });
    const map = found && (await this.#pages.map(found.page));
    const size = found && this.#pages.pages[found.page - 1];
    const ofName = (thing: MapThing) =>
      thing.place.element === element &&
      thing.place.steps.length === 1 &&
      thing.place.steps[0] === 'name';
    const thing = map?.boxes.flatMap((box) => box.things).find(ofName);
    return found && map && size && thing ? { element, page: found.page, map, size, thing } : null;
  }

  /** Says of some dials at a place what is given, and nothing else of them. */
  #write(place: Place, says: readonly Say[], of: One | null = this.#one) {
    const project = this.#project;
    if (place.at === 'through') return this.#writeThrough(this.#allThrough(), place, says);
    const namesOf = (say: Say) => this.#namesOf(place, say);
    const [ofDesign, all] = [true, false].map((of) =>
      says.filter(({ dial }) => isOfDesign(dial, place) === of),
    );
    if (ofDesign.length) {
      const changes: Record<string, unknown> = {};
      for (const say of ofDesign) {
        const { said } = say.saying;
        for (const name of namesOf(say)) changes[name] = said[name];
        Object.assign(changes, this.#letGoInBoxes(place, say));
      }
      const kept = this.#keeps(place);
      this.#bringKinds(changes, kept ?? this.#at);
      sayDesignIn(project, this.#at, this.#fromHere(place, changes), kept);
    }
    for (const { dial, saying } of all)
      if (dial.printed)
        project.setPrinted([dial.printed], (saying.said[dial.here[0]] as boolean) ?? null);
    const target = of?.target;
    if (!target) return;
    // How the lines of a paragraph fall is asked in its surroundings, and is kept apart from what else is said of it.
    for (const ofLines of [true, false]) {
      const says = all.filter(({ dial }) => !dial.printed && this.#isOfLines(dial) === ofLines);
      if (!says.length) continue;
      const names = says.flatMap(namesOf);
      const around = ofLines ? this.#askedIn(says[0].dial) : undefined;
      this.#writeAt(target, of.made, says, names, around);
      // Where what is marked goes over more paragraphs than the one that the cursor is in, it is said of each of them.
      for (const other of this.#others(target)) {
        const around = this.#around?.get(placeKey(other));
        // Of one whose words are not known nothing is asked, and what was is let go of all the same.
        if (ofLines && !around && says.some(({ saying }) => isSaid(saying))) continue;
        this.#writeAt(other, this.#madeAt(other, this.#now?.map), says, names, around);
      }
    }
  }

  /**
   * A kind that only the chapter on the page has, which is typeset by itself, comes into the whole with all that it is there
   * as something is said of how it looks for more than that chapter, in an element (`kept`): what the whole says of a kind
   * that it lacks holds nowhere.
   */
  #bringKinds(changes: Readonly<Record<string, unknown>>, kept: string) {
    const [project, at] = [this.#project, this.#at];
    const element = this.#now?.way.thing?.place.element;
    const lacked = element ? kindsLacked(project, at, element) : [];
    if (!lacked.length || project.pathTo(kept).includes(project.pagesOf(element!))) return;
    const kinds = Object.entries(changes).flatMap(([path, value]) => {
      const [part, style] = path.split('/').map(fromStep);
      const kind =
        part === 'styles' && value !== undefined && kindTaken(this.about, style, element);
      return kind && lacked.some(({ id }) => id === kind) ? [kind] : [];
    });
    if (kinds.length)
      bringAlong(project, at, new Map([[project.pagesOf(element!), new Set(kinds)]]));
  }

  /** The other paragraphs that what is marked goes over, than the one that the cursor is in. */
  #others({ on, element: own, from }: Target): Target[] {
    if (on !== 'paragraph') return [];
    return (this.#taking.follows?.over() ?? []).flatMap(({ element, steps }) =>
      !element || (element === own && sameWay(steps, from!.steps))
        ? []
        : [{ on, element, from: { steps, at: 0 } }],
    );
  }

  /**
   * What the boxes say of all texts of a style is let go of where it is said of that, so that it holds in them all; and
   * where it is said no more they say it again, as the document type has it.
   */
  #letGoInBoxes(place: Place, { dial, saying }: Say): Record<string, unknown> {
    const names = withParts(namesAt(dial, place));
    const boxes = inBoxes(dial, place, names);
    if (!boxes.length) return {};
    const was = designSaidIn(this.#project, this.#at);
    const isSaidOfAll = names.some((name) => saying.said[name] !== undefined);
    return Object.fromEntries(
      boxes.flatMap(({ path, says }) => {
        const goes = isSaidOfAll && (says || was[path] === null);
        return goes || path in was ? [[path, goes ? null : undefined]] : [];
      }),
    );
  }

  /** The names that a dial is written by at a place: what says a length as a part of what it would be goes with it where it is fixed or let go of. */
  readonly #namesOf = (place: Place, { dial, saying }: Say) =>
    writtenNames(namesAt(dial, place), saying.said);

  /** The same of some of the boxes that a text runs through. */
  #writeThrough(boxes: readonly Kept[], place: Place, says: readonly Say[]) {
    const said = says.flatMap((say) =>
      this.#namesOf(place, say).map((name) => [name, say.saying.said[name]] as const),
    );
    sayOfAll(this.#project, this.#at, boxes, Object.fromEntries(said));
  }

  /** The same of one thing, by the names it is said by there, over what was adjusted of that. */
  #writeAt(
    target: Target,
    made: readonly Adjusted[],
    all: readonly Pick<Say, 'saying'>[],
    names: readonly string[],
    around?: AskedIn,
  ) {
    const has = (one: Adjusted) => names.some((name) => name in one.said);
    const alike =
      target.on === 'paragraph'
        ? made.filter(({ said }) => isOfLines(Object.keys(said)) === isOfLines(names))
        : made;
    const last = alike.findLast(has) ?? alike.at(-1);
    // Of several made of the same, as where two paragraphs became one, one is left that says it.
    for (const one of made.filter((one) => one !== last && has(one)))
      this.#keep(one, without(one.said, names), one);
    const said = Object.assign(
      last ? without(last.said, names) : {},
      ...all.map((a) => a.saying.said),
    );
    const [{ saying }] = all;
    const asked = around ?? saying.asked;
    const at = saying.from
      ? { ...target, from: saying.from, to: saying.to }
      : this.#stretch(target, last);
    this.#keep(at, said, last, asked);
  }

  /** Where it is kept: at what is taken, and at all that was adjusted with it before, as both halves of a word or of a paragraph that was divided since. */
  #stretch(target: Target, before: Adjusted | undefined): Target {
    const [from, to] = [before?.from, before?.to];
    // What is always of this page stays so.
    if (before?.on === 'box' && !from) return before;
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
    const { on, element, from, to, box, drawn } = at;
    if (!Object.keys(said).some((name) => name !== 'onPage')) {
      if (before) this.#project.letAdjustmentGo(before.element, before.id);
      return;
    }
    const adjustment: Adjustment = {
      on,
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      ...(box === undefined ? {} : { box }),
      ...(drawn ? { drawn } : {}),
      said,
      ...(asked ? { asked } : {}),
    };
    this.#project.adjust(element, adjustment, before?.id);
  }

  /** The box that is taken, as it is kept. */
  #takenBox(): Kept | null {
    const [map, box] = [this.#now?.map, this.#now?.there?.box];
    return map && box && fromWay(this.#now!.way) === 'box' ? keptOf(map, box) : null;
  }

  /** All boxes that the text of the box that is taken runs through, that box among them. */
  #allThrough(): Kept[] {
    const taken = this.#takenBox();
    const all = [...(this.through?.boxes ?? [])];
    const same = (one: Kept) => one.page === taken?.page && one.name === taken.name;
    return taken && !all.some(same) ? [taken, ...all] : all;
  }

  /** The place after the last letter of a paragraph. */
  #wholeOf({ element, from }: Target): Pick<Adjustment, 'to'> {
    const at = this.#project.lengthOfText(element, from!.steps);
    return at === null ? {} : { to: { steps: from!.steps, at } };
  }

  /** Whether a dial is of how the lines of the paragraph that is taken fall. */
  #isOfLines(dial: Dial): boolean {
    return this.#target?.on === 'paragraph' && isOfLines(dial.here);
  }
  /** Whether what is asked of it alone by a dial holds in its surroundings, and in no others. */
  #hasSurroundings(dial: Dial): boolean {
    const on = this.#target?.on;
    return on === 'line' || on === 'space' || this.#isOfLines(dial);
  }
  /** What such a wish is asked in: the words, as they are printed, how wide the room of their line is, and their font and size. */
  #askedIn(dial: Dial): AskedIn | undefined {
    const now = this.#now;
    const [line, look] = [now?.there?.line, now && lookOf(now)];
    const words = now?.told && 'words' in now.told ? now.told.words : undefined;
    if (words === undefined || !look || !this.#hasSurroundings(dial)) return;
    const [font, size] = [familyOf(look.font), look.size];
    if (this.#isOfLines(dial)) return { words, width: 0, font, size };
    return line && { words, width: line.room ?? line.width, font, size };
  }

  /** In which surroundings something is asked of the other paragraphs that what is marked goes over (`placeKey`), while it is said of them. */
  #around: ReadonlyMap<string, AskedIn> | null = null;
  /**
   * Of the other paragraphs that what is marked goes over it is not told how they are: before something is asked of how
   * the lines of all of them fall, their surroundings are asked for. Whether it waits for that; `then` is it once more.
   */
  #asksFirst(dial: Dial, place: Place, then: () => void): boolean {
    if (this.#around || place.at !== 'here' || !this.#isOfLines(dial)) return false;
    const others = this.#others(this.#target!);
    const { kind, style } = this.#now?.way.thing ?? {};
    if (!others.length || !kind || style === undefined) return false;
    const { takes } = this.#taking;
    this.#line = this.#line
      .then(async () => {
        const all = await Promise.all(
          others.map(async (one) => {
            const { element, from } = one;
            const of = { element, steps: from!.steps, at: 0, to: LAST, kind, style };
            const told = await this.#pages.setting(of);
            if (told?.words === undefined) return [];
            const [font, size] = [familyOf(told.look.font), told.look.size];
            return [[placeKey(one), { words: told.words, width: 0, font, size }] as const];
          }),
        );
        if (takes !== this.#taking.takes) return;
        this.#around = new Map(all.flat());
        try {
          then();
        } finally {
          this.#around = null;
        }
      })
      .catch((error) => console.warn('nothing was asked of the lines of the paragraphs', error));
    return true;
  }

  /** The line that is taken, as it is now. */
  #lineNow(asked: AskedIn | undefined): LineWas | undefined {
    const [target, line] = [this.#target, this.there?.line];
    if (target?.on !== 'line' || !line || !asked) return undefined;
    return { spaces: line.spaces ?? 0, asked, target };
  }
}
