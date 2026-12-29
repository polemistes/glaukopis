/**
 * The numbers that figures, equations, counts and the parts of a document have, and
 * what the document calls them; and what fields say that is known without the pages.
 *
 * A number belongs to a document, and a document is an element, the one
 * in view: the same figure is the second in the document of one element
 * and the fifth in that of another, which has the first standing in the
 * place of one of its elements. The numbers are told by what makes the
 * pages of the document (`api/design.ts`), which is given its outline, no
 * text of it, so that the list, the diagram and the text call a thing what
 * it is called where it is printed; they are never counted here, but for
 * the notes (`numbersOf`). What is shown meanwhile is what was told last.
 */

import { documentWord, t } from '$lib/i18n';
import { untrack } from 'svelte';
import { createSubscriber } from 'svelte/reactivity';
import {
  designNumbers,
  type DesignNumbers,
  type DesignShown,
  type MadeLine,
  type NumbersAsked,
  type Written,
} from '$lib/api/design';
import type { OwnKind } from '$lib/api/documents';
import { designAt } from '$lib/document/designs';
import { documents } from '$lib/document/documents.svelte';
import { askedId, numberedId, outlineDocument, walkPrinted } from '$lib/project/model/document';
import { kindsOn } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { tellUnprinted } from '$lib/numberings/unprinted.svelte';
import { boxedOver } from '$lib/project/model/standing';
import { levelsAt } from '$lib/document/levels';
import { partOf } from '$lib/project/model/parts';
import type { RefForm } from '$lib/api/text';
import { captionFacts, type CaptionFacts } from '$lib/project/model/captions';
import { PROJECT, type NodeRecord } from '$lib/project/model/types';
import type { NotesBefore, NotesCountedBy } from '$lib/project/model/note-numbers';
import { countIn, pointerText as pointerWords, type PointedKind } from '$lib/project/model/labels';
import type { Pointed } from '$lib/project/model/labels';
import type { Shown } from './counted';

export type { PointedKind };

export interface Within {
  /** The counts, in the order they stand in. */
  count: (Written | null)[];
  /** What the other fields in its text say, by what they ask for (`askOf`): not there where only the pages can say it. */
  fields: Record<string, string>;
  /** The notes that stand before the element in its text, the main one or that of a box (`project/model/note-numbers.ts`). */
  notes: NotesBefore;
}

export interface Numbers {
  /** What can be pointed to, in the order of the document. */
  all: Pointed[];
  byId: Map<string, Pointed>;
  /** Of each element the counts in its text, what its fields say, and the notes before it. */
  within: Map<string, Within>;
  /** What more the notes are counted by. */
  counted: NotesCountedBy;
  /** What each element is that is of a level or an other part, by the id of that, as the core tells it. */
  is: Record<string, string>;
  /** What the program prints in each half title, title block and contents, and the element whose Document properties say the title and the rest there. */
  made: Map<string, { lines: MadeLine[]; about: string }>;
  /** The levels and other parts the design had when they were told: while the document has others, what its elements are is still to be told. */
  divided?: string[];
}

/** The numbers of a document of which nothing has been told yet. */
const NOT_TOLD: DesignNumbers = {
  elements: {},
  things: {},
  fields: {},
  is: {},
  notes: { at: 'foot', anew: [] },
  made: {},
};

/** A word and its number stay on one line: the spaces in what something is called do not break. */
const unbroken = (words: string) => words.replace(/ /g, '\u00a0');

/**
 * The top of the tree under the project an element stands in: the element
 * in whose document the text of the element is counted, where none is in
 * view. The project itself, for the project.
 */
export function topOf(project: Project, element: string): string {
  return project.pathTo(element)[1] ?? PROJECT;
}

const captions = new WeakMap<NodeRecord, WeakMap<readonly OwnKind[], CaptionFacts>>();

/**
 * What the captions in the text of an element say in the document of `at`: read once for as long as the element is as it is,
 * for each list of kinds that it is read by, since it may be seen by itself and in the whole at once.
 */
function captionsIn(project: Project, at: string, node: NodeRecord): CaptionFacts {
  const own = kindsOn(project, at, node.id);
  let known = captions.get(node);
  if (!known) captions.set(node, (known = new WeakMap()));
  let facts = known.get(own);
  if (!facts) known.set(own, (facts = captionFacts(project.blocksOf(node.id), own)));
  return facts;
}

/** Whether the reference style of a document makes a note of each citation. */
function citesInNotes(project: Project, at: string): boolean {
  return documents.styleOf(project, documents.choice(project, at).style)?.kind === 'note';
}

