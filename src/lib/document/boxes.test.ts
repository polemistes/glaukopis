import { describe, expect, it } from 'vitest';
import type { Design } from '$lib/api/pages';
import type { ElementOfType, Template } from '$lib/api/templates';
import type { Block, Inline } from '$lib/api/text';
import { makePortable, portable } from '$lib/projects/portable';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { buildDocument, leanDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { fillBody, inlineText } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { newForBox, newTextsIn, PAGE_NUMBER, placeForNew, takeBrought } from './boxes';
import { NewTexts } from './new-texts.svelte';
import { designAt } from './designs';

const para = (...content: Inline[]): Block => ({
  kind: 'paragraph',
  name: 'text',
  indent: 0,
  content,
});
const field = (says: 'title' | 'page' | 'author'): Inline => ({ kind: 'field', says });
const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });

const TITLE: ElementOfType = { id: 'title', name: '@title', blocks: [para(field('title'))] };
const NUMBER: ElementOfType = { id: 'page-number', name: '@page-number', blocks: [...PAGE_NUMBER] };

/** A type whose boxes show the elements of some names, each in a box of that name. */
const held = (
  id: string,
  elements: ElementOfType[],
  shown = elements.map((e) => e.id),
): HeldType => ({
  type: {
    id,
    name: id,
    group: 'own',
    description: '',
    contents: [],
    kinds: [],
    passageKinds: [],
    requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
    outputs: [],
    elements,
  } as Template,
  design: {
    pages: {
      text: {
        boxes: Object.fromEntries(
          shown.map((id) => [id, { carries: { element: id }, same: true }]),
        ),
      },
    },
  } as unknown as Design,
});

function book(language = 'en-GB') {
  const p = new Project(null);
  p.begin('The sea');
  p.setLanguage(language);
  const one = p.addChild(PROJECT, { title: 'One', body: 'It rises.' })!;
  return { p, one };
}

/** Has an element be of a type, as choosing it does. */
function choose(p: Project, type: HeldType, at = PROJECT) {
  const was = p.node(at)?.heldType;
  p.checkpoint();
  p.transact(() => {
    p.setDocument(at, { template: type.type.id });
    p.holdType(at, type, true);
    takeBrought(p, at, type, was);
  });
  p.checkpoint();
}

/** The names of what stands under an element, with what is under each. */
const under = (p: Project, id = PROJECT): unknown[] =>
  (p.tree().children.get(id) ?? []).map((child) => {
    const more = under(p, child);
    const name = p.node(child)!.title;
    return more.length ? [name, more] : name;
  });
const boxed = (p: Project, name: string, at = PROJECT) => p.givenIn(at).get(name)!;

