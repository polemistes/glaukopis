/**
 * The numbers that the numberings of a document give its texts, as far as they are known without its pages: counted here,
 * at once, by the same rule as the pages count them (`project/model/numberings.ts`), and never asked for.
 *
 * A number belongs to a document, as that of an image does (`figures/numbering.svelte.ts`): a chapter that is seen by
 * itself is counted from its own beginning. The texts are counted in the order of the document and by its kinds
 * (`kindsAt`), as its pages count them: also those of an element within it that is typeset by itself, which has kinds of
 * its own where it is seen alone. But where a box shows such an element it is a text of its own on the pages, set by its own
 * design, and it is counted there by its own kinds, with all that is under it.
 *
 * Of each text is kept what in it may have a number, for as long as it is as it was, and how far the count had come before
 * it: so a text that was written in is gone through again, and those after it only where the count comes out as another.
 * Which texts the document has, which numberings hold in each and by which kinds each is counted is found again only where
 * something is said that may change it, and not as one writes.
 */

import type { OwnKind } from '$lib/api/documents';
import type { Numbering } from '$lib/api/numberings';
import { documents, isTypeset } from '$lib/document/documents.svelte';
import { walkPrinted } from '$lib/project/model/document';
import { kindsAt } from '$lib/project/model/document-kinds';
import {
  compareSpots,
  countText,
  NOTHING_COUNTED,
  onBefore,
  refersAt,
  sameCounted,
  sameStanding,
  unitsOf,
  type CountedTo,
  type Found,
  type NumberAt,
  type Reaching,
  type Unit,
} from '$lib/project/model/numberings';
import {
  holding,
  keyOf,
  numberingsReaching,
  type Reached,
} from '$lib/project/model/numberings-reach';
import type { Project } from '$lib/project/model/project.svelte';
import type { NodeRecord } from '$lib/project/model/types';
import type { Block } from '$lib/api/text';
import { partOf } from '$lib/project/model/parts';
import type { SpotAt } from '$lib/project/model/changing/numberings';
import { sameWay } from '$lib/project/model/spots';
import { untrack } from 'svelte';
import { unprintedAt } from './unprinted.svelte';
import { createSubscriber } from 'svelte/reactivity';

/** The numbers in the text of one element. */
export interface NumberedText {
  /** The numberings that reach it, the outermost first, also those that are turned off. */
  reached: readonly Reached[];
  /** Those of them that hold, each with its number among all of the document: `n` of a number names it. */
  reaching: readonly Reaching[];
  /** What has a number, or is counted by none, in the order of the text. */
  numbers: readonly NumberAt[];
  /** How far the count has come after it. */
  after: CountedTo;
}

export interface NumberedTexts {
  /** The numberings that hold somewhere in it, by their numbers. */
  numberings: readonly Reached[];
  /** By the ids of the elements. One in which no numbering holds is there with no numbers. */
  texts: ReadonlyMap<string, NumberedText>;
}

const NONE: NumberedTexts = { numberings: [], texts: new Map() };

/** What is kept of a text from one count to the next. */
interface Kept {
  blocks: readonly Block[];
  /** What its units were found by, besides the text: whether its name is printed, the numberings, what is said of the kinds. */
  by: string;
  /** What in it may have a number, and how far the count had come before it: how the numberings stood there is a part of what that was found by. */
  found: Found;
  before: CountedTo;
  numbered: NumberedText;
}

/** A text of the document, with the numberings that hold in it. */
interface Counts {
  id: string;
  heading: boolean;
  by: string;
  /** The kinds that it is counted by. */
  own: readonly OwnKind[];
  reached: Reached[];
  reaching: Reaching[];
  /** It is the top of a text that only a box shows, which is counted by itself. */
  isBoxed: boolean;
}

/** The texts of a document in their order, and what they were found by. */
interface Walked {
  by: string;
  /** The kinds of the document: another list wherever something is said of one. */
  kinds: readonly OwnKind[];
  nodes: Map<string, NodeRecord>;
  texts: Counts[];
  numberings: Reached[];
}