/**
 * What stands in the document of an element that can be pointed to, with the numbers it was told to have: also what
 * boxes on its pages show, but not what is the same on many of them, as a header. The notes
 * before each element are added up here, so that one that is written has its number at once: from where it was told that
 * they are counted anew, and with the citations where each is a note (`cited`).
 */
export function numbersOf(
  project: Project,
  at: string,
  told: DesignNumbers = NOT_TOLD,
  language?: string,
  divided?: string[],
  cited = false,
): Numbers {
  const all: Pointed[] = [];
  const byId = new Map<string, Pointed>();
  const within: Numbers['within'] = new Map();
  const made: Numbers['made'] = new Map();
  const put = (p: Pointed) => {
    all.push(p);
    // Of two that have the same id, as two that were pasted at once can have, the first is meant.
    if (p.id && !byId.has(p.id)) byId.set(p.id, p);
  };
  const usually = {
    figure: documentWord(language, 'Figure'),
    table: documentWord(language, 'Table'),
    equation: '',
  };
  const boxes = project.inBoxes(project.pagesOf(at));
  /** The notes there have been in each text: what a box shows has its own, counted from 1. */
  const noted = new Map<string | null, NotesBefore>();
  const anew = new Set(told.notes.anew);

  walkPrinted(project, at, (placed) => {
    const node = project.node(placed.id);
    if (!node) return;
    // What a cover output alone prints has no number among the figures of the text.
    if (placed.part && partOf(project, placed.part)?.place === 'cover') return;
    const top = boxedOver(project, project.pagesOf(at), placed.id);
    const isHeader = !!top && !!boxes.get(top)?.again;
    const notes = { ...(noted.get(top) ?? { notes: 0, placed: 0 }) };
    const own = told.elements[placed.id];
    const lines = told.made[placed.id];
    if (lines?.length) made.set(placed.id, { lines, about: placed.about ?? at });
    // What a box shows has its name, whether that is printed over it or not.
    if ((placed.printed || (placed.top && !!node.titleHtml && placed.id !== at)) && !isHeader) {
      put({
        id: placed.id,
        kind: 'part',
        number: own?.number || null,
        called: unbroken(own?.called ?? ''),
        words: node.title,
        element: placed.id,
      });
    }
    if (anew.has(placed.id)) notes.notes = notes.placed = 0;
    const numbers: Within = {
      count: [],
      fields: {},
      notes: { ...notes },
    };
    for (const ask of node.asks) {
      const said = told.fields[askedId(placed.id, ask)];
      if (said !== undefined) numbers.fields[ask] = said;
    }
    const elsewhere = node.placedNotes[told.notes.at === 'end' ? 'foot' : 'end'];
    notes.notes += node.notes - elsewhere + (cited ? node.citations : 0);
    notes.placed += elsewhere;
    noted.set(top, notes);
    const captions = node.set.length ? captionsIn(project, at, node) : null;
    node.set.forEach((s, nth) => {
      const written = told.things[numberedId(placed.id, nth)];
      if (s.kind === 'count') numbers.count.push(written?.number ? written : null);
      // What stands in a draft note is on no page, and nothing can refer to it; nor to a header, which is on many.
      if (s.draft || isHeader) return;
      put({
        id: s.id,
        kind: s.kind,
        number: written?.number || null,
        ...(written && !written.number ? { unnumbered: true as const } : {}),
        called: unbroken(
          written?.called || (s.kind === 'count' ? (s.before ?? '') : usually[s.kind]),
        ),
        words: captions?.words.get(nth) || s.words,
        element: placed.id,
        ...(s.kind === 'count'
          ? {
              nth: numbers.count.length - 1,
              label: written?.label ?? '',
              ...(captions?.of.has(nth) ? { inCaption: true as const } : {}),
            }
          : { file: s.file, extension: s.extension }),
      });
    });
    for (const { id, words, draft } of node.targets)
      if (!draft && !isHeader)
        put({ id, kind: 'words', number: null, called: '', words, element: placed.id });
    within.set(placed.id, numbers);
  });
  return { all, byId, within, counted: { at: told.notes.at, cited }, is: told.is, made, divided };
}

/**
 * The words that point to something, as the document calls it. Nothing,
 * when it cannot be pointed to. The rule is `project/model/labels.ts`, which the
 * search through everything follows as well.
 */
export function pointerText(pointed: Pointed | undefined, form: RefForm): string {
  // The number of a page is never known here, and what is said in its place is in the language of the window.
  return pointerWords(pointed, form, {
    page: t('figures-page-of', { what: '{}' }),
    pageOfWords: t('figures-page-of-words', { words: '{}' }),
  });
}

/** The same as it is shown where one writes: with the number of a count told from the rest (`counted.ts`). */
export function pointerShown(pointed: Pointed | undefined, form: RefForm): Shown {
  const text = pointerText(pointed, form);
  const counted = countIn(pointed, text);
  return { text, ...(counted ? { counted } : {}) };
}

