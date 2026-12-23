import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { term } from '$lib/i18n';
import { buildDocument } from './document';
import { migrate, needsMigration } from './migrate';
import { Project } from './project.svelte';
import { fillTitle, linemark, paragraph, readBody } from './text';
import { PROJECT } from './types';

/** A document as it was written before a project was one tree: maps with a centre each, elements naming their map. */
function oldDocument() {
  const doc = new Y.Doc();
  const maps = doc.getMap<Y.Map<unknown>>('maps');
  const nodes = doc.getMap<Y.Map<unknown>>('nodes');
  const meta = doc.getMap<unknown>('meta');
  doc.transact(() => {
    meta.set('name', 'Wrath');
    meta.set('language', 'el');
    const map = (
      id: string,
      name: string,
      root: string,
      order: string,
      extra: Record<string, unknown> = {},
    ) => {
      const m = new Y.Map<unknown>();
      m.set('name', name);
      m.set('root', root);
      m.set('order', order);
      for (const [k, v] of Object.entries(extra)) m.set(k, v);
      maps.set(id, m);
    };
    const node = (
      id: string,
      map: string,
      parent: string | null,
      order: string,
      title: string,
      extra: Record<string, unknown> = {},
    ) => {
      const n = new Y.Map<unknown>();
      n.set('map', map);
      n.set('parent', parent);
      n.set('order', order);
      const t = new Y.XmlFragment();
      n.set('title', t);
      n.set('body', new Y.XmlFragment());
      for (const [k, v] of Object.entries(extra)) n.set(k, v);
      nodes.set(id, n);
      fillTitle(t, title);
    };
    map('m2', 'Second', 'c2', 'a1', { document: { style: 'apa' }, timeline: { axis: 'units' } });
    map('m1', 'First', 'c1', 'a0', {
      document: { title: 'The First' },
      hand: { pinned: ['quote'] },
    });
    node('c1', 'm1', null, 'a0', 'First', { pos: { x: 0, y: 0 } });
    node('a', 'm1', 'c1', 'a0', 'A');
    node('b', 'm1', 'c1', 'a1', 'B', { include: 'm2' });
    node('l1', 'm1', null, 'a1', 'Loose one', { pos: { x: 300, y: 10 }, side: 'left' });
    node('c2', 'm2', null, 'a0', '');
    node('l2', 'm2', 'gone', 'a0', 'Loose two');
    node('x', 'm2', 'c2', 'a0', 'X', { include: 'm1' });
  });
  return doc;
}

