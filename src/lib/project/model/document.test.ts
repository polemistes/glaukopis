import { describe, expect, it } from 'vitest';
import { buildDocument, countWords, documentMark, leanDocument } from './document';
import { Project } from './project.svelte';
import { fillBody, inlineText } from './text';
import { PROJECT } from './types';

function project(): Project {
  const p = new Project(null);
  p.begin('Wrath');
  return p;
}

function outline(p: Project, id: string): string[] {
  return buildDocument(p, id).sections.map(
    (s) =>
      `${s.level} ${s.heading ? inlineText(s.heading) : '—'}${s.blocks.length ? ' +text' : ''}`,
  );
}

describe('an element as a document', () => {
  it('follows the hierarchy, and leaves out what is excluded', () => {
    const p = project();
    p.transact(() => fillBody(p.fragment(PROJECT, 'body')!, 'The preamble.'));
    const a = p.addChild(PROJECT, { title: 'A', body: 'Text of A.' })!;
    const a1 = p.addChild(a, { title: 'A1', body: 'Text of A1.' })!;
    p.addChild(a1, { title: 'A1a' });
    const b = p.addChild(PROJECT, { title: 'B', body: 'Left out.' })!;
    p.addChild(b, { title: 'B1', body: 'Left out with it.' });
    p.setExcluded(b, true);
    p.addChild(PROJECT, { title: 'C' });

    expect(inlineText(buildDocument(p, PROJECT).title)).toBe('Wrath');
    expect(outline(p, PROJECT)).toEqual(['0 — +text', '1 A +text', '2 A1 +text', '3 A1a', '1 C']);
    // Any element is a document: its name the title, its text before the first section.
    expect(inlineText(buildDocument(p, a).title)).toBe('A');
    expect(outline(p, a)).toEqual(['0 — +text', '1 A1 +text', '2 A1a']);
    expect(outline(p, 'nobody')).toEqual([]);
  });

  it('an element says whether its name is printed, and keeps its level either way', () => {
    const p = project();
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const idea = p.addChild(a, { title: 'an idea of mine', body: 'A paragraph.' })!;
    p.setPrinted([idea], false);
    p.addChild(idea, { title: 'Under the idea', body: 'More.' });
    const a2 = p.addChild(a, { title: 'A2' })!;
    p.setPrinted([a2], true);
    expect(outline(p, PROJECT)).toEqual([
      '1 A',
      '2 an idea of mine +text',
      '3 Under the idea +text',
      '2 A2',
    ]);
    const said = buildDocument(p, PROJECT).sections.map((s) => s.printed ?? null);
    expect(said).toEqual([null, false, null, true]);
    p.setPrinted([idea], null);
    expect(buildDocument(p, PROJECT).sections[1].printed).toBeUndefined();
    // Where the typesetting starts at an element, its name is the title and no
    // heading, and what it says of its name is not read.
    p.setPrinted([idea], false);
    const typeset = buildDocument(p, idea);
    expect(typeset.title).toEqual([{ kind: 'text', text: 'an idea of mine', marks: {} }]);
    expect('titlePrinted' in typeset).toBe(false);
    expect(typeset.sections.map((s) => [s.level, s.printed ?? null])).toEqual([
      [0, null],
      [1, null],
    ]);
  });

  it('says how deep each element stands, whatever names there are', () => {
    const p = project();
    const stack = p.addChild(PROJECT, { title: '' })!;
    const picture = p.addChild(stack, { title: 'A picture', body: 'Words.' })!;
    p.addChild(picture, { title: 'Under it' });
    const doc = buildDocument(p, PROJECT);
    expect(doc.sections.map((s) => [s.level, s.depth])).toEqual([
      [1, 1],
      [1, 2],
      [2, 3],
    ]);
  });

  it('the title and the particulars of the document', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Wrath' })!;
    p.addChild(book, { title: 'A' });
    // The name is the title until one is written.
    expect(inlineText(buildDocument(p, book).title)).toBe('Wrath');
    p.setDocument(book, { title: 'Wrath and the hero' });
    expect(inlineText(buildDocument(p, book).title)).toBe('Wrath and the hero');
    p.setDocument(book, {
      title: 'Another title',
      contributors: [
        { name: 'A. Scholar', role: 'author' },
        { name: ' ', role: 'author' },
        { name: 'C. Translator', role: 'translator' },
      ],
      keywords: ['Homer'],
    });
    const d = buildDocument(p, book);
    expect(inlineText(d.title)).toBe('Another title');
    expect(d.contributors).toEqual([
      { name: 'A. Scholar', role: 'author' },
      { name: 'C. Translator', role: 'translator' },
    ]);
    expect(d.keywords).toEqual(['Homer']);
    // Written away, the name is the title again.
    p.setDocument(book, { title: '' });
    expect(p.node(book)!.document.title).toBeUndefined();
    expect(inlineText(buildDocument(p, book).title)).toBe('Wrath');
  });

  it('is anonymous where the element it starts at is, by itself or by those over it', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
    p.setDocument(PROJECT, { contributors: [{ name: 'A. Scholar', role: 'author' }] });
    expect(buildDocument(p, PROJECT).anonymous).toBeUndefined();
    // Said of the chapter, it holds where the typesetting starts there, and not in the book.
    p.setDocument(chapter, { anonymous: true });
    expect(buildDocument(p, chapter).anonymous).toBe(true);
    expect(buildDocument(p, PROJECT).anonymous).toBeUndefined();
    // Said of the book, it holds for the chapter too, until that says otherwise.
    p.setDocument(chapter, { anonymous: undefined });
    p.setDocument(PROJECT, { anonymous: true });
    expect(buildDocument(p, chapter).anonymous).toBe(true);
    const was = documentMark(leanDocument(p, PROJECT));
    p.setDocument(PROJECT, { anonymous: undefined });
    expect(documentMark(leanDocument(p, PROJECT))).not.toBe(was);
    // The document keeps its contributors all the same.
    p.setDocument(PROJECT, { anonymous: true });
    expect(p.documentOf(PROJECT).settings.contributors).toHaveLength(1);
  });

  it('sends the authors of a chapter only where its own Document properties say them', () => {
    const p = project();
    p.setDocument(PROJECT, {
      contributors: [
        { name: 'Ed Itor', role: 'editor' },
        { name: 'Al Ways', role: 'author' },
      ],
    });
    const one = p.addChild(PROJECT, { title: 'One', body: 'Its text.' })!;
    const two = p.addChild(PROJECT, { title: 'Two' })!;
    p.addChild(two, { title: 'Under two', body: 'Its text.' });
    p.setDocument(two, {
      contributors: [
        { name: 'Ann Owl', role: 'author', affiliation: ' Oslo ' },
        { name: ' ', role: 'author' },
        { name: 'Bo Wren', role: 'translator' },
        { name: 'Ed Itor', role: 'author' },
      ],
      subtitle: 'A tale',
    });
    const of = (id: string) => buildDocument(p, PROJECT).sections.find((s) => s.element === id);
    // The first shows those of the book, which are not its own, and are not sent.
    expect(p.documentOf(one).settings.contributors).toHaveLength(2);
    expect(of(one)?.authors).toBeUndefined();
    // An editor of the book who wrote a chapter is an author of that chapter.
    expect(of(two)?.authors).toEqual(['Ann Owl', 'Ed Itor']);
    const own = { authors: ['Ann Owl', 'Ed Itor'], affiliation: 'Oslo', subtitle: 'A tale' };
    const lean = leanDocument(p, PROJECT);
    expect(lean.sections.find((s) => s.element === two)).toMatchObject(own);
    // The pages are made again where they are others: a header may say them.
    const mark = documentMark(lean);
    p.setDocument(two, { subtitle: 'Another' });
    expect(documentMark(leanDocument(p, PROJECT))).not.toBe(mark);
    // The top of the document has its own on its title page.
    expect(buildDocument(p, PROJECT).sections.some((s) => s.element === PROJECT && s.authors)).toBe(
      false,
    );
  });

  it('a child printed alone takes contributors, the type and language from the project element, but not its title', () => {
    const p = project();
    p.setDocument(PROJECT, {
      title: 'The wrath of Achilles',
      subtitle: 'A reading',
      contributors: [{ name: 'A. Scholar', role: 'author' }],
      keywords: ['Homer'],
      template: 'journal-article',
      language: 'de',
      identifiers: { doi: '10.1/x' },
    });
    const chapter = p.addChild(PROJECT, { title: 'Chapter one' })!;
    const section = p.addChild(chapter, { title: 'First section' })!;

    const d = buildDocument(p, chapter);
    expect(inlineText(d.title)).toBe('Chapter one');
    expect(d.subtitle).toBeUndefined();
    expect(d.contributors).toEqual([{ name: 'A. Scholar', role: 'author' }]);
    expect(d.keywords).toEqual(['Homer']);
    expect(d.language).toBe('de');
    expect(d.identifiers).toEqual({ doi: '10.1/x' });
    expect(d.parts).toEqual([]);
    const { settings, from } = p.documentOf(section);
    expect(settings).toEqual({
      contributors: [{ name: 'A. Scholar', role: 'author' }],
      keywords: ['Homer'],
      template: 'journal-article',
      language: 'de',
      identifiers: { doi: '10.1/x' },
    });
    expect(from.get('template')).toBe(PROJECT);
    expect(from.has('title')).toBe(false);

    // What an element says itself comes first, and it is told where each setting is from.
    p.setDocument(chapter, { language: 'el', title: 'Das erste Kapitel' });
    expect(p.documentOf(section).settings.language).toBe('el');
    expect(p.documentOf(section).from.get('language')).toBe(chapter);
    expect(p.documentOf(section).settings.title).toBeUndefined();
    expect(inlineText(buildDocument(p, chapter).title)).toBe('Das erste Kapitel');
    // The project prints with its own.
    expect(inlineText(buildDocument(p, PROJECT).title)).toBe('The wrath of Achilles');
    expect(buildDocument(p, PROJECT).subtitle).toBe('A reading');
  });

  it('carries the references that are cited, and counts words', () => {
    const p = project();
    const a = p.addChild(PROJECT, { title: 'A', body: 'One two three four.' })!;
    const out = p.addChild(PROJECT, { title: 'B', body: 'Five six.' })!;
    p.setExcluded(out, true);
    expect(countWords(p, PROJECT)).toEqual({ text: 4, withNotes: 4 });
    expect(countWords(p, a)).toEqual({ text: 4, withNotes: 4 });
    expect(buildDocument(p, PROJECT).references).toEqual([]);
  });
});