/** The forms words can point by, for each kind, with what each is called in the interface. */
export function formsOf(kind: PointedKind, numbered: boolean): { form: RefForm; label: string }[] {
  const page = { form: 'page' as const, label: t('figures-form-page') };
  switch (kind) {
    case 'figure':
    case 'table':
    case 'count':
      return [
        { form: 'full', label: t('figures-form-full') },
        { form: 'number', label: t('figures-form-number') },
        page,
      ];
    case 'equation':
      return [
        { form: 'full', label: t('figures-form-equation') },
        { form: 'number', label: t('figures-form-number') },
        page,
      ];
    case 'part':
      return numbered
        ? [
            { form: 'full', label: t('figures-form-its-number') },
            { form: 'name', label: t('figures-form-its-name') },
            page,
          ]
        : [{ form: 'full', label: t('figures-form-its-name') }, page];
    case 'words':
      return [page];
  }
}

/** Whether two countings of a document give the same numbers, to the same things, with the same words. */
export function sameNumbers(a: Numbers, b: Numbers): boolean {
  if (a === b) return true;
  if (a.all.length !== b.all.length || a.within.size !== b.within.size) return false;
  const same = (x: Pointed, y: Pointed) =>
    x.id === y.id &&
    x.kind === y.kind &&
    x.number === y.number &&
    x.unnumbered === y.unnumbered &&
    x.called === y.called &&
    x.words === y.words &&
    x.element === y.element &&
    x.file === y.file &&
    x.extension === y.extension &&
    x.nth === y.nth &&
    x.inCaption === y.inCaption &&
    x.label === y.label;
  if (!a.all.every((x, i) => same(x, b.all[i]))) return false;
  for (const [element, x] of a.within) {
    const y = b.within.get(element);
    if (!y || x.count.length !== y.count.length) return false;
    const sameCount = (n: Written | null, i: number) =>
      n?.whole === y.count[i]?.whole && n?.number === y.count[i]?.number;
    if (!x.count.every(sameCount) || !sameWords(x.fields, y.fields)) return false;
    if (x.notes.notes !== y.notes.notes || x.notes.placed !== y.notes.placed) return false;
  }
  if (a.counted.at !== b.counted.at || a.counted.cited !== b.counted.cited) return false;
  if (a.divided?.join('\n') !== b.divided?.join('\n')) return false;
  if (JSON.stringify([...a.made]) !== JSON.stringify([...b.made])) return false;
  return sameWords(a.is, b.is);
}

/** Whether two lists of words by names are the same. */
function sameWords(a: Record<string, string>, b: Record<string, string>): boolean {
  if (a === b) return true;
  const all = Object.entries(a);
  return all.length === Object.keys(b).length && all.every(([name, word]) => b[name] === word);
}

/** What the numbers of the document of an element are asked for with. */
function numbersAsked(project: Project, at: string): NumbersAsked {
  const document = outlineDocument(project, at);
  const { design, changes, within, types, kindsWithin, adjusted } = designAt(project, at, document);
  // Of what is said of one place alone, what is said of the name of an element, and what boxes of single pages show.
  const names = adjusted?.filter(({ on, from, said }) =>
    on === 'paragraph'
      ? from?.steps[0] === 'name'
      : (on === 'box' && 'carries' in said) || on === 'after',
  );
  return {
    document,
    ...(design ? { design } : {}),
    ...(changes ? { changes } : {}),
    ...(within ? { within } : {}),
    ...(types ? { types } : {}),
    ...(kindsWithin ? { kindsWithin } : {}),
    ...(names?.length ? { adjusted: names } : {}),
  };
}

/** What the document of an element calls some of its elements that have a number, asked for once, and not followed. */
export async function partsCalled(
  project: Project,
  at: string,
  parts: readonly string[],
): Promise<Record<string, { number: string; called: string }>> {
  const { elements } = await designNumbers(numbersAsked(project, at));
  return Object.fromEntries(
    parts.flatMap((id) => {
      const { number, called } = elements[id] ?? {};
      return number ? [[id, { number, called: unbroken(called ?? '') }]] : [];
    }),
  );
}

class Numbering {
  /** The numbers of the documents of each project, by the element each is the document of. */
  #followed = new WeakMap<Project, Map<string, Followed>>();

  /** What the text shows of the design of the document of an element; nothing until it has been told. */
  shown(project: Project, at: string): DesignShown | undefined {
    return documents.shownAt(project, at);
  }

