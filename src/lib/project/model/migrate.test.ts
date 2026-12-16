import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { term } from '$lib/i18n';
import { buildDocument } from './document';
import { migrate, needsMigration } from './migrate';
import { Project } from './project.svelte';
import { fillTitle, linemark, paragraph, readBody } from './text';
import { PROJECT } from './types';
import { HELD_IN_THE_PACKAGE_TRIED, HELD_ON_MAIN } from './written-before.fixtures';

/** A document as it was written before ADR 0037: maps with a centre each, elements naming their map. */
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
    // The hand of a map goes, as the hand of the project does (ADR 0040).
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
  /** A project in one tree, with an abstract and a cover said of elements as before ADR 0038. */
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
    expect(q.node(cover)?.kind).toBe('cover');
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
    expect(q.node(abstract)?.kind).toBe('abstract');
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
    expect(q.node(chapterCover)?.kind).toBe('cover');
    expect(q.usedPictures().map((u) => u.hash)).toEqual(['abc123', 'def456']);
    // The document is made of them, as they stand in the tree: the cover, on no page, then the abstract.
    expect(buildDocument(q, book).parts.map((part) => part.kind)).toEqual(['cover', 'abstract']);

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
        .map((id) => q.node(id)?.kind ?? null);
      expect(kinds).toEqual(['cover', 'abstract', null]);
      expect(
        q
          .tree()
          .children.get(chapter)!
          .map((id) => q.node(id)?.kind),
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

/** A project as an earlier version wrote it, from its bytes. */
function written(bytes: string): Project {
  const p = new Project(null);
  Y.applyUpdate(
    p.doc,
    Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0)),
  );
  return p;
}

/** The element of a title. */
const titled = (p: Project, title: string) =>
  [...p.yNodes.keys()].find((id) => p.node(id)?.title === title)!;

describe('document types held as an earlier version held them', () => {
  it('one that comes with the application keeps its reference style, and is to be given its design', () => {
    const p = written(HELD_ON_MAIN);
    expect(needsMigration(p.doc)).toBe(true);
    expect(migrate(p.doc, 'Held before')).toBe(true);
    const top = p.yNodes.get(PROJECT)!;
    const held = top.get('heldType') as Record<string, Record<string, unknown>>;
    expect(Object.keys(held)).toEqual(['type']);
    expect(held.type).toMatchObject({ id: 'mla-9', style: 'modern-language-association' });
    expect('look' in held.type).toBe(false);
    expect(p.node(PROJECT)?.document.template).toBe('mla-9');
    expect(p.node(PROJECT)?.heldType?.type.style).toBe('modern-language-association');
    expect(p.node(PROJECT)?.heldType?.design).toBeUndefined();
    expect(needsMigration(p.doc)).toBe(false);
    expect(migrate(p.doc, 'Held before')).toBe(false);
  });

  it('one of the writer’s own gives way to the type that comes with the application nearest to it', () => {
    const p = written(HELD_ON_MAIN);
    const article = titled(p, 'Article for the journal');
    const essay = titled(p, 'Essay');
    migrate(p.doc, 'Held before');
    // Based on another of the writer's own, which is based on Article.
    // Each with the reference style its type had, which is the document's own now.
    expect(p.node(article)?.document).toMatchObject({ template: 'article', style: 'apa' });
    expect(p.node(essay)?.document).toMatchObject({
      template: 'article',
      style: 'chicago-author-date',
    });
    expect(p.yNodes.get(article)!.has('heldType')).toBe(false);
    expect(p.yNodes.get(essay)!.has('heldType')).toBe(false);
    expect(needsMigration(p.doc)).toBe(false);
  });

  it('the top holding one of the writer’s own, and saying none, says the nearest', () => {
    const p = written(HELD_ON_MAIN);
    const article = titled(p, 'Article for the journal');
    const top = p.yNodes.get(PROJECT)!;
    p.doc.transact(() => {
      top.set('heldType', p.yNodes.get(article)!.get('heldType'));
      top.set('document', { language: 'en' });
    });
    migrate(p.doc, 'Held before');
    expect(p.node(PROJECT)?.document).toEqual({
      language: 'en',
      template: 'article',
      style: 'apa',
    });
    expect(top.has('heldType')).toBe(false);
  });

  it('one of the writer’s own that is said and held nowhere is the one the computer kept says is nearest', () => {
    const p = new Project(null);
    p.begin('Said before');
    const part = p.addChild(PROJECT, { title: 'Part' })!;
    p.transact(() => p.yNodes.get(part)!.set('document', { template: 'thesis-of-mine' }));
    expect(needsMigration(p.doc)).toBe(false);
    const before = { 'thesis-of-mine': { type: 'thesis' } };
    expect(needsMigration(p.doc, before)).toBe(true);
    expect(migrate(p.doc, 'Said before', undefined, undefined, undefined, before)).toBe(true);
    expect(p.node(part)?.document.template).toBe('thesis');
    expect(needsMigration(p.doc, before)).toBe(false);
    // With the reference style the type said, where the document says none.
    const said = p.addChild(PROJECT, { title: 'Said' })!;
    const own = p.addChild(PROJECT, { title: 'Own' })!;
    p.transact(() => {
      p.yNodes.get(said)!.set('document', { template: 'styled' });
      p.yNodes.get(own)!.set('document', { template: 'styled', style: 'mla' });
    });
    migrate(p.doc, 'Said before', undefined, undefined, undefined, {
      styled: { type: 'article', style: 'apa' },
    });
    expect(p.node(said)?.document).toEqual({ template: 'article', style: 'apa' });
    expect(p.node(own)?.document).toEqual({ template: 'article', style: 'mla' });
  });

  it('one held with a design of its pages by a version of the typesetting being made keeps its reference style, and lets the design go', () => {
    const p = written(HELD_IN_THE_PACKAGE_TRIED);
    expect(p.node(PROJECT)?.heldType?.design).toBeDefined();
    expect(needsMigration(p.doc)).toBe(true);
    migrate(p.doc, 'Held in the package tried');
    expect(p.node(PROJECT)?.heldType?.type).toMatchObject({
      id: 'novel',
      style: 'chicago-notes-bibliography',
    });
    expect(p.node(PROJECT)?.heldType?.design).toBeUndefined();
    expect(needsMigration(p.doc)).toBe(false);
  });

  it('converted by two copies of a shared project, each by itself, are the same when they meet', () => {
    const a = written(HELD_ON_MAIN);
    const b = written(HELD_ON_MAIN);
    migrate(a.doc, 'Held before');
    migrate(b.doc, 'Held before');
    Y.applyUpdate(a.doc, Y.encodeStateAsUpdate(b.doc));
    Y.applyUpdate(b.doc, Y.encodeStateAsUpdate(a.doc));
    for (const id of a.yNodes.keys()) {
      expect(a.yNodes.get(id)!.get('heldType')).toEqual(b.yNodes.get(id)!.get('heldType'));
      expect(a.node(id)?.document).toEqual(b.node(id)?.document);
    }
    expect(needsMigration(a.doc)).toBe(false);
  });
});
