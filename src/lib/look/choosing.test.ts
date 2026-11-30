import { afterEach, describe, expect, it } from 'vitest';
import type { StyleSummary } from '$lib/api/documents';
import type { TemplateGroup, TemplateSummary } from '$lib/api/templates';
import { documents } from '$lib/preview/documents.svelte';
import { styleGroups, styleName, typeGroups } from './choosing.svelte';

const style = (id: string, kind: string): StyleSummary => ({
  id,
  title: id.toUpperCase(),
  kind,
  own: false,
  bibliography: true,
});
const type = (id: string, group: TemplateGroup): TemplateSummary => ({
  id,
  name: `Type ${id}`,
  group,
  description: '',
  own: group === 'own',
  confidence: '',
  checked: '',
  pages: {
    paper: 'a4',
    width: '21cm',
    height: '29.7cm',
    font: 'Times New Roman',
    size: 12,
    lineSpacing: 2,
  },
  contents: [],
  requirements: { words: null, abstractWords: null, keywords: null, anonymous: false, note: '' },
});

afterEach(() => {
  documents.styles = [];
  documents.templates = [];
});

describe('the types and styles offered', () => {
  it('group the styles by how they cite, in one order whatever order they came in', () => {
    documents.styles = [
      style('odd', ''),
      style('ieee', 'numeric'),
      style('apa', 'author-date'),
      style('chicago', 'note'),
      style('mla', 'author'),
    ];
    const kinds = styleGroups().map(([, styles]) => styles.map((s) => s.id));
    expect(kinds).toEqual([['chicago'], ['apa'], ['ieee'], ['mla'], ['odd']]);
  });

  it('group the types by what they are for, the own first, leaving out empty groups', () => {
    documents.templates = [
      type('novel-x', 'fiction'),
      type('mine', 'own'),
      type('a-journal', 'journal'),
      type('plain-x', 'plain'),
    ];
    expect(typeGroups().map((g) => g.types.map((f) => f.id))).toEqual([
      ['mine'],
      ['plain-x'],
      ['novel-x'],
      ['a-journal'],
    ]);
  });

  it('name a style, or give the id of one not known', () => {
    documents.styles = [style('apa', 'author-date')];
    expect(styleName('apa')).toBe('APA');
    expect(styleName('gone')).toBe('gone');
  });
});
