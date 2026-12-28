import { describe, expect, it } from 'vitest';
import type { Template } from '$lib/api/templates';
import { composed, suggestedParts, withRequired } from './composition';
import { documents, templateUsed, templateUsedCached } from '$lib/document/documents.svelte';
import { cleanType } from './changing/held-types';
import { Project } from './project.svelte';
import { PROJECT } from './types';
import articleFile from '../../../../resources/templates/article.json';
import plainFile from '../../../../resources/templates/plain.json';

const article = () => JSON.parse(JSON.stringify(articleFile)) as Template;
const plain = () => JSON.parse(JSON.stringify(plainFile)) as Template;

describe('the parts a document type suggests', () => {
  it('are what its contents list, in their order, what Glaukopis makes by its kind, and each once', () => {
    // The article: the title page, the abstract, the keywords, the text, the appendices,
    // the acknowledgements, the notes, the bibliography. The text and the notes are of no kind.
    expect(suggestedParts(article())).toEqual([
      'title-page',
      'abstract',
      'keywords',
      'appendix',
      'acknowledgements',
      'bibliography',
    ]);
    // The plain document suggests none: a blank page.
    expect(suggestedParts(plain())).toEqual([]);
  });

  it('then the kinds it names without listing them', () => {
    const book: Template = {
      ...article(),
      contents: [
        { part: 'title-page' },
        { kind: 'preface' },
        { part: 'body' },
        { kind: 'preface' },
      ],
      kinds: ['preface', 'dedication', 'afterword', 'dedication'],
    };
    expect(suggestedParts(book)).toEqual(['title-page', 'preface', 'dedication', 'afterword']);
  });
});

describe('what a document sets otherwise than its template', () => {
  it('is laid over a copy of the type', () => {
    const template = article();
    expect(composed(template, { requirements: { words: 9000 } }).requirements.words).toBe(9000);
    expect(composed(template, undefined)).toEqual(article());
    expect(template).toEqual(article());
  });

  it('sets the note, and takes it away', () => {
    const template = article();
    template.requirements.note = 'Notes included';
    const said = { keywords: null, note: 'Without notes' };
    const used = composed(template, { requirements: said });
    expect(used.requirements.note).toBe('Without notes');
    expect(composed(template, { requirements: { note: '' } }).requirements.note).toBe('');
    expect(withRequired({ requirements: said }, 'note', undefined)).toEqual({
      requirements: { keywords: null },
    });
  });

  it('is read without what a type could say once of long quotations, and so is a type', () => {
    const once = { quoteWords: 40, quoteLines: 4 };
    const changes = { requirements: { words: 9000, ...once } };
    expect(composed(article(), changes)).toEqual(
      composed(article(), { requirements: { words: 9000 } }),
    );
    const type = article();
    Object.assign(type.requirements, once);
    expect(cleanType(type)).toEqual(cleanType(article()));
  });

  it('says whether the notes are counted, and takes it back', () => {
    const template = article();
    template.requirements.withNotes = true;
    expect(composed(template, undefined).requirements.withNotes).toBe(true);
    const without = withRequired(undefined, 'withNotes', false);
    expect(composed(template, without).requirements).not.toHaveProperty('withNotes');
    expect(
      composed(article(), withRequired(undefined, 'withNotes', true)).requirements,
    ).toMatchObject({
      withNotes: true,
    });
  });

  it('sets what is required, null and nought taking a limit away', () => {
    const template = article();
    template.requirements = {
      words: 8000,
      abstractWords: 250,
      keywords: 6,
      anonymous: true,
      note: 'Notes included',
    };
    const used = composed(template, {
      requirements: { words: 10000, abstractWords: null, keywords: 0, anonymous: false },
    });
    expect(used.requirements).toEqual({
      words: 10000,
      abstractWords: null,
      keywords: null,
      anonymous: false,
      note: 'Notes included',
    });
    // Null takes the anonymity away as well; what is not said stays as the template has it.
    expect(composed(template, { requirements: { anonymous: null } }).requirements).toEqual({
      ...template.requirements,
      anonymous: false,
    });
    expect(composed(article(), { requirements: { anonymous: true } }).requirements.anonymous).toBe(
      true,
    );
  });

  it('passes over what is not of its shape, as a file written by hand may hold', () => {
    const odd = {
      requirements: { words: -3, abstractWords: 'many', keywords: Infinity, anonymous: 'no' },
      more: true,
    } as unknown as Parameters<typeof composed>[1];
    expect(composed(article(), odd)).toEqual(article());
    expect(composed(article(), { requirements: 7 as never })).toEqual(article());
  });

  it('is said and let go one requirement at a time, the changes given untouched', () => {
    const changes = { requirements: { words: null } };
    expect(withRequired(changes, 'keywords', 5)).toEqual({
      requirements: { words: null, keywords: 5 },
    });
    expect(withRequired(undefined, 'anonymous', true)).toEqual({
      requirements: { anonymous: true },
    });
    // Nothing said any more leaves nothing.
    expect(withRequired(changes, 'words', undefined)).toBeUndefined();
    expect(changes).toEqual({ requirements: { words: null } });
  });
});

describe('the template a document is made with', () => {
  /** A book that chooses a template of the writer's own, which it holds, and a chapter of it. */
  function aBook() {
    const p = new Project(null);
    p.begin('Wrath');
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    p.setDocument(book, { template: 'my-article', composition: { requirements: { keywords: 5 } } });
    p.holdType(book, {
      type: {
        ...article(),
        id: 'my-article',
        name: 'My article',
        group: 'own',
        basedOn: 'article',
      },
    });
    p.setDocument(chapter, { composition: { requirements: { words: 5000 } } });
    return { p, book, chapter };
  }

  it('is the template with the changes of the element and of those over it laid over it', async () => {
    const { p, book, chapter } = aBook();
    // Nothing is to be loaded from the application in a test.
    const loaded = documents.loaded;
    documents.loaded = true;
    try {
      const used = await templateUsed(p, chapter);
      expect(used.id).toBe('my-article');
      expect(used.requirements.keywords).toBe(5);
      expect(used.requirements.words).toBe(5000);
      const forBook = await templateUsed(p, book);
      expect(forBook.requirements.keywords).toBe(5);
      expect(forBook.requirements.words).toBeNull();
      // The type the book holds is not touched.
      expect(p.node(book)!.heldType!.type.requirements.keywords).toBeNull();
    } finally {
      documents.loaded = loaded;
    }
  });

  it('is had at once where it has been read, the same object while nothing changes', () => {
    const { p, book, chapter } = aBook();
    const used = templateUsedCached(p, chapter)!;
    expect(used.requirements.words).toBe(5000);
    expect(templateUsedCached(p, chapter)).toBe(used);
    // With other changes in place of the element's: here, what it has from the book.
    const fromAbove = templateUsedCached(p, chapter, p.compositionOf(book).changes)!;
    expect(fromAbove.requirements.words).toBeNull();
    expect(fromAbove.requirements.keywords).toBe(5);
    // A change is laid over as soon as it is made.
    p.setDocument(chapter, { composition: { requirements: { words: 7000 } } });
    const now = templateUsedCached(p, chapter)!;
    expect(now).not.toBe(used);
    expect(now.requirements.words).toBe(7000);
    // Nothing where the template is not to be had.
    p.setDocument(book, { template: 'no-such-template' });
    expect(templateUsedCached(p, chapter)).toBeUndefined();
  });
});