describe('a project brought into one tree', () => {
  it('a new document gets the project element, named', () => {
    const doc = new Y.Doc();
    expect(needsMigration(doc)).toBe(true);
    expect(migrate(doc, 'Wrath')).toBe(true);
    expect(needsMigration(doc)).toBe(false);
    const p = new Project(null);
    Y.applyUpdate(p.doc, Y.encodeStateAsUpdate(doc));
    expect(p.node(PROJECT)?.title).toBe('Wrath');
    expect(p.tree().sequence).toEqual([PROJECT]);
    // Done, it is done.
    expect(migrate(doc, 'Other')).toBe(false);
  });

  it('a new document is the writer’s own, as their details in the settings say; one written before is not', () => {
    const author = { name: 'Anna Lind', affiliation: 'Oslo', orcid: '0000-0002-1825-0097' };
    const doc = new Y.Doc();
    expect(migrate(doc, 'Wrath', undefined, undefined, author)).toBe(true);
    const p = new Project(null);
    Y.applyUpdate(p.doc, Y.encodeStateAsUpdate(doc));
    expect(p.node(PROJECT)?.document.contributors).toEqual([{ ...author, role: 'author' }]);
    // Written before, as maps: whoever wrote it, it is not made the writer's.
    const old = oldDocument();
    migrate(old, 'ignored', undefined, undefined, author);
    const q = new Project(null);
    Y.applyUpdate(q.doc, Y.encodeStateAsUpdate(old));
    expect(q.node(PROJECT)?.document.contributors).toBeUndefined();
    // Without a name, nobody.
    const unnamed = new Y.Doc();
    migrate(unnamed, 'Wrath', undefined, undefined, { name: ' ' });
    const r = new Project(null);
    Y.applyUpdate(r.doc, Y.encodeStateAsUpdate(unnamed));
    expect(r.node(PROJECT)?.document.contributors).toBeUndefined();
  });

  it('how a document was made to look is let go, but for its reference style and that it was anonymized', () => {
    const doc = new Y.Doc();
    migrate(doc, 'Wrath');
    const nodes = doc.getMap<Y.Map<unknown>>('nodes');
    const child = (id: string, document: unknown) => {
      const n = new Y.Map<unknown>();
      n.set('parent', PROJECT);
      n.set('order', `a${id}`);
      n.set('title', new Y.XmlFragment());
      n.set('body', new Y.XmlFragment());
      n.set('document', document);
      nodes.set(id, n);
    };
    doc.transact(() => {
      child('1', { look: { title: { anonymous: true } } });
      child('2', {
        look: { title: { anonymous: false, size: 20 }, font: { size: 11 } },
        date: 'May',
      });
      child('3', { look: { title: { anonymous: true } }, anonymous: false });
      child('4', { look: { style: 'apa' } });
      child('5', { look: { style: 'apa' }, style: 'mla' });
    });
    expect(needsMigration(doc)).toBe(true);
    // Every copy writes the same.
    const other = new Y.Doc();
    Y.applyUpdate(other, Y.encodeStateAsUpdate(doc));
    for (const copy of [doc, other]) {
      expect(migrate(copy, 'Wrath')).toBe(true);
      expect(needsMigration(copy)).toBe(false);
      const said = (id: string) =>
        copy.getMap<Y.Map<unknown>>('nodes').get(id)!.get('document') as unknown;
      expect(said('1')).toEqual({ anonymous: true });
      expect(said('2')).toEqual({ date: 'May' });
      // What the document says itself stands.
      expect(said('3')).toEqual({ anonymous: false });
      expect(said('4')).toEqual({ style: 'apa' });
      expect(said('5')).toEqual({ style: 'mla' });
    }
  });

  it('the authors of a document become its contributors in the role of author, once', () => {
    const doc = new Y.Doc();
    migrate(doc, 'Wrath');
    const nodes = doc.getMap<Y.Map<unknown>>('nodes');
    const chapter = new Y.Map<unknown>();
    doc.transact(() => {
      nodes.get(PROJECT)!.set('document', {
        language: 'nb',
        authors: [{ name: 'Anna Lind', affiliation: 'Oslo' }, { name: 'Per Berg' }],
      });
      chapter.set('parent', PROJECT);
      chapter.set('order', 'a1');
      chapter.set('title', new Y.XmlFragment());
      chapter.set('body', new Y.XmlFragment());
      // Contributors said already: they hold, and the authors go.
      chapter.set('document', {
        authors: [{ name: 'Old' }],
        contributors: [{ name: 'Eva Holm', role: 'translator' }],
      });
      nodes.set('chapter', chapter);
    });
    expect(needsMigration(doc)).toBe(true);
    expect(migrate(doc, 'Wrath')).toBe(true);
    expect(needsMigration(doc)).toBe(false);
    const p = new Project(null);
    Y.applyUpdate(p.doc, Y.encodeStateAsUpdate(doc));
    expect(p.node(PROJECT)?.document).toEqual({
      language: 'nb',
      contributors: [
        { name: 'Anna Lind', affiliation: 'Oslo', role: 'author' },
        { name: 'Per Berg', role: 'author' },
      ],
    });
    expect(p.node('chapter')?.document).toEqual({
      contributors: [{ name: 'Eva Holm', role: 'translator' }],
    });
    // Done, it is done.
    expect(migrate(doc, 'Wrath')).toBe(false);
  });

  it('maps become children of the project, in order, with their settings; loose elements after them', () => {
    const doc = oldDocument();
    expect(migrate(doc, 'ignored')).toBe(true);
    expect(doc.getMap('maps').size).toBe(0);
    expect(doc.getMap('meta').get('language')).toBeUndefined();
    // The hand of a map goes, as the hand of the project does.
    expect(doc.getMap('meta').get('hand')).toBeUndefined();

    const p = new Project(null);
    p.load(Y.encodeStateAsUpdate(doc), []);
    expect(p.name).toBe('Wrath');
    expect(p.language).toBe('el');
    const tree = p.tree();
    expect(tree.children.get(PROJECT)).toEqual(['c1', 'c2', 'l1', 'l2']);
    expect(tree.children.get('c1')).toEqual(['a', 'b']);
    expect(tree.children.get('c2')).toEqual(['x']);
    // The centre of a map keeps its name, or is named as the map where it had none.
    expect(p.node('c1')?.title).toBe('First');
    expect(p.node('c2')?.title).toBe('Second');
    // What was said of the map is said of its centre.
    expect(p.node('c1')?.document).toEqual({ title: 'The First' });
    expect(p.node('c2')?.document).toEqual({ style: 'apa' });
    expect(p.node('c2')?.timeline).toEqual({ axis: 'units' });
    // Folded where they stand under the project, when they hold anything.
    expect(p.node('c1')?.collapsed).toBe(true);
    expect(p.node('l1')?.collapsed).toBe(false);
    // What stood for a map stands for its centre.
    expect(p.node('b')?.include).toBe('c2');
    expect(p.node('x')?.include).toBe('c1');
    // Loose elements keep where they stood.
    expect(p.node('l1')?.pos).toEqual({ x: 300, y: 10 });
    expect(needsMigration(p.doc)).toBe(false);
  });

  it('is done by the project when it begins, once, outside undo', () => {
    const p = new Project(null);
    p.load(Y.encodeStateAsUpdate(oldDocument()), []);
    // Loaded as it was: read with the root made up, nothing written.
    expect(needsMigration(p.doc)).toBe(true);
    expect(p.begin('Wrath')).toBe(true);
    expect(p.begin('Wrath')).toBe(false);
    expect(p.canUndo).toBe(false);
    expect(p.tree().children.get(PROJECT)).toEqual(['c1', 'c2', 'l1', 'l2']);
    expect(p.name).toBe('Wrath');
  });
});