describe('what a document type brings', () => {
  it('is made under one element that is called as the type, last, only in boxes and folded, in the language of the document, and one undo takes it back', () => {
    const { p } = book('nb');
    choose(p, held('novel', [TITLE, NUMBER]));
    expect(under(p)).toEqual(['One', ['novel', ['Tittel', 'Sidetall']]]);
    const holds = p.ofTypeIn(PROJECT)!;
    expect(p.node(holds)).toMatchObject({ onlyInBoxes: true, ofType: true, collapsed: true });
    expect([p.node(holds)!.given, p.node(PROJECT)!.newTextsIn]).toEqual([null, null]);
    expect(p.blocksOf(boxed(p, 'title'))).toMatchObject([{ content: [{ says: 'title' }] }]);
    // What is added after it, or moved there, stands before it.
    p.addChild(PROJECT, { title: 'Two' });
    p.copy([p.tree().children.get(PROJECT)![0]], PROJECT);
    p.move([p.tree().children.get(PROJECT)![0]], PROJECT);
    expect(under(p)).toEqual(['Two', 'One', 'One', ['novel', ['Tittel', 'Sidetall']]]);
    p.undo();
    p.undo();
    expect(under(p)).toEqual(['One']);
  });

  it('is only what the design names, with the options that were taken', () => {
    const { p } = book();
    choose(p, held('novel', [TITLE, NUMBER], ['page-number']));
    expect(under(p)).toEqual(['One', ['novel', ['Page number']]]);
    // Another option, and then the first again.
    choose(p, held('novel', [TITLE, NUMBER], ['title']));
    expect(under(p)).toEqual(['One', ['novel', ['Title']]]);
    // With nothing left in it, it goes; and a type that brings nothing makes none.
    choose(p, held('novel', [TITLE, NUMBER], []));
    expect(under(p)).toEqual(['One']);
    choose(p, held('plain', []));
    expect(under(p)).toEqual(['One']);
  });

  it('goes with that element when another type is chosen, but for what the writer has written in, which is the writer’s own', () => {
    const { p } = book();
    choose(p, held('novel', [TITLE, NUMBER]));
    const [title, number] = [boxed(p, 'title'), boxed(p, 'page-number')];
    const holds = p.ofTypeIn(PROJECT)!;
    p.setTitle(holds, 'Heads and feet');
    p.transact(() => fillBody(p.fragment(title, 'body')!, 'My sea'));
    const made = p.addChild(holds, { title: 'An owl', body: 'Hoot.' })!;
    choose(p, held('article', [TITLE, NUMBER]));
    // What the new one brings is made anew, under an element of its own.
    expect(under(p)).toEqual([
      'One',
      ['Loose elements', ['Title', 'An owl']],
      ['article', ['Title', 'Page number']],
    ]);
    expect([holds, number].map((id) => p.node(id))).toEqual([undefined, undefined]);
    expect(boxed(p, 'title')).not.toBe(title);
    expect(p.node(title)).toMatchObject({ title: 'Title', given: null });
    p.undo();
    expect(under(p)).toEqual(['One', ['Heads and feet', ['Title', 'Page number', 'An owl']]]);
    p.redo();
    choose(p, held('plain', []));
    expect(under(p)).toEqual(['One', ['Loose elements', ['Title', 'An owl']]]);
    expect(p.node(made)).toBeDefined();
  });

  it('stays with that element where something is written in it, which is an ordinary one from then on', () => {
    const { p } = book();
    choose(p, held('novel', [TITLE]));
    const holds = p.ofTypeIn(PROJECT)!;
    p.transact(() => fillBody(p.fragment(holds, 'body')!, 'What stands at the head.'));
    choose(p, held('article', [NUMBER]));
    expect(under(p)).toEqual(['One', ['Loose elements', ['novel']], ['article', ['Page number']]]);
    expect(p.node(holds)).toMatchObject({ ofType: false, onlyInBoxes: true });
  });

  it('is made anew where it was deleted, or an element was taken out of it, once the type is chosen again', () => {
    const { p } = book();
    const type = held('novel', [TITLE, NUMBER]);
    choose(p, type);
    p.remove([p.ofTypeIn(PROJECT)!]);
    // The type and its pages stay, and its boxes show nothing.
    expect([buildDocument(p, PROJECT).boxed, p.node(PROJECT)!.heldType!.type.id]).toEqual([
      undefined,
      'novel',
    ]);
    choose(p, type);
    expect(under(p)).toEqual(['One', ['novel', ['Title', 'Page number']]]);
    const title = boxed(p, 'title');
    p.move([title], PROJECT, 0);
    expect(p.givenIn(PROJECT).has('title')).toBe(false);
    choose(p, type);
    expect(under(p)).toEqual(['Title', 'One', ['novel', ['Page number', 'Title']]]);
  });

  it('stays where the writer has put something under it, or a box drawn by hand shows it', () => {
    const { p, one } = book();
    choose(p, held('novel', [TITLE, NUMBER]));
    const [title, number] = [boxed(p, 'title'), boxed(p, 'page-number')];
    p.addChild(title, { title: 'More' });
    p.adjust(one, { on: 'box', box: 'b1', drawn: true, said: { carries: { element: number } } });
    choose(p, held('plain', []));
    expect(p.node(title)).toBeDefined();
    expect(p.node(number)).toBeDefined();
  });

  it('stays where another box shows it too, though an option that had it is turned off', () => {
    const { p } = book();
    choose(p, held('novel', [TITLE, NUMBER]));
    const title = boxed(p, 'title');
    p.sayDesign(PROJECT, { 'pages/text/boxes/b1/carries': { element: title } });
    choose(p, held('novel', [TITLE, NUMBER], ['page-number']));
    expect(boxed(p, 'title')).toBe(title);
    // With another type what was said of the pages goes, and it with that.
    p.letDesignGo(PROJECT);
    choose(p, held('plain', []));
    expect(p.node(title)).toBeUndefined();
  });

  it('is given where a document lacked its type, by no step of undo, and once', () => {
    const { p } = book();
    const type = held('novel', [TITLE]);
    p.checkpoint();
    p.holdType(PROJECT, type);
    takeBrought(p, PROJECT, type, null, { origin: 'type-held' });
    takeBrought(p, PROJECT, type, null, { origin: 'type-held' });
    expect(under(p)).toEqual(['One', ['novel', ['Title']]]);
    p.undo();
    expect(under(p)).toContainEqual(['novel', ['Title']]);
  });
});