/**
 * What is said of the kinds in a list that a count goes by: what each is based on, and whether it is printed. Whether one is
 * kept as written, and how its paragraphs are grouped, changes no number, and is not in it (`countsKind`). It is made once
 * for each list.
 */
const saidOfKinds = new WeakMap<readonly OwnKind[], string>();
function kindsBy(own: readonly OwnKind[]): string {
  let by = saidOfKinds.get(own);
  if (by === undefined) {
    by = JSON.stringify(own.map(({ id, basedOn, printed }) => [id, basedOn, printed]));
    saidOfKinds.set(own, by);
  }
  return by;
}

/** Whether an element is the same in all that says where its text stands and which numberings hold in it, whatever is written in it. */
const standsSame = (a: NodeRecord, b: NodeRecord | undefined): boolean =>
  a === b ||
  (!!b &&
    a.kind === b.kind &&
    a.as === b.as &&
    a.printed === b.printed &&
    a.excluded === b.excluded &&
    a.boxes === b.boxes &&
    !a.titleHtml === !b.titleHtml &&
    a.numberings === b.numberings &&
    a.numberingsOff.join() === b.numberingsOff.join());

/** The numbers of the document of one element: counted when something is asked after a change, and given out until they are different. */
class Followed {
  readonly #project: Project;
  readonly #at: string;
  #kept = new Map<string, Kept>();
  #walked: Walked | null = null;
  #now: NumberedTexts = NONE;
  #mark = '';
  readonly #follow: () => void;