describe('an abstract or a cover in the settings of an element', () => {
  /** A project in one tree, with an abstract and a cover said of elements as before the parts of a document had ids. */
  function withParts() {
    const p = new Project(null);
    p.begin('Wrath');
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const chapter = p.addChild(book, { title: 'Chapter', body: 'Text.' })!;
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    p.addChild(article, { title: 'Argument' });
    // Written straight into the document, as the settings were kept then.
    p.transact(() => {
      p.yNodes.get(book)!.set('document', {
        title: 'The book',
        language: 'nb',
        abstract: 'Kort sagt.\n\nOg litt til.',
        cover: { hash: 'abc123', extension: 'png' },
      });
      p.yNodes.get(article)!.set('document', { abstract: 'In short.' });
      p.yNodes.get(chapter)!.set('document', { cover: { hash: 'def456', extension: 'jpg' } });
    });
    return { p, book, chapter, article };
  }

  it('is seen, and becomes an element under it, first among its children, outside undo', () => {
    const { p, book, chapter, article } = withParts();
    expect(needsMigration(p.doc)).toBe(true);
    const doc = new Y.Doc();
    Y.applyUpdate(doc, Y.encodeStateAsUpdate(p.doc));
    expect(migrate(doc, 'Wrath', undefined, term)).toBe(true);
    expect(needsMigration(doc)).toBe(false);

    const q = new Project(null);
    q.load(Y.encodeStateAsUpdate(doc), []);
    // The settings lose the two, and keep the rest.
    expect(q.node(book)?.document).toEqual({ title: 'The book', language: 'nb' });
    expect(q.node(article)?.document).toEqual({});
    expect(q.node(chapter)?.document).toEqual({});

    // The cover first, the abstract after it, then what was there.
    const [cover, abstract, ...rest] = q.tree().children.get(book)!;
    expect(rest).toEqual([chapter]);
    expect(q.node(cover)?.title).toBe('Cover');
    expect(q.node(cover)?.as).toBe('cover');
    expect(q.node(cover)?.set).toEqual([
      expect.objectContaining({
        kind: 'figure',
        file: 'abc123',
        extension: 'png',
        label: '',
      }),
    ]);
    // Named as documents name it, in the language of the document.
    expect(q.node(abstract)?.title).toBe('Sammendrag');
    expect(q.node(abstract)?.as).toBe('abstract');
    expect(q.blocksOf(abstract)).toEqual([
      paragraph([{ kind: 'text', text: 'Kort sagt.', marks: {} }]),
      paragraph([{ kind: 'text', text: 'Og litt til.', marks: {} }]),
    ]);
    // In English where the document says no language.
    const [articleAbstract, argument] = q.tree().children.get(article)!;
    expect(q.node(articleAbstract)?.title).toBe('Abstract');
    expect(q.node(argument)?.title).toBe('Argument');
    // A cover without an abstract.
    const [chapterCover] = q.tree().children.get(chapter)!;
    expect(q.node(chapterCover)?.as).toBe('cover');
    expect(q.usedPictures().map((u) => u.hash)).toEqual(['abc123', 'def456']);
    // The document is made of them, as they stand in the tree: the cover, on no page, then the abstract.
    expect(buildDocument(q, book).parts.map((part) => part.as)).toEqual(['cover', 'abstract']);

    // By the project when it begins, outside undo.
    const r = new Project(null);
    r.load(Y.encodeStateAsUpdate(p.doc), []);
    expect(r.begin('Wrath')).toBe(true);
    expect(r.canUndo).toBe(false);
    expect(r.begin('Wrath')).toBe(false);
    expect(r.tree().children.get(book)).toHaveLength(3);
  });

  it('made by two copies of a shared project, each by itself, is one element when they meet', () => {
    const { p, book, chapter } = withParts();
    const copies = [new Y.Doc(), new Y.Doc()];
    for (const doc of copies) {
      Y.applyUpdate(doc, Y.encodeStateAsUpdate(p.doc));
      migrate(doc, 'Wrath', undefined, term);
    }
    Y.applyUpdate(copies[0], Y.encodeStateAsUpdate(copies[1]));
    Y.applyUpdate(copies[1], Y.encodeStateAsUpdate(copies[0]));
    for (const doc of copies) {
      const q = new Project(null);
      q.load(Y.encodeStateAsUpdate(doc), []);
      const kinds = q
        .tree()
        .children.get(book)!
        .map((id) => q.node(id)?.as ?? null);
      expect(kinds).toEqual(['cover', 'abstract', null]);
      expect(
        q
          .tree()
          .children.get(chapter)!
          .map((id) => q.node(id)?.as),
      ).toEqual(['cover']);
      expect(q.blocksOf(q.tree().children.get(book)![1])).toHaveLength(2);
    }
  });

  it('an abstract of blank words, or a cover without a picture, only goes', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    p.transact(() => {
      p.yNodes.get(book)!.set('document', { abstract: '  ', cover: {}, title: 'T' });
    });
    expect(needsMigration(p.doc)).toBe(true);
    expect(migrate(p.doc, 'Wrath')).toBe(true);
    expect(p.node(book)?.document).toEqual({ title: 'T' });
    expect(p.tree().children.get(book) ?? []).toEqual([]);
    expect(needsMigration(p.doc)).toBe(false);
  });
});

