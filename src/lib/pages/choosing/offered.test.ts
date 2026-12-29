import { describe, expect, it } from 'vitest';
import type { MapBox, MapThing, PageMap, PagesRequest } from '$lib/api/pages';
import type { Template, TemplateSummary } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import {
  firstOfText,
  fitted,
  offeredTypes,
  optionsKey,
  runningIn,
  taken,
  typeAsked,
} from './offered';

const summary = (id: string, group: TemplateSummary['group']): TemplateSummary =>
  ({
    id,
    name: id,
    group,
    description: '',
    confidence: '',
    checked: '',
    pages: { paper: 'a4', width: 210, height: 297, font: '', size: 10, lineSpacing: 12 },
    contents: [],
    requirements: {},
  }) as unknown as TemplateSummary;

const held = (id: string): HeldType => ({
  type: { id, name: `Kept ${id}` } as Template,
  design: { pages: {} },
});

describe('the types offered where one is chosen on the pages', () => {
  it('are the writer’s own and those only the document holds, the plain document, then the general types in their groups, and none of journals, publishers or style guides', () => {
    const listed = [
      summary('own-memoir', 'own'),
      summary('plain', 'plain'),
      summary('article', 'article'),
      summary('paper', 'article'),
      summary('novel', 'fiction'),
      summary('textbook', 'book'),
      summary('play', 'stage'),
      summary('nature', 'journal'),
      summary('brill', 'publisher'),
      summary('mla', 'style-guide'),
      summary('letter', 'other'),
      summary('poems', 'poetry'),
    ];
    const offered = offeredTypes(listed, [held('novel'), held('from-elsewhere')]);
    expect(offered.map((o) => o.id)).toEqual([
      'own-memoir',
      'from-elsewhere',
      'plain',
      'article',
      'paper',
      'textbook',
      'novel',
      'poems',
      'play',
      'letter',
    ]);
    const elsewhere = offered[1];
    expect(elsewhere.group).toBe('own');
    expect(elsewhere.held?.type.name).toBe('Kept from-elsewhere');
    expect(offered.find((o) => o.id === 'novel')?.held).toBeUndefined();
  });
});

describe('the pages of a type', () => {
  it('are asked for as the document’s are, with the type’s design and its fonts, and nothing said otherwise or of one place', () => {
    const aside = { id: 'aside', name: 'Aside', family: 'paragraph', basedOn: '' };
    const asked: PagesRequest = {
      key: 'k',
      document: { sections: [], kinds: [aside] } as unknown as PagesRequest['document'],
      style: 'apa',
      design: { pages: { text: { width: 1 } } },
      changes: [{ 'pages/text/width': 2 }],
      within: { e: { 'styles/text/size': 3 } },
      adjusted: [],
      fonts: ['a'],
    };
    const design = { pages: { text: { width: 400 } }, kinds: { line: { name: 'Verse' } } };
    const type = { id: 'novel', fonts: ['b', 'a'] } as unknown as Template;
    const made = typeAsked(asked, type, design);
    expect(made).toEqual({
      key: 'k',
      // The kinds of the type, and after them those of the document that it has not.
      document: { sections: [], kinds: [{ ...aside, id: 'line', name: 'Verse' }, aside] },
      style: 'apa',
      design,
      fonts: ['a', 'b'],
    });
    const { fonts: _, ...without } = type;
    expect(typeAsked({ ...asked, fonts: undefined }, without, design)).not.toHaveProperty('fonts');
  });

  it('show the elements that the type brings, and not those that the document has of the type it is of', () => {
    const section = (element: string, given?: string) => ({
      level: 0,
      heading: null,
      element,
      stamp: `${element}.1`,
      blocks: [],
      ...(given ? { given } : {}),
    });
    const asked = {
      key: 'k',
      style: 'apa',
      document: { language: 'nb', sections: [section('one', 'x')], boxed: [section('t', 'title')] },
    } as unknown as PagesRequest;
    const blocks = [{ kind: 'paragraph', name: 'text', indent: 0, content: [] }];
    const type = {
      id: 'novel',
      elements: [
        { id: 'title', name: '@title', blocks },
        { id: 'not-named', name: 'Other' },
      ],
    } as unknown as Template;
    const design = { pages: { text: { boxes: { head: { carries: { element: 'title' } } } } } };
    const { document } = typeAsked(asked, type, design);
    expect(document.sections).toEqual([section('one')]);
    expect(document.boxed).toMatchObject([
      { given: 'title', level: 0, depth: 1, heading: [{ text: 'Tittel' }], blocks },
    ]);
    expect(document.boxed![0].element).not.toBe('t');
  });

  it('are stood for by the first on which the running text stands, not by a title page or a dedication', () => {
    const document = {
      sections: [
        { element: 'dedication', as: 'dedication' },
        { element: 'contents', made: { kind: 'contents' } },
        { element: 'one' },
        { element: 'two' },
        { element: null },
      ],
    } as unknown as PagesRequest['document'];
    const running = runningIn(document);
    expect([...running]).toEqual(['one', 'two']);
    const thing = (element: string | null, steps: MapThing['place']['steps']): MapThing => ({
      kind: 'text',
      place: { element, steps },
      style: 'text',
      x: 0,
      y: 0,
      width: 10,
      height: 10,
    });
    const page = (number: number, ...things: MapThing[]): PageMap =>
      ({
        number,
        stamp: number,
        left: false,
        boxes: [{ name: 'text', carries: 'text', things } as unknown as MapBox],
      }) as PageMap;
    const maps = [
      page(1, thing(null, [{ made: 0 }]), thing('one', [{ made: 1 }])),
      page(2, thing('dedication', [{ block: 0 }])),
      page(3),
      page(4, thing('one', ['name']), thing('one', [{ block: 0 }])),
      page(5, thing('two', [{ block: 0 }])),
    ];
    expect(firstOfText(maps, running)).toBe(4);
    expect(firstOfText(maps.slice(0, 3), running)).toBeNull();
    // Of a document without text, none whose text has the room of an image that goes over the edge.
    Object.assign(maps[3].boxes[0], { x: -9, width: 300 });
    Object.assign(maps[4].boxes[0], { x: 20, width: 260 });
    const sizes = maps.map(() => ({ width: 300 }));
    expect([firstOfText(maps, running), firstOfText(maps, running, sizes)]).toEqual([4, 5]);
  });

  it('are made again for other options alone, whatever order they were said in', () => {
    expect(optionsKey({ page: 'a4', font: 'inter' })).toBe(
      optionsKey({ font: 'inter', page: 'a4' }),
    );
    expect(optionsKey({ page: 'a4', font: '' })).toBe(optionsKey({ page: 'a4' }));
    expect(optionsKey({ page: 'a4' })).not.toBe(optionsKey({ page: 'letter' }));
    expect(taken({ page: 'a4', font: '' })).toEqual({ page: 'a4' });
  });

  it('are drawn as large as their place lets them be, their proportions kept', () => {
    expect(fitted({ width: 354, height: 553 }, { width: 168, height: 216 })).toEqual({
      width: 138,
      height: 216,
    });
    expect(fitted({ width: 842, height: 595 }, { width: 168, height: 216 })).toEqual({
      width: 168,
      height: 119,
    });
  });
});