  constructor(project: Project, at: string) {
    this.#project = project;
    this.#at = at;
    this.#follow = createSubscriber((tell) => {
      let told = this.#count();
      const changed = () => {
        const now = this.#count();
        if (now === told) return;
        told = now;
        tell();
      };
      const stop = project.onChange(changed);
      // The numberings of the document type may be told later than the text is shown.
      const unfollow = $effect.root(() => {
        $effect(() => {
          void [documents.shownAt(project, at), unprintedAt(project, at)];
          untrack(changed);
        });
      });
      return () => {
        unfollow();
        stop();
      };
    });
  }

  read(): NumberedTexts {
    this.#follow();
    return this.#count();
  }

  /** What was kept of a text as it was counted last: told of only as the numbers are. */
  keptOf(element: string): Kept | undefined {
    this.read();
    return this.#kept.get(element);
  }

  #count(): NumberedTexts {
    return untrack(() => {
      const project = this.#project;
      const ofType = documents.shownAt(project, this.#at)?.numberings ?? [];
      const unprinted = [...unprintedAt(project, this.#at)];
      const mark = `${project.revision}:${project.structure}:${JSON.stringify([ofType, unprinted])}`;
      if (mark === this.#mark) return this.#now;
      this.#mark = mark;
      const now = this.#counted(ofType);
      if (!same(this.#now, now)) this.#now = now;
      return this.#now;
    });
  }

  /** The texts of the document, as they were found before where nothing has changed that says so. */
  #walk(ofType: readonly Numbering[]): Walked {
    const project = this.#project;
    const kinds = kindsAt(project, this.#at);
    const unprinted = unprintedAt(project, this.#at);
    const by = `${project.structure}:${project.documentsSaid}:${JSON.stringify([ofType, ...unprinted])}`;
    const nodes = new Map(project.nodes);
    const was = this.#walked;
    if (was?.by === by && was.kinds === kinds && nodes.size === was.nodes.size) {
      let isSame = true;
      for (const [id, node] of nodes) isSame &&= standsSame(node, was.nodes.get(id));
      if (isSame) return (this.#walked = { ...was, nodes });
    }
    const texts: Counts[] = [];
    const numberings: Reached[] = [];
    const known = new Map<string, number>();
    /** What the boxes on its pages show. */
    const boxes = project.inBoxes(project.pagesOf(this.#at));
    /** The top of the text that only a box shows. */
    let top: string | null = null;
    /** The elements that the next may stand under, the nearest last, each with the kinds that it is counted by. */
    const open: { depth: number; own: readonly OwnKind[] }[] = [];
    const any = ofType.length > 0 || [...nodes.values()].some((node) => node.numberings.length);
    if (any)
      walkPrinted(project, this.#at, (placed, boxed) => {
        if (!nodes.has(placed.id)) return;
        if (placed.part && partOf(project, placed.part)?.place === 'cover') return;
        const isBoxed = boxed && placed.root;
        if (isBoxed) top = placed.id;
        while (open.length && (placed.root || open.at(-1)!.depth >= placed.depth)) open.pop();
        const isOfItself = (isBoxed || boxes.has(placed.id)) && isTypeset(project, placed.id);
        const own = isOfItself ? kindsAt(project, placed.id) : (open.at(-1)?.own ?? kinds);
        open.push({ depth: placed.depth, own });
        const reached = numberingsReaching(project, placed.id, ofType, top);
        const reaching = holding(reached).map((one): Reaching => {
          const key = keyOf(one);
          let n = known.get(key);
          if (n === undefined) {
            known.set(key, (n = numberings.length));
            numberings.push(one);
          }
          return { n, of: one.of };
        });
        const heading = placed.printed && !placed.top && !unprinted.has(placed.id);
        texts.push({
          id: placed.id,
          heading,
          by: `${heading}:${kindsBy(own)}:${JSON.stringify(reaching)}`,
          own,
          reached,
          reaching,
          isBoxed,
        });
      });
    return (this.#walked = { by, kinds, nodes, texts, numberings });
  }

  #counted(ofType: readonly Numbering[]): NumberedTexts {
    const project = this.#project;
    const { texts: counts, numberings } = this.#walk(ofType);
    if (!counts.length) {
      this.#kept.clear();
      return NONE;
    }
    const texts = new Map<string, NumberedText>();
    /** How far the count has come. */
    let counted = NOTHING_COUNTED;
    for (const { id, heading, by, own, reached, reaching, isBoxed } of counts) {
      if (isBoxed) counted = NOTHING_COUNTED;
      const blocks = project.blocksOf(id);
      const last = this.#kept.get(id);
      const isSame = last?.blocks === blocks && last.by === by;
      let numbered: NumberedText;
      // Where nothing before it is another, the count before it is the same object, and nothing is compared. After an
      // element that was moved or is gone it need not be, though the text before is as it was.
      if (isSame && sameCounted(last.before, counted)) {
        numbered = last.numbered;
        last.before = counted;
      } else {
        const found =
          isSame && sameStanding(last.before, counted, reaching)
            ? last.found
            : unitsOf(blocks, heading, reaching, own, counted);
        numbered = { reaching, ...countText(found, reaching, counted), reached };
        // Words written in a line give none of its numbers another place: what follows them is not told.
        if (last?.by === by && sameNumbers(last.numbered, numbered)) numbered = last.numbered;
        this.#kept.set(id, { blocks, by, found, before: counted, numbered });
      }
      if (!sameReached(numbered.reached, reached)) {
        numbered = { ...numbered, reached };
        this.#kept.set(id, { ...this.#kept.get(id)!, numbered });
      }
      texts.set(id, numbered);
      counted = numbered.after;
    }
    for (const id of this.#kept.keys()) if (!texts.has(id)) this.#kept.delete(id);
    return { numberings, texts };
  }
}

const sameNumber = (a: NumberAt, b: NumberAt): boolean =>
  a.n === b.n &&
  a.label === b.label &&
  a.printed === b.printed &&
  a.refers === b.refers &&
  a.position === b.position &&
  a.set === b.set &&
  a.joined === b.joined &&
  a.begins === b.begins &&
  a.usually?.counted === b.usually?.counted &&
  a.usually?.shown === b.usually?.shown &&
  a.usually?.begins === b.usually?.begins &&
  a.spot.at === b.spot.at &&
  sameWay(a.spot.steps, b.spot.steps);

const sameNumbers = (a: NumberedText, b: NumberedText): boolean =>
  a.numbers.length === b.numbers.length &&
  a.numbers.every((one, n) => sameNumber(one, b.numbers[n])) &&
  sameCounted(a.after, b.after);

const sameReached = (a: readonly Reached[], b: readonly Reached[]): boolean =>
  a.length === b.length &&
  a.every((one, n) => one.of === b[n].of && one.at === b[n].at && one.off === b[n].off);

/** Whether two counts of a document give the same numbers, in texts that stand in the same order: each text that says the same is the same object. */
function same(a: NumberedTexts, b: NumberedTexts): boolean {
  if (a.texts.size !== b.texts.size || !sameReached(a.numberings, b.numberings)) return false;
  const were = a.texts.entries();
  for (const [id, text] of b.texts) {
    const [was, its] = were.next().value!;
    if (was !== id || its !== text) return false;
  }
  return true;
}

const followed = new WeakMap<Project, Map<string, Followed>>();

function followedOf(project: Project, at: string): Followed {
  let byElement = followed.get(project);
  if (!byElement) followed.set(project, (byElement = new Map()));
  let one = byElement.get(at);
  if (!one) {
    if (byElement.size > 40) byElement.clear();
    byElement.set(at, (one = new Followed(project, at)));
  }
  return one;
}

/** The numbers of the texts of the document of an element. What reads them is told where they are different, and only then. */
export const numbersOfTexts = (project: Project, at: string): NumberedTexts =>
  followedOf(project, at).read();

/** What in the text of an element may have a number, in the document of another. */
export const unitsOfText = (project: Project, at: string, element: string): readonly Unit[] =>
  followedOf(project, at).keptOf(element)?.found.units ?? [];

/** The same with how each numbering stands after the text; nothing found where it is not counted. */
export const foundInText = (
  project: Project,
  at: string,
  element: string,
): Pick<Found, 'units' | 'stands'> =>
  followedOf(project, at).keptOf(element)?.found ?? { units: [], stands: {} };

/** How far the count had come before the text of an element, in the document of another; nothing where that is not counted. */
export const countedBefore = (project: Project, at: string, element: string): CountedTo =>
  followedOf(project, at).keptOf(element)?.before ?? NOTHING_COUNTED;

/**
 * Whether a numbering is on as the text of an element begins, in the document of another: as the count came to it, or, of a
 * text that is not counted there, as it is where it has reached nothing yet.
 */
export function onBeforeText(
  project: Project,
  at: string,
  element: string,
  of: Numbering,
): boolean {
  const kept = followedOf(project, at).keptOf(element);
  const n = kept?.numbered.reaching.find((one) => one.of === of)?.n ?? -1;
  return onBefore({ n, of }, kept?.before);
}

/**
 * The number that one more of a numbering of places would have, if it was put right after a place in a text, or as the first of a
 * document: by the count itself, as it would then be. Nothing where that is known on the pages alone.
 */
export function labelAfter(
  project: Project,
  at: string,
  { n, of }: Reaching,
  after: SpotAt | null,
): string | null {
  const kept = after?.element ? followedOf(project, at).keptOf(after.element) : undefined;
  const there =
    kept && after ? kept.found.units.filter((one) => compareSpots(one.spot, after) <= 0) : [];
  const lane = there.at(-1)?.lane ?? 0;
  const next: Unit = {
    ...{ n, spot: after ?? { steps: [], at: 0 }, said: {}, holds: true, blank: false, lane },
    run: there.findLast((one) => one.n === n)?.run ?? kept?.before[n]?.[lane].stretch ?? 0,
  };
  const reaching = kept?.numbered.reaching ?? [{ n, of }];
  const found = { units: [...there, next], stands: kept?.found.stands ?? {} };
  const { numbers } = countText(found, reaching, kept?.before);
  return numbers.find((one) => one.spot === next.spot)?.label ?? null;
}

/**
 * What a cross-reference to a letter of the text of an element says of a numbering that reaches it (`refersAt`), in the
 * document of another. Who follows it follows the text too: words that are moved to another line change no number.
 */
export function refersIn(
  project: Project,
  at: string,
  element: string,
  one: Reaching,
  spot: Parameters<typeof refersAt>[2],
): string | null {
  const kept = followedOf(project, at).keptOf(element);
  if (!kept) return null;
  const { numbers, reaching } = kept.numbered;
  return refersAt(
    { ...kept.found, numbers, before: kept.before },
    one,
    spot,
    reaching.map(({ of }) => of),
  );
}