describe('texts written in a shape of before', () => {
  it('are left as they are, and read without falling over', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    p.transact(() => {
      const body = p.fragment(a, 'body')!;
      body.delete(0, body.length);
      const passage = new Y.XmlElement('passage');
      passage.setAttribute('family', 'verse');
      const line = new Y.XmlElement('paragraph');
      line.setAttribute('kind', 'line');
      line.setAttribute('number', '45');
      line.insert(0, [new Y.XmlText('If only')]);
      passage.insert(0, [line]);
      body.insert(0, [passage]);
    });
    expect(needsMigration(p.doc)).toBe(false);
    expect(migrate(p.doc, 'Wrath')).toBe(false);
    const body = p.fragment(a, 'body')!;
    expect((body.get(0) as Y.XmlElement).nodeName).toBe('passage');
    expect(readBody(body)).toEqual([
      paragraph([linemark({ number: '45' }), { kind: 'text', text: 'If only', marks: {} }], 'line'),
    ]);
  });
});

describe('what elements were by their kinds', () => {
  /** A document as an earlier version wrote it: kinds of the catalogue and labels that said what is printed. */
  function before() {
    const p = new Project(null);
    p.begin('The sea');
    p.setDocument(PROJECT, { language: 'nb' });
    p.holdType(PROJECT, {
      type: { id: 'book', name: 'Book' } as never,
      design: { divisions: ['part', { name: 'chapter' }, 'section'] } as never,
    });
    const make = (title: string, kind?: string) => {
      const id = p.addChild(PROJECT, { title })!;
      if (kind) p.yNodes.get(id)!.set('kind', kind);
      return id;
    };
    const label = (name: string, basedOn?: string) => {
      const id = p.createKind({ name, colour: 'teal', template: '' })!;
      if (basedOn) p.yKinds.get(id)!.set('basedOn', basedOn);
      return id;
    };
    const note = label("Author's note", 'front-section');
    const kapittel = label('KAPITTEL');
    const character = label('Character');
    const ids = {
      appendix: make('Winds by name', 'appendix'),
      blurb: make('Read it', 'blurb'),
      note: make('A word first', note),
      chapter: make('Introduction', kapittel),
      said: make('Already said', kapittel),
      person: make('Achilles', character),
    };
    p.yNodes.get(ids.said)!.set('as', 'part');
    p.doc.getMap('meta').delete('labelsAs');
    return { p, ids, labels: { note, kapittel, character } };
  }

  it('is what they are set as, once, and the labels stay and print nothing', () => {
    const { p, ids, labels } = before();
    expect(needsMigration(p.doc)).toBe(true);
    p.doc.transact(() => migrate(p.doc, 'The sea', 'en', term));
    const of = (id: string) => ({ as: p.node(id)?.as, kind: p.node(id)?.kind });
    // A part of the catalogue was no label: it is what the element is set as.
    expect(of(ids.appendix)).toEqual({ as: 'appendix', kind: null });
    // A part that is no more: an ordinary element, its text as it was.
    expect(of(ids.blurb)).toEqual({ as: null, kind: null });
    // A label based on a part: set as that part, and the label stays.
    expect(of(ids.note)).toEqual({ as: 'front-section', kind: labels.note });
    expect(p.yKinds.get(labels.note)!.has('basedOn')).toBe(false);
    // A label by the name of a level of the type, in any case and language: that level.
    expect(of(ids.chapter)).toEqual({ as: 'chapter', kind: labels.kapittel });
    // What was set already stays, and a label of the writer's own is nothing more.
    expect(of(ids.said)).toEqual({ as: 'part', kind: labels.kapittel });
    expect(of(ids.person)).toEqual({ as: null, kind: labels.character });
    expect(needsMigration(p.doc)).toBe(false);
    // Once: taken back as it stands, it is not set again.
    p.setAs([ids.chapter], null);
    expect(migrate(p.doc, 'The sea', 'en', term)).toBe(false);
    expect(p.node(ids.chapter)?.as).toBeNull();
  });
});
