import { describe, expect, it, vi } from 'vitest';
import type { Template } from '$lib/api/templates';
import { Project } from '$lib/project/model/project.svelte';
import type { Block } from '$lib/api/text';
import { writeBody } from '$lib/project/model/blocks';
import { paragraph as paragraphOf } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { checklist, quotationsIn } from './checklist';

/** A template that would have quotations of some length stand by themselves. */
const quoting = (said: Pick<Template['requirements'], 'quoteWords' | 'quoteLines'>) =>
  template({ requirements: { ...template().requirements, ...said } });

/** A paragraph of a kind, of these words. */
const paragraph = (name: string, text: string): Block => ({
  kind: 'paragraph',
  name,
  indent: 0,
  content: [{ kind: 'text', text, marks: {} }],
});

/** So many words, one after another. */
const words = (count: number) => Array.from({ length: count }, (_, i) => `w${i % 10}`).join(' ');

function project(): Project {
  const p = new Project(null);
  p.begin('Wrath');
  return p;
}

function template(more: Partial<Template> = {}): Template {
  return {
    id: 'journal-article',
    name: 'Journal article',
    group: 'article',
    description: '',
    contents: [{ part: 'title-page' }, { kind: 'abstract' }, { part: 'body' }],
    kinds: ['abstract'],
    passageKinds: [],
    requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
    outputs: [{ id: 'document', targets: ['pdf'] }],
    ...more,
  };
}