  /**
   * The numbers of the document of an element, as they were told last. Read
   * where they are shown: what reads them is told when they have changed,
   * and only then.
   *
   * They are worked out once for every change of the project, however many
   * figures, equations and words that point read them, and the same object
   * is given out until the numbers themselves are different. A word typed
   * in a paragraph changes the project but no number, and what shows one is
   * not done again: read with the project's revision, as they were, every
   * figure, table, equation and pointer on the screen, and every text shown
   * with them, was worked out again for every keystroke anywhere.
   */
  of(project: Project, at: string): Numbers {
    let byElement = this.#followed.get(project);
    if (!byElement) this.#followed.set(project, (byElement = new Map()));
    let followed = byElement.get(at);
    if (!followed) {
      if (byElement.size > 40) byElement.clear();
      byElement.set(at, (followed = new Followed(project, at)));
    }
    return followed.read();
  }
}

/** At the least so long from one asking for the numbers of a document to the next, in milliseconds. */
const BETWEEN = 150;

/** The numbers of the document of one element: asked for when it has changed, and given out until they are different. */
class Followed {
  readonly #project: Project;
  readonly #at: string;
  /** What was told last, and what was asked to have it told. */
  #said = NOT_TOLD;
  #divided: string[] | undefined;
  #asked = '';
  /** When it was looked last whether to ask, and what waits to look again. */
  #last = 0;
  #waits: ReturnType<typeof setTimeout> | undefined;
  #numbers: Numbers | undefined;
  /** What the numbers were worked out from: the revision of the project, the telling, the language, and which types have been read; and the reference styles that were known. */
  #mark = '';
  #styles = documents.styles;
  #tellings = 0;
  /** The numbers those who follow them were last told of. */
  #told: Numbers | undefined;
  /** Follows them, for an effect or a derived that reads them: told when they are different. */
  readonly #follow: () => void;
  #tell: (() => void) | undefined;

  constructor(project: Project, at: string) {
    this.#project = project;
    this.#at = at;
    // While anything follows them, they are worked out once for all that
    // changed at a moment, and those who follow are told only where the
    // numbers came out different.
    this.#follow = createSubscriber((tell) => {
      this.#tell = tell;
      const stop = project.onChange(() => this.#changed());
      // Whether a citation is a note may be known later than the text is shown.
      const unfollow = $effect.root(() => {
        $effect(() => {
          void [documents.styles, documents.typesRead];
          this.#changed();
        });
      });
      return () => {
        this.#tell = undefined;
        unfollow();
        stop();
      };
    });
  }

  read(): Numbers {
    this.#follow();
    // Worked out here as well, where the project has changed since: what reads
    // them at once, before those who follow are told, has them as they are.
    const numbers = this.#now();
    this.#told ??= numbers;
    return numbers;
  }

  #changed() {
    const numbers = this.#now();
    if (numbers === this.#told) return;
    this.#told = numbers;
    this.#tell?.();
  }

  #now(): Numbers {
    return untrack(() => {
      const project = this.#project;
      const { language } = project.documentOf(this.#at).settings;
      const revision = `${project.revision}:${project.structure}`;
      const { styles } = documents;
      const mark = `${revision}:${this.#tellings}:${language}:${documents.typesRead}`;
      if (this.#numbers && mark === this.#mark && styles === this.#styles) return this.#numbers;
      if (!this.#mark.startsWith(`${revision}:`)) this.#ask();
      this.#mark = mark;
      this.#styles = styles;
      const cited = citesInNotes(project, this.#at);
      const now = numbersOf(project, this.#at, this.#said, language, this.#divided, cited);
      if (!this.#numbers || !sameNumbers(this.#numbers, now)) this.#numbers = now;
      return this.#numbers;
    });
  }

  /** Asks for the numbers, at once, or a little later where they were asked for just now, as while someone writes. */
  #ask() {
    this.#waits ??= setTimeout(
      () => {
        this.#waits = undefined;
        this.#last = Date.now();
        void this.#askNow();
      },
      Math.max(0, this.#last + BETWEEN - Date.now()),
    );
  }

  async #askNow() {
    const project = this.#project;
    if (!project.node(this.#at)) return;
    const asked = untrack(() => numbersAsked(project, this.#at));
    const as = JSON.stringify(asked);
    if (as === this.#asked) return;
    this.#asked = as;
    const divided = untrack(() => {
      const { levels, others } = levelsAt(project, this.#at);
      return [...levels, ...others].map(({ id }) => id);
    });
    try {
      const said = await designNumbers(asked);
      // Another was asked for since, and is told of in its turn.
      if (as !== this.#asked) return;
      this.#said = said;
      tellUnprinted(project, this.#at, said.unprinted ?? []);
      this.#divided = divided;
      this.#tellings++;
      this.#changed();
    } catch (error) {
      console.warn('The numbers of a document could not be told', error);
    }
  }
}

export const numbering = new Numbering();
