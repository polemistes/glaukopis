/**
 * A project brought into shape when it is opened (ADR 0037): its own
 * element is made where there is none, and a document written before, as
 * maps with a centre each and loose elements beside them, becomes one tree.
 * An abstract or a cover written into an element's settings becomes an
 * element under it (ADR 0038); the authors of a document become its
 * contributors in the role of author; and a document whose look anonymized
 * its title block is anonymized itself (record 0191). Texts are not written anew, what is read of
 * them taking old shapes without falling over (`text.ts`), but for their sheets
 * of rich text, which are made ordinary text (`sheets.ts`). Done within a
 * transaction of the caller's; nothing happens to a project that is in
 * shape, so it can be asked of every document that is read.
 */

import { generateKeyBetween } from 'fractional-indexing';
import * as Y from 'yjs';
import { str } from './origins';
import { sheetsOf, sheetsOut } from './sheets';
import { fillBody, fillTitle, inlineText, readTitle } from './text';
import {
  PROJECT,
  type Contributor,
  type DocumentSettings,
  type Person,
  type TimelineSettings,
} from './types';

type YNode = Y.Map<unknown>;

const record = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

/** Whether an element's settings still hold an abstract or a cover, which are elements now. */
const holdsParts = (n: YNode): boolean => {
  const document = record(n.get('document'));
  return !!document && ('abstract' in document || 'cover' in document);
};

/** Whether an element's settings still name authors, who are contributors now. */
const holdsAuthors = (n: YNode): boolean => {
  const document = record(n.get('document'));
  return !!document && 'authors' in document;
};

/** Whether an element's own look still says whether its title block is anonymized, which its document says now. */
const holdsAnonymity = (n: YNode): boolean => {
  const title = record(record(record(n.get('document'))?.look)?.title);
  return !!title && 'anonymous' in title;
};

/**
 * Whether the document is not yet in shape: without its project element,
 * with maps, with an abstract or a cover in an element's settings, with
 * authors where contributors are, with the anonymity in a look, or with a
 * sheet of rich text in a text.
 */
export function needsMigration(doc: Y.Doc): boolean {
  if (doc.getMap('maps').size > 0 || !doc.getMap('nodes').has(PROJECT)) return true;
  for (const n of doc.getMap<YNode>('nodes').values())
    if (holdsParts(n) || holdsAuthors(n) || holdsAnonymity(n) || sheetsOf(n.get('body')).length)
      return true;
  return false;
}

/**
 * Brings the document into shape. `name` is the project's name, for its
 * element when that is made and nothing else names it; `language` is the
 * language new texts are given, for a project that begins now, written
 * into it as it was into a new map, so that it is the same for all who
 * share it. `word` gives a word of documents in a language (`term` of the
 * words of the interface), left out where this runs in a thread of its own
 * that must not take the interface in (the search through everything).
 * `author` is the writer as the settings name them, the first contributor,
 * as its author, of a project that begins now, with nothing in it yet: a
 * new document is theirs until they say otherwise in its settings.
 * Returns whether anything was changed.
 */
export function migrate(
  doc: Y.Doc,
  name: string,
  language?: string,
  word?: (language: string | null | undefined, id: string) => string | null,
  author?: Person | null,
): boolean {
  const yMaps = doc.getMap<YNode>('maps');
  const yNodes = doc.getMap<YNode>('nodes');
  const yMeta = doc.getMap<unknown>('meta');
  let changed = false;
  let made = false;
  const empty = yNodes.size === 0 && yMaps.size === 0;

  if (!yNodes.has(PROJECT)) {
    const n = new Y.Map<unknown>();
    n.set('parent', null);
    n.set('order', 'a0');
    const title = new Y.XmlFragment();
    n.set('title', title);
    n.set('body', new Y.XmlFragment());
    yNodes.set(PROJECT, n);
    fillTitle(title, (str(yMeta.get('name')) || name).replace(/\s+/g, ' ').trim());
    changed = true;
    made = true;
  }
  const project = yNodes.get(PROJECT)!;

  // The language new maps were given becomes the project's own, which every element inherits.
  const had = str(yMeta.get('language')).trim();
  if (had) {
    const own = record(project.get('document')) ?? {};
    if (!own.language) project.set('document', { ...own, language: had });
    yMeta.delete('language');
    changed = true;
  } else if (made && language) {
    // A project that begins now: in the language new texts are given.
    const own = record(project.get('document')) ?? {};
    if (!own.language) project.set('document', { ...own, language });
  }

  if (made && empty && author?.name.trim()) {
    const own = record(project.get('document')) ?? {};
    if (!Array.isArray(own.contributors) || !own.contributors.length)
      project.set('document', { ...own, contributors: [{ ...author, role: 'author' }] });
  }

  if (yMaps.size) {
    oneTree(yMaps, yNodes);
    changed = true;
  }
  if (partsOut(yNodes, word)) changed = true;
  if (contributorsOut(yNodes)) changed = true;
  if (anonymityOut(yNodes)) changed = true;
  if (sheetsOut(doc)) changed = true;
  return changed;
}

