import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { cleanType } from '$lib/project/model/changing/held-types';
import { PROJECT } from '$lib/project/model/types';
import { changesTold } from './changes-told';
import { giveKinds } from '$lib/document/typed';

const project = new Project(null);
project.begin('The sea');
giveKinds(project);

describe('what a document says otherwise than its design', () => {
  it('is told by each thing and what was changed of it', () => {
    expect(
      changesTold(project, PROJECT, {
        'styles/text/size': { by: 1 },
        'styles/text/lineSpacing': 15,
        'styles/heading-1/size': 20,
        'styles/heading-2/numbered': true,
        'styles/heading-2/sign': '1.1',
        'styles/quote/font': 'Alpha',
        'styles/figure/width': 200,
        'styles/table/width': { by: -10 },
        'styles/note/size': 8,
        'styles/contents-2/size': 9,
        'styles/reference/lineSpacing': 12,
        'styles/title-page-title/size': 30,
        'styles/dedication/size': 12,
        'pages/text/inner': 60,
        'pages/text/left/top': 60,
        'pages/opening/height': 500,
        'pages/text/boxes/notes~1more/width': { by: 2 },
      }),
    ).toEqual([
      'Paragraph: Size, Line spacing',
      'Heading: Size, Number',
      'Quotation: Font',
      'Image: Width',
      'Table: Width',
      'Note: Size',
      'Entry in the contents: Size',
      'Work in the bibliography: Line spacing',
      'Title: Size',
      'All pages: Inner margin, Top margin',
      'Pages: Height',
      'Box: Width',
    ]);
    // Also what only everything about a thing has.
    expect(
      changesTold(project, PROJECT, {
        'styles/text/dropLines': 3,
        'styles/text/based': 'quote',
        'pages/text/boxes/text/columns': 2,
        'pages/text/boxes/notes': null,
        'pages/text/boxes/mark/carries': { element: 'e1' },
        'pages/text/boxes/mark/fit': 'fill',
        'notes/at': 'end',
        'notes/again': 1,
        'notes/calledBy': 'l',
        'numberings/l/every': 10,
        'numberings/l/look': { italic: true },
        'uses/chapter/begins': 'right',
        'parts/chapter/named': false,
        'colours/red': '#a00',
        'colours/ink': '#111',
        // Let go of in a box, as it is said of all such texts.
        'pages/text/boxes/head/style/size': null,
        single: true,
      }),
    ).toEqual([
      'Paragraph: Lines high, Based on',
      'All pages: Columns',
      'All notes: Position, Restart numbering in, Called by',
      'Box: Contains, Fit',
      'Numbering: Show every, Format',
      'Chapter: Begins, Name shown',
      'Colours: red, Dark',
      'The whole document: Single pages',
    ]);
  });

  it('is told of a kind of paragraph by what is said of it besides how it looks', () => {
    const of = { begins: {}, menu: false, wordsMenu: true, printed: false, asWritten: true };
    const kind = Object.entries(of).map(([what, now]) => [`kinds/quote/${what}`, now]);
    const said = { ...Object.fromEntries(kind), 'keys/3': 'quote', ordinary: 'quote' };
    expect(changesTold(project, PROJECT, { ...said, 'styles/quote/signBefore': '(' })).toEqual([
      'Quotation: Begins with, Paragraph kind menu, Words kind menu, Printed, Kept as written, Sign before',
      'Paragraph kind: Key',
      'The whole document: Ordinary paragraph',
    ]);
  });

  it('is told of levels, other parts, page numbers, captions and the spine by their names', () => {
    const project = new Project(null);
    project.begin('The sea');
    const one = project.addChild(PROJECT, { title: 'The tides' })!;
    project.holdType(PROJECT, {
      type: cleanType({ id: 'book', name: 'Book' })!,
      design: { levels: ['part', 'chapter'], others: ['preface'] } as never,
    });
    const said = {
      levels: ['part', 'chapter', 'x1'],
      others: [],
      'parts/x1/called': 'Canto',
      'parts/x1/numbered': 'always',
      'parts/preface/like': 'chapter',
      'uses/preface/page': 'opening',
      [`uses/#${one}/begins`]: 'right',
      'uses/all/then': [],
      'numbering/levels/from': 1,
      'numbering/all/written': 'i',
      'captions/figure': { text: '@figure {count}.', kind: '' },
      'spine/pages': 200,
      'spine/paper': 90,
    };
    project.sayDesign(PROJECT, said);
    expect(changesTold(project, PROJECT, said)).toEqual([
      'The whole document: Levels, Other parts',
      'Canto: Name, Number shown',
      'Preface: Based on, First page',
      'The tides: Begins',
      'Pages: Pages after it',
      'Page numbers: First number, Format',
      'Captions: Images',
      'Spine: Pages in the book, Paper weight',
    ]);
  });

  it('is told of a box or a design that was added', () => {
    const said = { 'pages/text/boxes/mine': {}, 'pages/plate': { name: 'Plates' } };
    expect(changesTold(project, PROJECT, said)).toEqual(['All pages: Box', 'Pages: Plates']);
  });

  it('tells of what it has no words for together, and of nothing where there is nothing', () => {
    expect(changesTold(project, PROJECT, { 'pages/text/nothing': 1 })).toEqual(['Other changes']);
    expect(changesTold(project, PROJECT, {})).toEqual([]);
  });
});
