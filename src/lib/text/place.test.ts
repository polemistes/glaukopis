import { describe, expect, it } from 'vitest';
import { blockOf, scrollFor, type Place } from './place';

const place = (into: number, height: number): Place => ({
  block: document.createElement('p'),
  into,
  height,
  width: 600,
});

describe('the place kept as the width changes', () => {
  it('keeps the top of the view as far into a paragraph, as a share of it', () => {
    // A third into a paragraph of 300 pixels, now 600 high and 1000 down from the top of the view.
    expect(scrollFor(place(100, 300), 0, 1000, 600)).toBe(1200);
    // At its very beginning.
    expect(scrollFor(place(0, 300), 50, 400, 120)).toBe(350);
  });

  it('keeps a paragraph that began below the top as far below', () => {
    expect(scrollFor(place(-30, 300), 0, 500, 900)).toBe(470);
  });

  it('is kept by a paragraph of an editor, else by the section', () => {
    document.body.innerHTML = `<div id="column"><section data-section="a"><h2 id="name">A</h2>
      <div class="prose body static"><p id="p"><em id="word">word</em></p></div></section></div>`;
    const column = document.getElementById('column')!;
    expect(blockOf(document.getElementById('word')!, column)?.id).toBe('p');
    expect(blockOf(document.getElementById('name')!, column)?.getAttribute('data-section')).toBe(
      'a',
    );
  });
});