/**
 * A document whose own look anonymized the title block is anonymized
 * itself, on the element that said it, unless it says that already; the
 * look says it no more, and where it said no, that is only taken away
 * (record 0191). The same is written by every copy of a shared project, as
 * by `contributorsOut`.
 */
function anonymityOut(yNodes: Y.Map<YNode>): boolean {
  let changed = false;
  for (const n of yNodes.values()) {
    if (!holdsAnonymity(n)) continue;
    const document = { ...record(n.get('document')) };
    const look = { ...record(document.look) };
    const title = { ...record(look.title) };
    if (title.anonymous === true && typeof document.anonymous !== 'boolean')
      document.anonymous = true;
    delete title.anonymous;
    if (Object.keys(title).length) look.title = title;
    else delete look.title;
    if (Object.keys(look).length) document.look = look;
    else delete document.look;
    if (Object.keys(document).length) n.set('document', document);
    else n.delete('document');
    changed = true;
  }
  return changed;
}

/**
 * The authors of every document that names them become its contributors in
 * the role of author, where it has none; the authors are said no more. The
 * same is written by every copy of a shared project that does this, so
 * that two that meet keep one.
 */
function contributorsOut(yNodes: Y.Map<YNode>): boolean {
  let changed = false;
  for (const n of yNodes.values()) {
    if (!holdsAuthors(n)) continue;
    const document = { ...record(n.get('document')) };
    const authors = Array.isArray(document.authors) ? (document.authors as unknown[]) : [];
    delete document.authors;
    if (!Array.isArray(document.contributors) || !document.contributors.length) {
      const contributors = authors
        .map(record)
        .filter((a): a is Record<string, unknown> => !!a && typeof a.name === 'string')
        .map((a): Contributor => ({ ...(a as unknown as Person), role: 'author' }));
      if (contributors.length) document.contributors = contributors;
      else delete document.contributors;
    }
    if (Object.keys(document).length) n.set('document', document);
    else n.delete('document');
    changed = true;
  }
  return changed;
}

/** Maps become children of the project, in order; loose elements after them (ADR 0037). */
function oneTree(yMaps: Y.Map<YNode>, yNodes: Y.Map<YNode>) {
  const maps = [...yMaps.entries()]
    .filter((entry): entry is [string, YNode] => entry[1] instanceof Y.Map)
    .map(([id, m]) => ({ id, m, order: str(m.get('order'), 'a0') }))
    .sort((a, b) => (a.order < b.order ? -1 : a.order > b.order ? 1 : a.id < b.id ? -1 : 1));
  const mapOrder = new Map(maps.map((m, i) => [m.id, i]));

  // The maps go after what already stands under the project.
  let last: string | null = null;
  for (const [id, n] of yNodes) {
    if (id !== PROJECT && n.get('parent') === PROJECT) {
      const order = str(n.get('order'), 'a0');
      if (last === null || order > last) last = order;
    }
  }
  const next = () => (last = generateKeyBetween(last, null));
  const hasChildren = (id: string) => {
    for (const [other, n] of yNodes) if (other !== id && n.get('parent') === id) return true;
    return false;
  };

  const centres = new Map<string, string>();
  for (const map of maps) {
    const root = str(map.m.get('root'));
    const centre = root ? yNodes.get(root) : undefined;
    if (centre instanceof Y.Map) {
      centres.set(map.id, root);
      centre.set('parent', PROJECT);
      centre.set('order', next());
      centre.delete('pos');
      centre.delete('side');
      // The centre keeps its name; one without any is named as the map was.
      const title = centre.get('title');
      if (title instanceof Y.XmlFragment && !inlineText(readTitle(title)).trim())
        fillTitle(title, str(map.m.get('name')));
      const document = record(map.m.get('document')) as DocumentSettings | null;
      if (document && Object.keys(document).length)
        centre.set('document', { ...(record(centre.get('document')) ?? {}), ...document });
      const timeline = record(map.m.get('timeline')) as TimelineSettings | null;
      if (timeline && Object.keys(timeline).length) centre.set('timeline', { ...timeline });
      // Folded where it stands under the project, when it holds anything.
      if (hasChildren(root)) centre.set('collapsed', true);
    }
    // The hand a map had goes, as the hand of the project does (ADR 0040).
  }

  // Loose elements, and any left with no parent to stand under, go under
  // the project after the maps: those of the first map first, in their order.
  const loose: { id: string; n: YNode; map: number; order: string }[] = [];
  const isCentre = new Set(centres.values());
  for (const [id, n] of yNodes) {
    if (id === PROJECT || isCentre.has(id)) continue;
    const parent = n.get('parent');
    if (typeof parent === 'string' && parent !== id && yNodes.has(parent)) continue;
    loose.push({
      id,
      n,
      map: mapOrder.get(str(n.get('map'))) ?? maps.length,
      order: str(n.get('order'), 'a0'),
    });
  }
  loose.sort((a, b) =>
    a.map !== b.map
      ? a.map - b.map
      : a.order < b.order
        ? -1
        : a.order > b.order
          ? 1
          : a.id < b.id
            ? -1
            : 1,
  );
  for (const { n } of loose) {
    n.set('parent', PROJECT);
    n.set('order', next());
    n.delete('side');
  }

  // What stood for a map stands for its centre.
  for (const [, n] of yNodes) {
    const include = n.get('include');
    if (typeof include === 'string' && yMaps.has(include)) {
      const centre = centres.get(include);
      if (centre) n.set('include', centre);
      else n.delete('include');
    }
  }

  for (const map of maps) yMaps.delete(map.id);
}