describe('the checklist of a document', () => {
  it('says nothing of a document that keeps to its template', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const abstract = p.addChild(article, { title: 'Abstract', body: 'In short.' })!;
    p.addChild(article, { title: 'Text', body: 'One two three.' });
    p.setAs([abstract], 'abstract');
    p.setDocument(article, { keywords: ['Homer', 'wrath'] });
    const t = template({
      requirements: { words: 10, abstractWords: 5, keywords: 2, anonymous: false, note: '' },
    });
    expect(checklist(p, article, t)).toEqual([]);
    expect(checklist(p, article, null)).toEqual([]);
    expect(checklist(p, 'nobody', t)).toEqual([]);
  });

  it('counts the words of the document, of the abstract, and the keywords against the requirements', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const abstract = p.addChild(article, { title: 'Abstract', body: 'In short, too long.' })!;
    p.addChild(article, { title: 'Text', body: 'One two three four.' });
    p.setAs([abstract], 'abstract');
    p.setDocument(article, { keywords: ['Homer', 'wrath', 'epic'] });
    const t = template({
      requirements: { words: 5, abstractWords: 3, keywords: 2, anonymous: false, note: '' },
    });
    const remarks = checklist(p, article, t);
    expect(remarks.map((r) => r.kind)).toEqual(['words', 'abstract-words', 'keywords']);
    // The words of the document are those of the whole, the abstract among them.
    expect(remarks[0].text).toContain('8');
    expect(remarks[0].text).toContain('5');
    expect(remarks[1].elements).toEqual([abstract]);
    expect(remarks[1].text).toContain('4');
    expect(remarks[2].text).toContain('3');
    for (const r of remarks) expect(r.text).not.toMatch(/^checklist-/);
  });

  it('counts the notes where the type counts them, and not else', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const text = p.addChild(article, { title: 'Text' })!;
    const noted: Block = {
      ...paragraph('text', 'One two three'),
      content: [
        { kind: 'text', text: 'One two three', marks: {} },
        {
          kind: 'footnote',
          content: [{ kind: 'text', text: 'and five words more here', marks: {} }],
        },
      ],
    } as Block;
    p.transact(() => writeBody(p.fragment(text, 'body')!, [noted]));
    const limit = { words: 5, abstractWords: null, keywords: null, anonymous: false, note: '' };
    expect(checklist(p, article, template({ requirements: limit }))).toEqual([]);
    const said = checklist(p, article, template({ requirements: { ...limit, withNotes: true } }));
    expect(said.map((r) => r.text)).toEqual([
      '8 words, notes included; the document type allows 5.',
    ]);
  });

  it('says where works are cited and no bibliography stands under the document', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const text = p.addChild(article, { title: 'Text', body: 'The wrath is sung.' })!;
    expect(checklist(p, article, template())).toEqual([]);
    // What is cited in a draft note is in no document.
    const says = (kind: string, ref: string) =>
      paragraphOf([{ kind: 'citation', items: [{ id: ref }], mode: 'normal' }], kind);
    p.transact(() =>
      writeBody(p.fragment(text, 'body')!, [says('draft', 'nagy'), paragraphOf([])]),
    );
    expect(checklist(p, article, template())).toEqual([]);
    p.cite(text, ['nagy']);
    const remarks = checklist(p, article, template());
    expect(remarks.map((r) => r.kind)).toEqual(['no-bibliography']);
    expect(remarks[0].text).not.toMatch(/^checklist-/);
    // A reference style that has everything in its notes asks for none.
    expect(checklist(p, article, template(), undefined, false)).toEqual([]);
    // One placed, it is said no more; one left out of the document is none.
    const works = p.addChild(article, { title: 'Works cited' })!;
    p.setAs([works], 'bibliography');
    expect(checklist(p, article, template())).toEqual([]);
    p.setExcluded(works, true);
    expect(checklist(p, article, template()).map((r) => r.kind)).toEqual(['no-bibliography']);
    // One under an element is over what stands under it, and nothing else.
    const chapter = p.addChild(article, { title: 'Chapter' })!;
    const ofChapter = p.addChild(chapter, { title: 'Works of the chapter' })!;
    p.setAs([ofChapter], 'bibliography');
    const cites = p.addChild(chapter, { title: 'Section', body: 'Cited.' })!;
    p.move([text], chapter);
    expect(checklist(p, article, template())).toEqual([]);
    p.cite(cites, ['west']);
    expect(checklist(p, article, template())).toEqual([]);
    p.move([cites], article);
    expect(checklist(p, article, template()).map((r) => r.kind)).toEqual(['no-bibliography']);
  });

  it('says in what order the type has the parts, where they stand otherwise, and moves nothing', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const text = p.addChild(article, { title: 'Text', body: 'One two.' })!;
    const abstract = p.addChild(article, { title: 'Abstract', body: 'In short.' })!;
    const title = p.addChild(article, { title: 'Title block' })!;
    p.setAs([abstract], 'abstract');
    p.setAs([title], 'title-page');
    const remarks = checklist(p, article, template());
    expect(remarks.map((r) => r.kind)).toEqual(['order']);
    expect(remarks[0].text).toBe(
      'The document type has these parts in this order: Title block · Abstract · Main text.',
    );
    expect(p.tree().children.get(article)).toEqual([text, abstract, title]);
    // In the type's order, nothing is said; nor of a part the type does not list.
    const q = project();
    const other = q.addChild(PROJECT, { title: 'Article' })!;
    const first = q.addChild(other, { title: 'Dedication' })!;
    const second = q.addChild(other, { title: 'Abstract' })!;
    q.addChild(other, { title: 'Text', body: 'One two.' });
    q.setAs([first], 'dedication');
    q.setAs([second], 'abstract');
    expect(checklist(q, other, template())).toEqual([]);
    // The text an element has of its own stands before everything under it.
    const r = project();
    const own = r.addChild(PROJECT, { title: 'Article', body: 'Written on the article.' })!;
    const late = r.addChild(own, { title: 'Abstract' })!;
    r.setAs([late], 'abstract');
    expect(checklist(r, own, template()).map((x) => x.kind)).toEqual(['order']);
  });

  it('says where the document type asks for an anonymous document and it is not anonymized', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article', body: 'One two three.' })!;
    const anonymous = template({
      requirements: { words: null, abstractWords: null, keywords: null, anonymous: true, note: '' },
    });
    const remarks = checklist(p, article, anonymous, 70);
    expect(remarks.map((r) => r.kind)).toEqual(['anonymous']);
    expect(remarks[0].text).toContain('Turn on Anonymize in Document properties');
    // Where its type asks for nothing of the kind, nothing is said.
    expect(checklist(p, article, template(), 70)).toEqual([]);
    // Anonymized over it, as the book over its chapter, it is anonymous.
    p.setDocument(PROJECT, { anonymous: true });
    expect(checklist(p, article, anonymous, 70)).toEqual([]);
    p.setDocument(article, { anonymous: false });
    expect(checklist(p, article, anonymous, 70)).toHaveLength(1);
  });

  it('names where the contributors stand in the text of an anonymized document, and only there', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const preface = p.addChild(article, { title: 'Preface', body: 'I, Anna Berge, wrote it.' })!;
    p.addChild(article, { title: 'Text', body: 'One two three.' });
    p.setDocument(article, { contributors: [{ name: 'Anna Berge', role: 'author' }] });
    expect(checklist(p, article, template(), 70)).toEqual([]);
    p.setDocument(article, { anonymous: true });
    const remarks = checklist(p, article, template(), 70);
    expect(remarks.map((r) => [r.kind, r.elements])).toEqual([['names', [preface]]]);
    expect(remarks[0].text).toBe('The names of the contributors stand in the text of:');
  });

  it('finds a quotation in the text as long as the type would have stand by itself, by its words', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    const chapter = p.addChild(article, { title: 'Chapter' })!;
    const blocks: Record<string, Block[]> = {
      [chapter]: [
        paragraph('text', `As he says, “${words(41)}”, and so on.`),
        paragraph('text', `A short one: “${words(39)}”.`),
        // The kind Quotation is set off already, and one based on it too.
        paragraph('quote', `“${words(60)}”`),
        paragraph('epigraph', `“${words(60)}”`),
      ],
    };
    vi.spyOn(p, 'blocksOf').mockImplementation((id) => blocks[id] ?? []);
    const remarks = checklist(p, article, quoting({ quoteWords: 40 }), 70);
    expect(remarks.map((r) => r.kind)).toEqual(['quotation']);
    expect(remarks[0].elements).toEqual([chapter]);
    expect(remarks[0].text).toContain('“Chapter”');
    expect(remarks[0].text).toContain('41 words');
    expect(remarks[0].text).toContain('from 40 words');
    expect(remarks[0].text).toMatch(/about \d+ lines?/);
    // Nothing is said where the type says nothing of quotations; and the words are counted without the lines.
    expect(checklist(p, article, template(), 70)).toEqual([]);
    expect(checklist(p, article, quoting({ quoteWords: 40 }))).toHaveLength(1);
  });

  it('estimates the lines of a quotation from the letters a line holds', () => {
    const p = project();
    const article = p.addChild(PROJECT, { title: 'Article' })!;
    // 300 letters between the marks.
    const quoted = `«${'x'.repeat(299)} »`;
    vi.spyOn(p, 'blocksOf').mockImplementation((id) =>
      id === article ? [paragraph('text', `Han sier ${quoted}, og det er alt.`)] : [],
    );
    const of = quoting({ quoteLines: 3 });
    // Some four lines of 74 letters, an A4 page with margins of 2.5cm at 12 pt.
    expect(checklist(p, article, of, 74).map((r) => r.kind)).toEqual(['quotation']);
    expect(checklist(p, article, of, 74)[0].text).toContain('from 3 lines');
    // Lines that hold it in fewer than three say nothing, nor is anything said before they are known.
    expect(checklist(p, article, of, 300)).toEqual([]);
    expect(checklist(p, article, of)).toEqual([]);
  });

  it('reads the quotation marks of each language, and not the space between two quotations', () => {
    expect(quotationsIn('He said “one two” and “three”.')).toEqual(['one two', 'three']);
    expect(quotationsIn('Er sagte „eins zwei“.')).toEqual(['eins zwei']);
    expect(quotationsIn('Han sa «en to» og «tre».')).toEqual(['en to', 'tre']);
    expect(quotationsIn('Han sagde »en to« og »tre«.')).toEqual(['en to', 'tre']);
    expect(quotationsIn('Han sa ”en två” och ”tre”.')).toEqual(['en två', 'tre']);
    expect(quotationsIn('He said "one two".')).toEqual(['one two']);
    expect(quotationsIn('No quotation at all.')).toEqual([]);
  });

  it('names the parts of a cover kind where the template makes no cover', () => {
    const p = project();
    const book = p.addChild(PROJECT, { title: 'Book' })!;
    const cover = p.addChild(book, { title: 'Cover' })!;
    const back = p.addChild(book, { title: 'Back cover' })!;
    const chapter = p.addChild(book, { title: 'Chapter' })!;
    p.setAs([cover, back], 'cover');
    void chapter;
    const remarks = checklist(p, book, template());
    expect(remarks.map((r) => r.kind)).toEqual(['unplaced']);
    expect(remarks[0].elements).toEqual([cover, back]);
    expect(remarks[0].text).toContain('2');
    const withCover = template({
      outputs: [
        { id: 'document', targets: ['pdf'] },
        { id: 'cover', name: 'Cover', targets: ['pdf'], places: ['cover'] },
      ],
    });
    expect(checklist(p, book, withCover)).toEqual([]);
    expect(checklist(p, book, null)).toEqual([]);
  });
});