describe('the kinds of elements that make a document', () => {
  /** The outline of a document with the kinds of its sections. */
  function kinded(p: Project, id: string): string[] {
    return buildDocument(p, id).sections.map(
      (s) => `${s.level} ${s.heading ? inlineText(s.heading) : '—'}${s.as ? ` [${s.as}]` : ''}`,
    );
  }

  it('leaves the children of every element in the order of the tree, whatever their kinds', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const appendix = p.addChild(chapter, { title: 'Tables', body: 'Of the chapter.' })!;
    const text = p.addChild(chapter, { title: 'Text' })!;
    const abstract = p.addChild(chapter, { title: 'Abstract', body: 'In short.' })!;
    const authors = p.addChild(chapter, { title: 'A word first' })!;
    const character = p.createKind({ name: 'Character', colour: 'rose', template: '' })!;
    const achilles = p.addChild(chapter, { title: 'Achilles' })!;
    p.setAs([appendix], 'appendix');
    p.setAs([abstract], 'abstract');
    p.setAs([authors], 'interlude');
    p.setKind([achilles], character);
    void text;
    // Deeper down, an element set as a part is a section with what it is set as; a
    // label is sent with nothing, since it changes nothing that is printed.
    expect(kinded(p, PROJECT)).toEqual([
      '1 Book',
      '2 Chapter',
      '3 Tables [appendix]',
      '3 Text',
      '3 Abstract [abstract]',
      '3 A word first [interlude]',
      '3 Achilles',
    ]);
    // Printed itself, the chapter's elements set as a part of the catalogue are its parts, and not
    // among its sections; one of the writer's own is a section, which the core finds in the design;
    // the order says where each stands among the runs of the text: as the tree has them.
    const d = buildDocument(p, chapter);
    expect(d.parts.map((part) => `${part.as} ${inlineText(part.title)}`)).toEqual([
      'appendix Tables',
      'abstract Abstract',
    ]);
    expect(kinded(p, chapter)).toEqual(['1 Text', '1 A word first [interlude]', '1 Achilles']);
    expect(d.order).toEqual([{ part: 0 }, { sections: [0, 1] }, { part: 1 }, { sections: [1, 3] }]);
    expect(d.parts[1].sections).toEqual([
      { level: 0, heading: null, blocks: p.blocksOf(abstract), element: abstract },
    ]);
    // A label changes nothing that is sent; what an element is set as does.
    const before = documentMark(leanDocument(p, chapter));
    p.updateKind(character, { name: 'Person' });
    expect(documentMark(leanDocument(p, chapter))).toBe(before);
    p.setAs([achilles], 'chapter');
    expect(documentMark(leanDocument(p, chapter))).not.toBe(before);
  });

  it('prints what Glaukopis makes where an element of its kind stands, under the document itself', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book', body: 'Preamble.' })!;
    const title = p.addChild(book, { title: 'Title page' })!;
    const chapter = p.addChild(book, { title: 'Chapter', body: 'Text.' })!;
    const works = p.addChild(book, { title: 'Works cited' })!;
    const again = p.addChild(book, { title: 'Works again' })!;
    const ofChapter = p.addChild(chapter, { title: 'Of the chapter' })!;
    p.setAs([title], 'title-page');
    p.setAs([works, again, ofChapter], 'bibliography');
    const d = buildDocument(p, book);
    // As many as the writer has are printed; that of the chapter is printed where it
    // stands, about the chapter, and is a part where the chapter is the document.
    expect(d.parts.map((part) => `${part.as} ${inlineText(part.title)}`)).toEqual([
      'title-page Title page',
      'bibliography Works cited',
      'bibliography Works again',
    ]);
    expect(d.order).toEqual([
      { sections: [0, 1] },
      { part: 0 },
      { sections: [1, 3] },
      { part: 1 },
      { part: 2 },
    ]);
    expect(kinded(p, book)).toEqual(['0 —', '1 Chapter', '2 Of the chapter [bibliography]']);
    expect(d.sections[2].made).toEqual({
      of: [1, 3],
      about: {
        title: [{ kind: 'text', text: 'Chapter', marks: {} }],
        contributors: [],
        keywords: [],
      },
    });
    expect(buildDocument(p, chapter).parts.map((part) => inlineText(part.title))).toEqual([
      'Of the chapter',
    ]);
    // A document with nothing placed has nothing made: the text alone.
    const bare = buildDocument(p, PROJECT);
    expect(bare.parts).toEqual([]);
    expect(bare.order).toEqual([{ sections: [0, bare.sections.length] }]);
  });

  it('what Glaukopis makes deeper down is about the element directly over it, wherever that stands', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const one = p.addChild(book, { title: 'One', body: 'First.' })!;
    const contents = p.addChild(one, { title: 'In this chapter' })!;
    const section = p.addChild(one, { title: 'A section', body: 'More.' })!;
    p.addChild(section, { title: 'Deeper', body: 'Deeper still.' });
    const works = p.addChild(section, { title: 'Works of the section' })!;
    const two = p.addChild(book, { title: 'Two', body: 'Second.' })!;
    const title = p.addChild(two, { title: 'Its title page' })!;
    const appendix = p.addChild(book, { title: 'Appendix', body: 'Added.' })!;
    p.addChild(appendix, { title: 'A.1', body: 'One.' });
    const ofAppendix = p.addChild(appendix, { title: 'Contents of the appendix' })!;
    p.setAs([contents, ofAppendix], 'contents');
    p.setAs([works], 'bibliography');
    p.setAs([title], 'title-page');
    p.setAs([appendix], 'appendix');
    p.setDocument(two, { title: 'The second', subtitle: 'Of two', keywords: ['wrath'] });

    const d = buildDocument(p, book);
    expect(kinded(p, book)).toEqual([
      '1 One',
      '2 In this chapter [contents]',
      '2 A section',
      '3 Deeper',
      '3 Works of the section [bibliography]',
      '1 Two',
      '2 Its title page [title-page]',
    ]);
    const made = d.sections.map((s) => s.made?.of ?? null);
    // The contents of the chapter: the chapter and all under it; the works of the section: the section.
    expect(made).toEqual([null, [0, 5], null, null, [2, 5], null, [5, 7]]);
    expect(d.sections[4].made?.about?.title).toEqual([
      { kind: 'text', text: 'A section', marks: {} },
    ]);
    // The details are the element's: its title, else its name; the rest as the document has them there.
    expect(d.sections[6].made?.about).toEqual({
      title: [{ kind: 'text', text: 'The second', marks: {} }],
      subtitle: 'Of two',
      contributors: [],
      keywords: ['wrath'],
    });
    // Directly under a part, it is about the whole part, and the document's details are its.
    const part = d.parts.find((x) => x.element === appendix)!;
    expect(part.sections.map((s) => [s.level, s.made?.of ?? null, s.made?.about ?? null])).toEqual([
      [0, null, null],
      [1, null, null],
      [1, [0, 3], null],
    ]);
    // The lean document carries it, and its mark changes with it.
    const lean = leanDocument(p, book);
    expect(lean.sections[4].made).toEqual(d.sections[4].made);
    expect(lean.sections[4].as).toBe('bibliography');
    const before = documentMark(lean);
    p.addChild(section, { title: 'Later', body: 'At the end.' });
    expect(documentMark(leanDocument(p, book))).not.toBe(before);
  });

  it('a part is a branch of its own: its text at level 0, its children from level 1', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book', body: 'Preamble.' })!;
    const appendix = p.addChild(book, { title: 'Appendix', body: 'What the appendix says.' })!;
    const a1 = p.addChild(appendix, { title: 'A.1', body: 'First.' })!;
    p.addChild(a1, { title: 'A.1.1' });
    p.addChild(appendix, { title: 'A.2' });
    const chapter = p.addChild(book, { title: 'Chapter', body: 'Text.' })!;
    p.setAs([appendix], 'appendix');
    const d = buildDocument(p, book);
    expect(outline(p, book)).toEqual(['0 — +text', '1 Chapter +text']);
    expect(d.parts).toHaveLength(1);
    expect(
      d.parts[0].sections.map(
        (s) =>
          `${s.level} ${s.heading ? inlineText(s.heading) : '—'}${s.blocks.length ? ' +text' : ''}`,
      ),
    ).toEqual(['0 — +text', '1 A.1 +text', '2 A.1.1', '1 A.2']);
    expect(d.parts[0].element).toBe(appendix);
    expect(d.parts[0].sections[1].element).toBe(a1);
    void chapter;
  });

  it('of a part, as many as the writer has are sent, and what is left out is not', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const first = p.addChild(book, { title: 'Abstract', body: 'One.' })!;
    const second = p.addChild(book, { title: 'Abstract again', body: 'Two.' })!;
    const deeper = p.addChild(chapter, { title: 'Abstract of the chapter' })!;
    const deeperAgain = p.addChild(chapter, { title: 'Another' })!;
    p.setAs([first, second, deeper, deeperAgain], 'abstract');
    const d = buildDocument(p, book);
    expect(d.parts.map((part) => part.element)).toEqual([first, second]);
    expect(kinded(p, book)).toEqual([
      '1 Chapter',
      '2 Abstract of the chapter [abstract]',
      '2 Another [abstract]',
    ]);
    p.setExcluded(first, true);
    expect(buildDocument(p, book).parts.map((part) => part.element)).toEqual([second]);
  });

  it('what a cover output alone prints is a part at the top, and nowhere deeper down', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const cover = p.addChild(book, { title: 'Cover' })!;
    const back = p.addChild(book, { title: 'Back cover', body: 'Buy it.' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    const inner = p.addChild(chapter, { title: 'Cover of the chapter' })!;
    p.setAs([cover, back, inner], 'cover');
    const d = buildDocument(p, book);
    expect(d.parts.map((part) => `${part.as} ${part.element}`)).toEqual([
      `cover ${cover}`,
      `cover ${back}`,
    ]);
    expect(kinded(p, book)).toEqual(['1 Chapter']);
    expect(kinded(p, PROJECT)).toEqual(['1 Book', '2 Chapter']);
    // One that a box shows is on the pages by that, as what stands in no text is.
    p.sayDesign(PROJECT, {
      'pages/text/boxes/front': { carries: { element: back }, inner: 0, top: 0, width: 100 },
    });
    p.move([back], PROJECT);
    const now = buildDocument(p, PROJECT);
    expect(now.parts.map((part) => part.element)).toEqual([back]);
    expect(now.boxed?.map((section) => section.element)).toEqual([back]);
  });

  it('goes with the lean document and its mark, and the words are counted as before', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const abstract = p.addChild(book, { title: 'Abstract', body: 'One two.' })!;
    p.addChild(book, { title: 'Chapter', body: 'Three four five.' });
    const before = documentMark(leanDocument(p, book));
    p.setAs([abstract], 'abstract');
    const lean = leanDocument(p, book);
    expect(lean.parts).toHaveLength(1);
    expect(lean.sections).toHaveLength(1);
    expect(documentMark(lean)).not.toBe(before);
    expect(countWords(p, book)).toEqual({ text: 5, withNotes: 5 });
  });
});

describe('the kinds of the writer`s own', () => {
  it('go with the document, and change what the document is made of', () => {
    const p = project();
    p.addChild(PROJECT, { title: 'A', body: 'Text.' });
    expect(buildDocument(p, PROJECT).kinds).toEqual([]);
    const before = documentMark(leanDocument(p, PROJECT));
    const id = p.createPassageKind({
      name: 'Letter',
      family: 'paragraph',
      basedOn: 'epigraph',
    })!;
    expect(buildDocument(p, PROJECT).kinds).toEqual([
      { id, name: 'Letter', family: 'paragraph', basedOn: 'epigraph' },
    ]);
    const made = documentMark(leanDocument(p, PROJECT));
    expect(made).not.toBe(before);
    p.updatePassageKind(id, { basedOn: 'quote' });
    expect(documentMark(leanDocument(p, PROJECT))).not.toBe(made);
  });
});