/** The language of an element's document: its own, or the nearest over it. */
function languageOf(yNodes: Y.Map<YNode>, id: string): string | undefined {
  const seen = new Set<string>();
  for (let at: string | undefined = id; at && !seen.has(at);) {
    seen.add(at);
    const n: YNode | undefined = yNodes.get(at);
    if (!n) return undefined;
    const language = str(record(n.get('document'))?.language).trim();
    if (language) return language;
    at = str(n.get('parent')) || undefined;
  }
  return undefined;
}

/**
 * An abstract or a cover that was written into an element's settings
 * becomes an element under it, first among its children (ADR 0038): the
 * abstract an element of the kind `abstract`, named as documents name it
 * in the language of the document, with the text as paragraphs; the cover
 * an element of the kind `cover`, whose text is the picture as a figure.
 * The settings lose the two. Returns whether anything was changed.
 */
function partsOut(
  yNodes: Y.Map<YNode>,
  word?: (language: string | null | undefined, id: string) => string | null,
): boolean {
  let changed = false;
  for (const [id, n] of [...yNodes.entries()]) {
    if (!holdsParts(n)) continue;
    const document = { ...record(n.get('document')) };
    const abstract = str(document.abstract).trim();
    const cover = record(document.cover);
    const hash = str(cover?.hash).trim();
    delete document.abstract;
    delete document.cover;
    if (Object.keys(document).length) n.set('document', document);
    else n.delete('document');
    changed = true;

    // Before the first child; the cover, where there is one, before the abstract.
    let first: string | null = null;
    for (const [other, m] of yNodes) {
      if (other === id || m.get('parent') !== id) continue;
      const order = str(m.get('order'), 'a0');
      if (first === null || order < first) first = order;
    }
    // The ids are made of the element's and the part's, not drawn at random:
    // every copy of a shared project is migrated by itself, as it is opened,
    // before what the others did has arrived, and two copies that each made
    // an abstract of their own would hold two once they meet. With the same
    // id the two writes are of one element, and one of them is kept.
    const make = (name: string, kind: string, fill: (body: Y.XmlFragment) => void) => {
      const child = new Y.Map<unknown>();
      child.set('parent', id);
      child.set('order', (first = generateKeyBetween(null, first)));
      child.set('kind', kind);
      const title = new Y.XmlFragment();
      const body = new Y.XmlFragment();
      child.set('title', title);
      child.set('body', body);
      yNodes.set(`${id}${kind}`, child);
      fillTitle(title, name);
      fill(body);
    };
    if (abstract)
      make(word?.(languageOf(yNodes, id), 'document-abstract') ?? 'Abstract', 'abstract', (body) =>
        fillBody(body, abstract),
      );
    if (hash)
      make('Cover', 'cover', (body) => {
        const figure = new Y.XmlElement('figure');
        figure.setAttribute('id', `${id}coverfigure`);
        figure.setAttribute('file', hash);
        figure.setAttribute('extension', str(cover?.extension));
        figure.setAttribute('name', '');
        figure.setAttribute('alt', '');
        figure.setAttribute('width', 100 as unknown as string);
        figure.setAttribute('numbered', false as unknown as string);
        body.insert(0, [figure]);
      });
  }
  return changed;
}
