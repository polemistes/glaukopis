/**
 * What a document of an earlier version said of its numbers: whether images and tables had one and by which words, how often
 * and on which side the lines of verse had theirs, and whether the lines of the page were numbered. It said so in the changes
 * that each element made to the look of its type (`document.look`), those of the nearest over a text first, and then in the type
 * itself: one of the writer's own, which the project holds a copy of (`templates`), then what that is based on, down to one
 * that came with the program.
 *
 * Which type was meant where a document names none, the settings of the computer said, and the document does not: it is
 * taken for the plain one.
 */

import * as Y from 'yjs';
import { str } from '../origins';

type Values = Y.Map<unknown>;
type Word = (language: string | null | undefined, id: string) => string | null;

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** What is said at a way into a record; nothing where the way is not there. */
function at(value: unknown, way: readonly string[]): unknown {
  let held = value;
  for (const key of way) held = record(held)?.[key];
  return held;
}

/** The types that came with v0.3.3 and numbered images and tables; the others, as *Article* and *Book*, numbered neither. */
const WITH_NUMBERS = new Set([
  ...['american-anthropologist', 'american-economic-review', 'american-historical-review'],
  ...['american-political-science-review', 'american-sociological-review', 'apa-7-professional'],
  ...['apa-7-student', 'art-bulletin', 'bloomsbury-academic', 'brill-books'],
  ...['cappelen-damm-kunst-og-kultur', 'cappelen-damm-libelli', 'chicago-turabian-paper'],
  ...['classical-philology', 'classical-quarterly', 'history-and-theory'],
  ...['journal-of-biblical-literature', 'journal-of-hellenic-studies', 'language-accepted'],
  ...['language-submission', 'mhra-4', 'mind', 'mla-9', 'nature', 'past-and-present', 'plos-one'],
  ...['psychological-review', 'routledge-books', 'sage-books', 'sbl-2-student', 'science'],
  ...['taylor-francis-journals', 'thesis', 'universitetsforlaget-books'],
  ...['universitetsforlaget-open-access', 'university-of-chicago-press-books'],
  'yale-university-press',
]);

/** What some of them said besides. */
const LOOKS: Readonly<Record<string, unknown>> = {
  'apa-7-professional': { figures: { separator: '\n' }, tables: { separator: '\n' } },
  'apa-7-student': { figures: { separator: '\n' }, tables: { separator: '\n' } },
  'mla-9': { figures: { label: 'Fig.' }, tables: { separator: '\n' } },
};

/** The types that numbered the lines of the page; the same do so now, by a numbering of this id. */
const LINES_OF_THE_PAGE = new Set(['mind', 'nature', 'plos-one']);
export const LINES_OF_TYPE = 'lines';

/** What a type that came with v0.3.3 said at a way into its look; nothing where it was as every type is. */
function saidByType(type: string, way: readonly string[]): unknown {
  const [of, what] = way;
  if ((of === 'figures' || of === 'tables') && what === 'numbered') return WITH_NUMBERS.has(type);
  return at(LOOKS[type], way);
}

export class Looks {
  readonly nodes: Y.Map<Values>;
  readonly #templates: Y.Map<unknown>;
  readonly #doc: Y.Doc;
  readonly #word: Word | undefined;

  constructor(doc: Y.Doc, word?: Word) {
    this.#doc = doc;
    this.nodes = doc.getMap('nodes');
    this.#templates = doc.getMap('templates');
    this.#word = word;
  }

  /** An element and those over it, the nearest first. */
  *over(element: string): Generator<Values> {
    const seen = new Set<string>();
    for (let id = element; id && !seen.has(id);) {
      seen.add(id);
      const n: unknown = this.nodes.get(id);
      if (!(n instanceof Y.Map)) return;
      yield n as Values;
      id = str((n as Values).get('parent'));
    }
  }

  /** What the nearest of them says of its document at a way into that. */
  #said(element: string, way: readonly string[]): unknown {
    for (const n of this.over(element)) {
      const said = at(n.get('document'), way);
      if (said !== undefined) return said;
    }
    return undefined;
  }

  /** The same of a setting of the document in words, where an empty one says nothing. */
  #setting(element: string, name: string): string {
    for (const n of this.over(element)) {
      const said = str(at(n.get('document'), [name])).trim();
      if (said) return said;
    }
    return '';
  }

  /** What the look of the document of an element came to at a way into it. */
  lookOf(element: string, ...way: string[]): unknown {
    const own = this.#said(element, ['look', ...way]);
    if (own !== undefined) return own;
    const seen = new Set<string>();
    let type = this.#setting(element, 'template') || 'plain';
    for (;;) {
      const copy = record(this.#templates.get(type));
      if (!copy || seen.has(type)) return saidByType(type, way);
      const said = at(copy.look, way);
      if (said !== undefined) return said;
      seen.add(type);
      type = str(copy.basedOn) || 'plain';
    }
  }

  /** Whether the lines of the page are numbered by the type of the document of an element. */
  linesByType(element: string): boolean {
    return LINES_OF_THE_PAGE.has(this.#setting(element, 'template'));
  }

  /** The language of the document of an element. */
  #language(element: string): string {
    const said = this.#setting(element, 'language');
    if (said) return said;
    // Before a project was one tree, each map in it said its own.
    const maps = this.#doc.getMap<unknown>('maps');
    for (const n of this.over(element)) {
      const map = maps.get(str(n.get('map')));
      const its = map instanceof Y.Map ? str(at(map.get('document'), ['language'])).trim() : '';
      if (its) return its;
    }
    return str(this.#doc.getMap('meta').get('language')).trim();
  }

  /** A word of the document of an element, in its language. */
  word(element: string, word: 'Figure' | 'Table'): string {
    return this.#word?.(this.#language(element), `document-${word.toLowerCase()}`) ?? word;
  }

  /**
   * What the design of the pages of an element said at a way into it, in the packages between v0.3.3 and this version: by the
   * nearest over it that said so, or in the type that the document held. Nothing where neither did, or there was no design yet.
   */
  designOf(element: string, ...way: string[]): unknown {
    for (const n of this.over(element)) {
      const said = n.get(`design:${way.join('/')}`);
      if (said !== undefined) return said;
      const held = record(n.get('heldType'));
      if (held) return at(held.design, way);
    }
    return undefined;
  }

  /**
   * The label that it said for all images, for all tables or for all equations; empty for none, as every type had it. Nothing
   * where the document holds no type, which is as v0.3.3 left it.
   */
  labelOfAll(element: string, of: string): string | undefined {
    const said = this.designOf(element, 'labels', of);
    if (typeof said === 'string') return said;
    for (const n of this.over(element)) if (record(n.get('heldType'))) return '';
    return undefined;
  }

  /** Whether an element is on the cover alone, or stands under one that is, where nothing was counted. */
  isOnCover(element: string): boolean {
    const kinds = this.#doc.getMap<unknown>('kinds');
    for (const n of this.over(element)) {
      const seen = new Set<string>();
      let kind = str(n.get('as')) || str(n.get('kind'));
      while (kind && !seen.has(kind)) {
        if (kind === 'cover' || kind === 'blurb') return true;
        seen.add(kind);
        const own = kinds.get(kind);
        kind = own instanceof Y.Map ? str(own.get('basedOn')) : '';
      }
    }
    return false;
  }
}