describe('what boxes show and is not in the text', () => {
  it('goes to the pages beside it, by its id and by what its type calls it', () => {
    const { p } = book();
    choose(p, held('novel', [TITLE, NUMBER]));
    const document = buildDocument(p, PROJECT);
    expect(document.sections.map((s) => s.element)).not.toContain(boxed(p, 'title'));
    expect(document.boxed?.map((s) => [s.given, inlineText(s.heading!), s.level, s.depth])).toEqual(
      [
        ['title', 'Title', 0, 1],
        ['page-number', 'Page number', 0, 1],
      ],
    );
    // The text of each is sent once, and what is said of it goes along.
    const stamps = new Set(leanDocument(p, PROJECT).boxed!.map((s) => s.stamp));
    expect(leanDocument(p, PROJECT, stamps).boxed!.map((s) => s.blocks)).toEqual([null, null]);
    p.adjust(boxed(p, 'title'), {
      on: 'paragraph',
      from: { steps: [{ block: 0 }], at: 0 },
      said: { size: 20 },
    });
    expect(designAt(p, PROJECT, leanDocument(p, PROJECT)).adjusted).toHaveLength(1);
  });

  it('is only what some box names, with what is under it', () => {
    const { p, one } = book();
    const text = newForBox(p, PROJECT, { name: 'An owl', blocks: [para(words('Hoot'))] });
    p.addChild(text, { title: 'Its wings', body: 'Wide.' });
    newForBox(p, PROJECT, { name: 'In no box' });
    expect(buildDocument(p, PROJECT).boxed).toBeUndefined();
    p.adjust(one, { on: 'box', box: 'b1', drawn: true, said: { carries: { element: text } } });
    expect(buildDocument(p, PROJECT).boxed).toMatchObject([
      { element: text, level: 0, depth: 1 },
      { level: 1, depth: 2 },
    ]);
    // One that is in the text is not sent twice.
    p.sayDesign(PROJECT, { 'pages/text/boxes/b2': { carries: { element: one } } });
    expect(buildDocument(p, PROJECT).boxed).toHaveLength(2);
  });

  it('is of the element whose pages they are: a chapter that is typeset by itself has its own', () => {
    const { p, one } = book();
    choose(p, held('novel', [TITLE]));
    choose(p, held('article', [TITLE]), one);
    const [ofBook, ofChapter] = [boxed(p, 'title'), boxed(p, 'title', one)];
    expect(ofBook).not.toBe(ofChapter);
    expect(buildDocument(p, PROJECT).boxed!.map((s) => s.element)).toEqual([ofBook]);
    expect(buildDocument(p, one).boxed!.map((s) => s.element)).toEqual([ofChapter]);
    // Also where it is typeset no longer, and keeps what it had.
    p.setDocument(one, { template: undefined });
    expect(boxed(p, 'title')).toBe(ofBook);
  });
});

describe('a new text for a box', () => {
  it('goes in the element that the writer says: one that is there, or a new one, last, only in boxes and folded', () => {
    const { p, one } = book();
    choose(p, held('novel', [TITLE]));
    const made = placeForNew(p, PROJECT, { name: ' Beside the text ' });
    newForBox(p, PROJECT, { name: '@page-number', blocks: PAGE_NUMBER });
    expect(under(p)).toEqual(['One', ['novel', ['Title']], ['Beside the text', ['Page number']]]);
    expect(p.node(made)).toMatchObject({ onlyInBoxes: true, collapsed: true, ofType: false });
    expect(newTextsIn(p, PROJECT)).toBe(made);
    // It is said once, and what is said holds.
    expect(placeForNew(p, PROJECT, { element: one })).toBe(made);
    p.setNewTextsIn(PROJECT, one);
    newForBox(p, PROJECT, { name: 'An owl' });
    expect(under(p)[0]).toEqual(['One', ['An owl']]);
    // The document itself can be the place: what is made there stands before what is only in boxes.
    p.setNewTextsIn(PROJECT, PROJECT);
    newForBox(p, PROJECT, { name: 'A cat' });
    expect((under(p) as string[]).slice(0, 2)).toEqual([['One', ['An owl']], 'A cat']);
  });

  it('is asked for anew where that is gone, or is not printed, or stands elsewhere', () => {
    const { p, one } = book();
    const owl = p.addChild(one, { title: 'An owl' })!;
    p.setNewTextsIn(one, owl);
    choose(p, held('article', []), one);
    expect(newTextsIn(p, one)).toBe(owl);
    p.setExcluded(owl, true);
    expect(newTextsIn(p, one)).toBeNull();
    p.setExcluded(owl, false);
    p.move([owl], PROJECT);
    expect(newTextsIn(p, one)).toBeNull();
    expect(p.node(placeForNew(p, one))?.title).toBe('Loose elements');
    p.setNewTextsIn(PROJECT, 'gone');
    expect(newTextsIn(p, PROJECT)).toBeNull();
  });
});

