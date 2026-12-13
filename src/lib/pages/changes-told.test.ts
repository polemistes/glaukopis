import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { changesTold } from './changes-told';

const project = new Project(null);
project.begin('The sea');

describe('what a document says otherwise than its design', () => {
  it('is told by each thing and what was changed of it', () => {
    expect(
      changesTold(project, {
        'styles/text/size': { by: 1 },
        'styles/text/lineSpacing': 15,
        'styles/heading-1/size': 20,
        'styles/heading-2/numbered': true,
        'styles/heading-2/sign': '1.1',
        'styles/quote/font': 'Alpha',
        'styles/figure/width': 200,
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
      'All pages: Inner margin, Top margin',
      'Pages: Height',
      'Box: Width',
    ]);
  });

  it('tells of what it has no words for together, and of nothing where there is nothing', () => {
    expect(changesTold(project, { 'notes/again': 1, 'colours/red': '#a00' })).toEqual([
      'Other changes',
    ]);
    expect(changesTold(project, {})).toEqual([]);
  });
});
