import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Template } from '$lib/api/templates';
import { designOfType, typeOf } from '$lib/document/typed';
import { writeBody } from './blocks';
import { buildDocument } from './document';
import { kindsAt, kindsOn, ordinaryKindAt } from './document-kinds';
import { Project } from './project.svelte';
import { paragraph } from './text';
import { PROJECT } from './types';

const aside = () => paragraph([{ kind: 'text', text: 'to myself', marks: {} }], 'aside');

/** A project with an element of its own document, and one that is typeset by itself, each with a paragraph of the kind *aside*. */
function project() {
  const p = new Project(null);
  p.begin('Wrath');
  const [one, chapter] = ['One', 'Chapter'].map((title) => p.addChild(PROJECT, { title })!);
  p.setDocument(chapter, { template: 'article' });
  for (const id of [one, chapter])
    p.transact(() => writeBody(p.fragment(id, 'body')!, [aside(), paragraph([])]));
  return { p, one, chapter };
}

/** A type whose design says some of its kinds. */
const typed = (id: string, design: Record<string, unknown>) => ({
  type: {
    id,
    name: id,
    kinds: [],
    passageKinds: [],
    contents: [],
    outputs: [],
  } as unknown as Template,
  design,
});

describe('the kinds of a document', () => {
  it('are those that its design says a name of, and its texts are read by them, and no other text of the project', () => {
    const { p, one, chapter } = project();
    const stamp = p.stampOf(chapter);
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([2, 2]);

    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside', 'kinds/aside/printed': false });
    const said = { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: '', printed: false };
    expect([kindsAt(p, one), kindsAt(p, chapter)]).toEqual([[said], []]);
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([0, 2]);
    expect(p.stampOf(chapter)).toBe(stamp);
    // What is written after that is read so too, and so is all of it in a copy.
    p.transact(() => writeBody(p.fragment(one, 'body')!, [aside(), aside()]));
    const copy = new Project(null);
    copy.load(Y.encodeStateAsUpdate(p.doc), []);
    for (const of of [p, copy])
      expect([of.node(one)!.words, of.node(chapter)!.words]).toEqual([0, 2]);
    // It is asked of the document handed over, and of what is done in a text.
    const kinds = [PROJECT, chapter].map((id) => buildDocument(p, id).kinds);
    expect(kinds).toEqual([[said], []]);
    const place = (element: string) => ({ element, steps: [{ block: 0 }], at: 0 });
    expect([p.takesPlace(place(one)), p.takesPlace(place(chapter))]).toEqual([false, true]);

    // An element that comes to be in another document brings its kinds along, and is read by the kinds of that.
    p.move([one], chapter);
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([0, 0]);
    p.sayDesign(chapter, { 'kinds/aside/printed': true });
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([4, 2]);
    p.setDocument(chapter, { template: undefined });
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([0, 0]);
    // One whose name is let go is not there, whatever else is said of it.
    p.sayDesign(PROJECT, { 'kinds/aside/name': null });
    expect(kindsAt(p, one)).toEqual([]);
    expect(p.node(one)!.words).toBe(4);
  });

  it('have of a kind of the writer’s own what the design of that document says of it, and its name from the project', () => {
    const { p, one, chapter } = project();
    const id = p.createPassageKind({ name: 'Aside', family: 'paragraph', basedOn: '' })!;
    for (const element of [one, chapter])
      p.transact(() =>
        writeBody(p.fragment(element, 'body')!, [{ ...aside(), name: id }, paragraph([])]),
      );
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([2, 2]);
    p.sayDesign(PROJECT, { [`kinds/${id}/printed`]: false });
    expect(kindsAt(p, one)).toMatchObject([
      { id, name: 'Aside', family: 'paragraph', basedOn: '', printed: false },
    ]);
    // Not printed in the one document, and as it was in the other, which says nothing of it.
    expect(kindsAt(p, chapter)).toBe(p.passageKinds);
    expect([p.node(one)!.words, p.node(chapter)!.words]).toEqual([0, 2]);
  });

  it('come from the type that it holds, with what the document says otherwise, and then from the writer’s own', () => {
    const { p, one, chapter } = project();
    const letter = p.createPassageKind({ name: 'Letter', family: 'paragraph', basedOn: 'aside' })!;
    // Where no design says any they are the writer's own, the very list.
    expect(kindsAt(p, chapter)).toBe(p.passageKinds);
    expect([kindsAt(null, one), ordinaryKindAt(null, one)]).toEqual([[], 'text']);

    const design = {
      ordinary: 'speech',
      kinds: {
        aside: { name: 'Aside', printed: false, menu: true, wordsMenu: false },
        ship: { name: 'Ship', wordsMenu: true, basedOn: 'title', asWritten: true },
        quote: { menu: true },
      },
    };
    p.holdType(chapter, typed('article', design), true);
    p.sayDesign(chapter, { 'kinds/aside/basedOn': 'quote', [`kinds/${letter}/menu`]: true });
    expect(kindsAt(p, chapter)).toEqual([
      { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: 'quote', printed: false },
      {
        id: 'ship',
        name: 'Ship',
        family: 'words',
        basedOn: 'title',
        asWritten: true,
      },
      p.passageKinds[0],
    ]);
    expect(p.node(chapter)!.words).toBe(0);
    // The ordinary one is a kind that the document has: *speech* it has not.
    expect(ordinaryKindAt(p, chapter)).toBe('text');
    p.sayDesign(chapter, { ordinary: 'aside' });
    expect([ordinaryKindAt(p, chapter), ordinaryKindAt(p, one)]).toEqual(['aside', 'text']);
    expect(kindsAt(p, chapter)[0]).toMatchObject({ id: 'aside', ordinary: true });
    p.sayDesign(chapter, { ordinary: null, [`kinds/${letter}/name`]: 'Epistle' });
    expect(ordinaryKindAt(p, chapter)).toBe('text');
    // Of one that both have, the design's holds.
    expect(kindsAt(p, chapter).filter(({ id }) => id === letter)).toMatchObject([
      { name: 'Epistle' },
    ]);
    // What it holds is not read while it says that it is of another type.
    p.setDocument(chapter, { template: 'letter' });
    expect(kindsAt(p, chapter).map(({ id }) => id)).toEqual([letter]);
  });

  it('are of words alone where they stand in the menu of those and not in that of paragraphs', () => {
    const { p, one } = project();
    const cry = p.createPassageKind({ name: 'Cry', family: 'words', basedOn: '' })!;
    p.sayDesign(PROJECT, { 'kinds/foreign/name': 'Foreign', 'kinds/foreign/wordsMenu': true });
    const families = () =>
      ['foreign', cry].map((id) => kindsAt(p, one).find((k) => k.id === id)?.family);
    expect(families()).toEqual(['words', 'words']);
    p.sayDesign(PROJECT, { 'kinds/foreign/menu': true, [`kinds/${cry}/menu`]: true });
    expect(families()).toEqual(['paragraph', 'paragraph']);
    p.sayDesign(PROJECT, { 'kinds/foreign/menu': false, [`kinds/${cry}/menu`]: undefined });
    expect(families()).toEqual(['words', 'words']);
  });

  it('are those that a type which comes with Glaukopis brings, once the document is given it', () => {
    const { p, one, chapter } = project();
    const given = (at: string, id: string) => {
      p.setDocument(at, { template: id });
      p.holdType(at, { type: typeOf(id), design: designOfType(id) }, true);
    };
    given(PROJECT, 'novel');
    given(chapter, 'play');
    const has = (element: string, family: string) =>
      kindsAt(p, element).flatMap((kind) => (kind.family === family ? [kind.id] : []));
    const ofNovel = ['text', 'quote', 'epigraph', 'attribution', 'break', 'draft'];
    expect([has(one, 'paragraph'), has(one, 'words')]).toEqual([ofNovel, ['foreign', 'title']]);
    const unprinted = kindsAt(p, one).filter(({ printed }) => printed === false);
    expect(unprinted.map(({ id }) => id)).toEqual(['draft']);
    // Those that stand in both menus are of paragraphs.
    const ofPlay = ['text', 'line', 'speaker', 'direction', 'draft'];
    expect([has(chapter, 'paragraph'), has(chapter, 'words')]).toEqual([ofPlay, []]);
    expect(ordinaryKindAt(p, one)).toBe('text');
  });

  it('are on the pages of a document its own, and after them those that only the documents within it have which a text is of', () => {
    const { p, one, chapter } = project();
    const poem = p.addChild(chapter, { title: 'Poem' })!;
    const line = p.addChild(poem, { title: 'Line' })!;
    p.setDocument(poem, { template: 'poems' });
    const say = (at: string, id: string, name: string) =>
      p.sayDesign(at, { [`kinds/${id}/name`]: name });
    const on = (at: string, element: string) => kindsOn(p, at, element).map(({ name }) => name);
    say(PROJECT, 'quote', 'Quotation');
    // Where nothing is lacking it is the very list of the document.
    expect(kindsOn(p, PROJECT, line)).toBe(kindsAt(p, PROJECT));
    say(chapter, 'quote', 'Quote');
    say(chapter, 'aside', 'Aside');
    say(chapter, 'line', 'Line');
    say(poem, 'line', 'Verse');
    expect(on(PROJECT, one)).toEqual(['Quotation']);
    expect(on(PROJECT, chapter)).toEqual(['Quotation', 'Aside', 'Line']);
    // Of several the innermost says it.
    expect(on(PROJECT, line)).toEqual(['Quotation', 'Verse', 'Aside']);
    expect(on(chapter, line)).toEqual(['Aside', 'Line', 'Quote']);
    expect(kindsOn(p, poem, line)).toBe(kindsAt(p, poem));
    // It is one list for as long as those that it is made of are.
    const kinds = kindsOn(p, PROJECT, line);
    p.sayDesign(poem, { 'styles/line/size': 9 });
    p.transact(() => writeBody(p.fragment(line, 'body')!, [aside()]));
    expect(kindsOn(p, PROJECT, poem)).toBe(kinds);
    say(chapter, 'aside', 'Remark');
    expect(on(PROJECT, line)).toEqual(['Quotation', 'Verse', 'Remark']);
    // Where a box shows one that is typeset by itself, its own are all there are.
    p.sayDesign(PROJECT, { 'pages/text/boxes/small/carries': { element: chapter } });
    expect(kindsOn(p, PROJECT, line)).toBe(kindsAt(p, chapter));
    expect(on(PROJECT, one)).toEqual(['Quotation']);
  });

  it('are one list for as long as what they are made of is the same', () => {
    const { p, one, chapter } = project();
    p.sayDesign(PROJECT, { 'kinds/aside/name': 'Aside' });
    const kinds = kindsAt(p, one);
    p.sayDesign(PROJECT, { 'styles/text/size': 12 });
    p.sayDesign(chapter, { 'kinds/aside/name': 'Remark' });
    p.transact(() => writeBody(p.fragment(one, 'body')!, [aside()]));
    p.addChild(one, { title: 'Under it' });
    expect(kindsAt(p, one)).toBe(kinds);
    expect(kindsAt(p, PROJECT)).toBe(kinds);

    p.sayDesign(PROJECT, { 'kinds/aside/printed': false });
    const said = kindsAt(p, one);
    expect(said).not.toBe(kinds);
    p.createPassageKind({ name: 'Letter', family: 'paragraph', basedOn: '' });
    expect(kindsAt(p, one).map(({ name }) => name)).toEqual(['Aside', 'Letter']);
    // What is taken back by an undo is said no more.
    p.checkpoint();
    p.sayDesign(PROJECT, { 'kinds/aside/basedOn': 'quote' });
    p.undo();
    expect(kindsAt(p, one)[0].basedOn).toBe('');
  });
});