describe('the question where new texts go', () => {
  it('is asked where nothing is said, and the place is made with what is made, in one step of undo', () => {
    const { p, one } = book();
    const newTexts = new NewTexts(p, PROJECT);
    const made: string[] = [];
    const make = (typed: string) => {
      p.checkpoint();
      p.transact(() => made.push(newForBox(p, PROJECT, { name: typed }, newTexts.under())));
      p.checkpoint();
    };
    expect(newTexts.asksFirst(make)).toBe(true);
    // Given up, nothing is made.
    newTexts.asked!(null);
    expect([newTexts.asked, made, under(p)]).toEqual([null, [], ['One']]);
    newTexts.asksFirst(make);
    newTexts.asked!({ name: 'Aside' }, 'An owl');
    expect(under(p)).toEqual(['One', ['Aside', ['An owl']]]);
    expect(newTexts.asksFirst(make)).toBe(false);
    p.undo();
    expect([under(p), newTexts.isSaid]).toEqual([['One'], false]);
    newTexts.asksFirst(make);
    newTexts.asked!({ element: one }, 'A cat');
    expect(under(p)).toEqual([['One', ['A cat']]]);
  });

  it('is waited for by who can, and answered holds until something is made', async () => {
    const { p } = book();
    const newTexts = new NewTexts(p, PROJECT);
    const given = newTexts.placed();
    newTexts.asked!(null);
    expect(await given).toBe(false);
    const placed = newTexts.placed();
    newTexts.asked!({ name: 'Aside' });
    expect(await placed).toBe(true);
    expect([newTexts.isSaid, under(p)]).toEqual([true, ['One']]);
    expect(p.node(newTexts.under())?.title).toBe('Aside');
    expect(await newTexts.placed()).toBe(true);
  });
});

describe('a copy', () => {
  /** A project with a book in it, which has a type, a header and a box that shows a text of the writer's own. */
  function library() {
    const { p, one } = book();
    choose(p, held('novel', [TITLE]), one);
    const owl = newForBox(p, one, { name: 'An owl' });
    p.sayDesign(one, { 'pages/text/boxes/b1/carries': { element: owl } });
    return { p, one, owl };
  }
  const shows = (p: Project, at: string) => {
    const { element } = p.designSaid(at)['pages/text/boxes/b1/carries'] as { element: string };
    return [p.node(element)?.title, p.pathTo(element).includes(at)];
  };

  it('of what is typeset has boxes that show its own elements', () => {
    const { p, one } = library();
    const [copy] = p.copy([one], PROJECT);
    expect(shows(p, copy)).toEqual(['An owl', true]);
    expect(p.pathTo(boxed(p, 'title', copy))).toContain(copy);
    // Where new texts go is an element of the copy too.
    expect(p.pathTo(newTextsIn(p, copy)!)).toContain(copy);

    const other = book().p;
    const [there] = makePortable(other, portable(p, [one]), { under: PROJECT });
    expect(shows(other, there)).toEqual(['An owl', true]);
    expect(other.pathTo(boxed(other, 'title', there))).toContain(there);
    expect(other.pathTo(newTextsIn(other, there)!)).toContain(there);
  });

  it('of what a type brought is the writer’s own, where what has the type was not copied', () => {
    const { p, one } = library();
    const title = boxed(p, 'title', one);
    const [copy] = p.copy([title], one, 0);
    expect(p.node(copy)!.given).toBeNull();
    expect(boxed(p, 'title', one)).toBe(title);
    const other = book().p;
    const [holds] = makePortable(other, portable(p, [p.ofTypeIn(one)!]), { under: PROJECT });
    expect(other.node(holds)).toMatchObject({ ofType: false, onlyInBoxes: true });
    expect(other.givenIn(PROJECT).size).toBe(0);
  });
});
