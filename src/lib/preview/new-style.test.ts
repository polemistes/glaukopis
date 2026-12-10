import { describe, expect, it } from 'vitest';
import type { StyleSummary } from '$lib/api/documents';
import { stylesFound } from './new-style';

const style = (id: string, title: string): StyleSummary => ({
  id,
  title,
  kind: 'author-date',
  own: false,
  bibliography: true,
});

const styles = [
  style('nature-reviews-cancer', 'Nature Reviews Cancer'),
  style('nature', 'Nature'),
  style('harvard-cite-them-right', 'Cite Them Right 12th edition - Harvard'),
  style('modern-language-association', 'Modern Language Association 9th edition'),
];

describe('the styles a new style begins from', () => {
  it('are every style by its name where nothing is asked', () => {
    expect(stylesFound(styles, '  ').map((s) => s.id)).toEqual([
      'harvard-cite-them-right',
      'modern-language-association',
      'nature',
      'nature-reviews-cancer',
    ]);
  });

  it('are found by the beginnings of the words of their names, the shortest first', () => {
    expect(stylesFound(styles, 'nat').map((s) => s.id)).toEqual([
      'nature',
      'nature-reviews-cancer',
    ]);
    expect(stylesFound(styles, 'cancer nat').map((s) => s.id)).toEqual(['nature-reviews-cancer']);
    expect(stylesFound(styles, 'HARVARD').map((s) => s.id)).toEqual(['harvard-cite-them-right']);
    expect(stylesFound(styles, 'ature')).toEqual([]);
  });

  it('are found by their ids too, and with letters folded', () => {
    expect(stylesFound(styles, 'modern-language').map((s) => s.id)).toEqual([
      'modern-language-association',
    ]);
    expect(stylesFound([style('x', 'Études françaises')], 'etudes')).toHaveLength(1);
  });
});
